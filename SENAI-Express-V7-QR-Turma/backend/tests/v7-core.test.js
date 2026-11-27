'use strict';
// node --test tests/v7-core.test.js -- sem npm/MySQL para regras críticas.
const test = require('node:test');
const assert = require('node:assert/strict');
const Module = require('node:module');
const {pontosPorValor,faixa,registrarPontosEntrega} = require('../src/v7-loyalty');

test('100 pontos por R$ 1, arredondamento em centavos e níveis',()=>{
 assert.equal(pontosPorValor(7),700);
 assert.equal(pontosPorValor(7.5),750);
 assert.equal(pontosPorValor(0),0);
 assert.equal(pontosPorValor(-20),0);
 assert.equal(faixa(0),'Bronze');
 assert.equal(faixa(7500),'Prata');
 assert.equal(faixa(20000),'Ouro');
 assert.equal(faixa(50000),'Diamante');
});

function ledgerDb(){
 const state={wallet:0,credited:new Set(),missions:new Set(),history:[],deliveredCount:3};
 const conn={async query(sql,values=[]){
  if(sql.includes('SELECT id FROM movimentos_pontos_v7 WHERE pedido_id'))return [[...state.credited].filter(id=>id===values[0]).map(id=>({id}))];
  if(sql.startsWith('INSERT IGNORE INTO pontos_fidelidade'))return [{affectedRows:1}];
  if(sql.startsWith('SELECT saldo FROM pontos_fidelidade'))return [[{saldo:state.wallet}]];
  if(sql.startsWith('INSERT INTO movimentos_pontos_v7') && sql.includes('pedido_id')){state.credited.add(values[1]);state.history.push(values[2]);return [{affectedRows:1}]}
  if(sql.startsWith('INSERT INTO movimentos_pontos_v7')){state.history.push(values[1]);return [{affectedRows:1}]}
  if(sql.startsWith('UPDATE pontos_fidelidade')){state.wallet+=Number(values[0]);return [{affectedRows:1}]}
  if(sql.startsWith('SELECT id,titulo,objetivo_pedidos'))return [[{id:1,titulo:'Primeiros 3 pedidos',objetivo_pedidos:3,bonus_pontos:300},{id:2,titulo:'Cliente frequente',objetivo_pedidos:10,bonus_pontos:1000}]];
  if(sql.includes('COUNT(*) AS n FROM pedidos'))return [[{n:state.deliveredCount}]];
  if(sql.startsWith('INSERT IGNORE INTO metas_concluidas_v7')){
   let key=values.join(':');if(state.missions.has(key))return [{affectedRows:0}];
   state.missions.add(key);return [{affectedRows:1}];
  }
  throw new Error('SQL nao previsto no mock: '+sql);
 }};
 return {state,conn};
}

test('Pontos creditados apenas uma vez por pedido entregue, missão apenas uma vez',async()=>{
 const {state,conn}=ledgerDb();
 assert.equal(await registrarPontosEntrega(conn,42,{id:99,total:7}),700);
 assert.equal(state.wallet,1000); // 700 + 300 da primeira meta
 assert.equal(await registrarPontosEntrega(conn,42,{id:99,total:7}),0);
 assert.equal(state.wallet,1000);
 state.deliveredCount=4;
 assert.equal(await registrarPontosEntrega(conn,42,{id:100,total:10}),1000);
 assert.equal(state.wallet,2000);
 assert.deepEqual(state.history,[700,300,1000]);
});

const handlers=new Map();
const fakeExpress={Router:()=>({
 get:(p,...f)=>handlers.set('GET '+p,f.at(-1)),
 post:(p,...f)=>handlers.set('POST '+p,f.at(-1)),
 patch:(p,...f)=>handlers.set('PATCH '+p,f.at(-1)),
 put:(p,...f)=>handlers.set('PUT '+p,f.at(-1))
})};
let demo={balance:8500,available:2,price:7000,redeems:[],movements:[],notes:[],nextId:1};
let started=false;
const fakeDb={async getConnection(){
 const snap=JSON.parse(JSON.stringify(demo));
 return {
  async beginTransaction(){started=true},async commit(){started=false},async rollback(){Object.assign(demo,snap);started=false},release(){},
  async query(sql,vals=[]){
   if(sql.includes('FROM recompensas_v7 r JOIN produtos p ON p.id=r.produto_id WHERE r.id='))return [[{id:1,produto_id:1,custo_pontos:demo.price,estoque_resgates:demo.available,ativo:1,disponivel:1,nome:'Coxinha'}]];
   if(sql.startsWith('INSERT IGNORE INTO pontos_fidelidade'))return [{affectedRows:0}];
   if(sql.startsWith('SELECT saldo FROM pontos_fidelidade'))return [[{saldo:demo.balance}]];
   if(sql.startsWith('INSERT INTO resgates_v7')){const id=demo.nextId++;demo.redeems.push({id,code:vals[2]});return [{insertId:id}]}
   if(sql.startsWith('UPDATE pontos_fidelidade SET saldo=saldo-')){demo.balance-=vals[0];return [{affectedRows:1}]}
   if(sql.startsWith('UPDATE recompensas_v7 SET estoque_resgates=estoque_resgates-')){demo.available--;return [{affectedRows:1}]}
   if(sql.startsWith('INSERT INTO movimentos_pontos_v7')){demo.movements.push(vals);return [{insertId:1}]}
   if(sql.startsWith('INSERT INTO notificacoes')){demo.notes.push(vals);return [{insertId:1}]}
   throw new Error('SQL nao previsto no mock: '+sql);
  }
 };
}};
const oldLoad=Module._load;
Module._load=function(name,parent,isMain){
 if(parent?.filename?.endsWith('/src/v7.js')){
  if(name==='express')return fakeExpress;
  if(name==='./db')return fakeDb;
  if(name==='./auth')return {authRequired:(a,b,c)=>c(),adminRequired:(a,b,c)=>c()};
 }
 return oldLoad.call(this,name,parent,isMain);
};
const {qrSvg}=require('../src/v7');
Module._load=oldLoad;

async function invoke(method,path,id){
 const handler=handlers.get(method+' '+path);
 let result=null,error=null,code=200;
 const res={status(n){code=n;return this},json(obj){result=obj;return this}};
 await handler({user:{id:42,funcao:'aluno'},params:{id:String(id)}},res,e=>{error=e});
 return {result,error,code};
}

test('Resgate de recompensa debita saldo e estoque com transação',async()=>{
 demo={balance:8500,available:2,price:7000,redeems:[],movements:[],notes:[],nextId:1};
 const r=await invoke('POST','/rewards/:id/redeem',1);
 assert.equal(r.code,201);assert.ok(r.result.codigo.startsWith('R'));
 assert.equal(r.result.saldo,1500);assert.equal(demo.balance,1500);
 assert.equal(demo.available,1);assert.equal(demo.redeems.length,1);assert.equal(demo.movements[0][2],-7000);
 assert.equal(started,false);
});

test('Saldo insuficiente não debita e não cria resgate',async()=>{
 const before=JSON.stringify(demo);
 const r=await invoke('POST','/rewards/:id/redeem',1);
 assert.equal(r.error?.status,409);
 assert.match(r.error.message,/insuficientes/i);
 assert.equal(JSON.stringify(demo),before);
 assert.equal(started,false);
});

test('Recompensa esgotada bloqueia resgate',async()=>{
 demo={balance:50000,available:0,price:7000,redeems:[],movements:[],notes:[],nextId:1};
 const r=await invoke('POST','/rewards/:id/redeem',1);
 assert.equal(r.error?.status,409);
 assert.equal(demo.balance,50000);
});

test('QR SVG criado com módulos pretos e fundo branco',()=>{
 const svg=qrSvg('SENAIEXPRESS:PEDIDO:ABCD1234');
 assert.match(svg,/^<svg /);
 assert.match(svg,/viewBox="0 0 \d+ \d+"/);
 assert.ok((svg.match(/<rect x=/g)||[]).length>100);
 assert.ok(svg.length>1000);
});
