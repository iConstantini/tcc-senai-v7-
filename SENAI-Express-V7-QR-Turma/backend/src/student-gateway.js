/**
 * SENAI Express V7 — porta pública da loja de alunos.
 * Destino do Cloudflare Tunnel: http://127.0.0.1:3335
 * O painel ADMIN e as rotas /api/admin nunca são publicados por este processo.
 * Demonstração acadêmica temporária; NÃO é hospedagem de produção.
 */
'use strict';
require('dotenv').config();
const express = require('express');
const http = require('http');
const jwt = require('jsonwebtoken');
const path = require('path');
const { Transform } = require('stream');

const app = express();
app.disable('x-powered-by');
const PORT = Number(process.env.STUDENT_GATEWAY_PORT || 3335);
const API_PORT = Number(process.env.PORT || 3334);
const API_HOST = '127.0.0.1';

const { allowed } = require('./student-policy');

// Limite simples por IP para demonstrar com uma turma; reinicia ao reiniciar o gateway.
const windows = new Map();
function applyLimit(ip, scope, max, spanMs=60000){
  const now=Date.now(), k=scope+'|'+ip; let r=windows.get(k);
  if(!r || now-r.start >= spanMs) r={start:now,count:0};
  r.count++; windows.set(k,r);
  return r.count<=max;
}
setInterval(()=>{
  const now=Date.now();for(const [k,v] of windows)if(now-v.start>120000)windows.delete(k);
},120000).unref();
function requestIp(req){
  const forwarded=req.get('cf-connecting-ip');
  return forwarded && /^[0-9a-f:.]{3,50}$/i.test(forwarded)
    ? forwarded : req.socket.remoteAddress || 'unknown';
}
function apiProxy(req,res){
  // Bloqueia token de ADMIN mesmo nas rotas do aluno.
  const header=req.get('authorization')||'';
  if(header.startsWith('Bearer ')){
    try {const t=jwt.verify(header.slice(7),process.env.JWT_SECRET);if(t.funcao==='admin')return res.status(403).json({error:'Administradores devem acessar o painel local.'});}
    catch(_){} // Tokens inválidos serão rejeitados pelo backend.
  }
  const headers={...req.headers,host:`${API_HOST}:${API_PORT}`};
  for(const k of ['connection','transfer-encoding','upgrade','proxy-connection','forwarded','x-forwarded-host','x-forwarded-proto'])delete headers[k];
  const upstream=http.request({hostname:API_HOST,port:API_PORT,path:req.originalUrl,method:req.method,headers,timeout:20000},remote=>{
    const safeHeaders={};
    for(const k of ['content-type','content-length','cache-control'])if(remote.headers[k])safeHeaders[k]=remote.headers[k];
    safeHeaders['cache-control']='no-store';
    if(req.originalUrl.split('?')[0]==='/api/auth/login'){
      // Nunca entregar token de uma conta admin pela entrada pública.
      let bufs=[],size=0;
      remote.on('data',c=>{size+=c.length;if(size<65536)bufs.push(c);else remote.destroy();});
      remote.on('end',()=>{
        if(res.headersSent)return;
        const body=Buffer.concat(bufs);
        try {const val=JSON.parse(body.toString());if(val?.user?.funcao==='admin')
          return res.status(403).json({error:'Conta administrativa: use o painel no computador.'});
        } catch(_){}
        res.status(remote.statusCode||502);
        for(const [k,v] of Object.entries(safeHeaders))if(k!=='content-length')res.set(k,v);
        res.send(body);
      });
    } else {
      res.writeHead(remote.statusCode||502,safeHeaders);
      remote.pipe(res);
    }
  });
  upstream.on('timeout',()=>upstream.destroy(new Error('API timeout')));
  upstream.on('error',()=>{if(!res.headersSent)res.status(502).json({error:'Backend local indisponível. Verifique se npm run dev está ligado.'});else res.destroy();});
  let requestBytes=0;
  const cap=new Transform({transform(chunk,encoding,cb){
    requestBytes+=chunk.length;
    if(requestBytes>80000)return cb(new Error('LIMIT_EXCEEDED'));
    cb(null,chunk);
  }});
  cap.on('error',()=>{
    upstream.destroy();
    if(!res.headersSent)res.status(413).json({error:'Requisição muito grande.'});
  });
  req.pipe(cap).pipe(upstream);
}

app.use('/api',(req,res)=>{
  if(!allowed(req.method,req.originalUrl.split('?')[0]))return res.status(404).json({error:'Rota não disponível no portal de alunos.'});
  const ip=requestIp(req);
  const sensitive=/^\/api\/auth\//.test(req.originalUrl) || req.originalUrl.split('?')[0]==='/api/orders';
  if(sensitive && !applyLimit(ip,req.originalUrl.split('?')[0],req.originalUrl.includes('/auth/')?12:15))
    return res.status(429).json({error:'Muitas tentativas. Aguarde um minuto antes de tentar novamente.'});
  if(Number(req.get('content-length')||0)>80000)return res.status(413).json({error:'Requisição muito grande.'});
  apiProxy(req,res);
});
// Loja estática apenas — sem o dashboard /painel, /apresentacao ou arquivos .env.
app.use('/app',express.static(path.join(__dirname,'..','store'),{index:'index.html',dotfiles:'deny',maxAge:0}));
app.get('/uploads/:name',(req,res)=>{
  if(!/^[0-9a-f-]{30,40}\.(jpg|png)$/.test(req.params.name))return res.sendStatus(404);
  res.sendFile(path.join(__dirname,'..','uploads',req.params.name));
});
app.get('/',(req,res)=>res.redirect(302,'/app/'));
app.use((req,res)=>res.status(404).type('text/plain').send('Somente a loja dos alunos está disponível neste endereço.'));
if(require.main===module){
  app.listen(PORT,'127.0.0.1',()=>{
    console.log('SENAI EXPRESS — PORTAL PÚBLICO DOS ALUNOS');
    console.log(`Local (Cloudflare Tunnel): http://127.0.0.1:${PORT}/app/`);
    console.log(`Painel administrativo: permanece SOMENTE em http://localhost:${API_PORT}/painel/`);
    console.log('Demonstração temporária. Não publique credenciais do admin.');
  });
}
module.exports={app,allowed};
