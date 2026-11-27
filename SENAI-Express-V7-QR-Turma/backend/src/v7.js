const express = require('express');
const crypto = require('crypto');
const db = require('./db');
const {authRequired,adminRequired} = require('./auth');
const {faixa,erro,criarSaldo} = require('./v7-loyalty');
const QRCode = require('../vendor/QRCode');
const wrap=fn=>(req,res,next)=>Promise.resolve(fn(req,res,next)).catch(next);
const router=express.Router();

function qrSvg(raw){
  const qr=new QRCode(0,0);qr.addData(String(raw).slice(0,100));qr.make();
  const n=qr.getModuleCount(), pad=4, size=n+pad*2,rect=[];
  for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(qr.isDark(y,x))rect.push(`<rect x="${x+pad}" y="${y+pad}" width="1" height="1"/>`);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" shape-rendering="crispEdges" role="img" aria-label="Código QR de retirada"><rect width="${size}" height="${size}" fill="white"/><g fill="#14151b">${rect.join('')}</g></svg>`;
}
const isId=v=>Number.isSafeInteger(Number(v))&&Number(v)>0;
const yes= v=>v===true || v===1 || v==='true';
const numeric=(v)=>Number(v);

router.get('/rewards',wrap(async(req,res)=>{
 const [rows]=await db.query(`SELECT r.id,r.produto_id,r.custo_pontos,r.estoque_resgates,r.ativo,r.destaque,p.nome,p.descricao,p.imagem_url,p.preco
 FROM recompensas_v7 r JOIN produtos p ON p.id=r.produto_id WHERE r.ativo=TRUE AND p.disponivel=TRUE ORDER BY r.destaque DESC,r.custo_pontos`);
 res.json(rows);
}));
router.get('/points',authRequired,wrap(async(req,res)=>{
 const [[a]]=await db.query('SELECT COALESCE(saldo,0) AS saldo FROM pontos_fidelidade WHERE usuario_id=?',[req.user.id]);
 const [history]=await db.query('SELECT id,pontos,motivo,criado_em FROM movimentos_pontos_v7 WHERE usuario_id=? ORDER BY id DESC LIMIT 100',[req.user.id]);
 const [redemptions]=await db.query(`SELECT x.id,x.codigo,x.custo_pontos,x.status,x.criado_em,p.nome,p.imagem_url
 FROM resgates_v7 x JOIN recompensas_v7 r ON r.id=x.recompensa_id JOIN produtos p ON p.id=r.produto_id WHERE x.usuario_id=? ORDER BY x.id DESC LIMIT 50`,[req.user.id]);
 const [missions]=await db.query(`SELECT m.id,m.titulo,m.objetivo_pedidos,m.bonus_pontos,
 EXISTS(SELECT 1 FROM metas_concluidas_v7 mc WHERE mc.meta_id=m.id AND mc.usuario_id=?) AS concluida
 FROM metas_v7 m WHERE m.ativo=TRUE ORDER BY m.objetivo_pedidos`,[req.user.id]);
 const [[count]]=await db.query("SELECT COUNT(*) AS total FROM pedidos WHERE usuario_id=? AND status='entregue'",[req.user.id]);
 const saldo=Number(a?.saldo||0);
 res.json({saldo,nivel:faixa(saldo),conversao:100,historico:history,resgates:redemptions,metas:missions,pedidos_entregues:Number(count.total)});
}));
router.post('/rewards/:id/redeem',authRequired,wrap(async(req,res)=>{
 if(!isId(req.params.id))throw erro('Recompensa inválida.');
 const conn=await db.getConnection();
 try{
  await conn.beginTransaction();
  const [[r]]=await conn.query(`SELECT r.id,r.produto_id,r.custo_pontos,r.estoque_resgates,r.ativo,p.disponivel,p.nome
    FROM recompensas_v7 r JOIN produtos p ON p.id=r.produto_id WHERE r.id=? FOR UPDATE`,[req.params.id]);
  if(!r||!yes(r.ativo)||!yes(r.disponivel)||Number(r.estoque_resgates)<1)throw erro('Recompensa indisponível ou sem estoque.',409);
  const saldo=await criarSaldo(conn,req.user.id);
  if(saldo<Number(r.custo_pontos))throw erro(`Pontos insuficientes. Você tem ${saldo}.`,409);
  const codigo=`R${crypto.randomBytes(5).toString('hex').toUpperCase()}`;
  const [insert]=await conn.query('INSERT INTO resgates_v7(usuario_id,recompensa_id,codigo,custo_pontos) VALUES (?,?,?,?)',[req.user.id,r.id,codigo,r.custo_pontos]);
  await conn.query('UPDATE pontos_fidelidade SET saldo=saldo-? WHERE usuario_id=?',[r.custo_pontos,req.user.id]);
  await conn.query('UPDATE recompensas_v7 SET estoque_resgates=estoque_resgates-1 WHERE id=?',[r.id]);
  await conn.query('INSERT INTO movimentos_pontos_v7(usuario_id,resgate_id,pontos,motivo) VALUES (?,?,?,?)',[req.user.id,insert.insertId,-Number(r.custo_pontos),`Resgate: ${r.nome}`]);
  await conn.query('INSERT INTO notificacoes(usuario_id,titulo,mensagem) VALUES (?,?,?)',[req.user.id,'Recompensa resgatada',`Mostre o código ${codigo} para retirar: ${r.nome}`]);
  await conn.commit();res.status(201).json({id:insert.insertId,codigo,custo_pontos:r.custo_pontos,nome:r.nome,saldo:saldo-Number(r.custo_pontos)});
 }catch(e){await conn.rollback();throw e}finally{conn.release()}
}));
router.get('/pickup/:kind/:id/qr',authRequired,wrap(async(req,res)=>{
 const kind=req.params.kind;
 if(!['order','reward'].includes(kind)||!isId(req.params.id))throw erro('Código inválido.');
 const sql=kind==='order'?'SELECT codigo_retirada AS codigo,usuario_id FROM pedidos WHERE id=?':'SELECT codigo,usuario_id FROM resgates_v7 WHERE id=?';
 const [[r]]=await db.query(sql,[req.params.id]);
 if(!r)throw erro('Pedido ou recompensa não encontrado.',404);
 if(Number(r.usuario_id)!==Number(req.user.id)&&req.user.funcao!=='admin')throw erro('Acesso negado.',403);
 const texto=`SENAIEXPRESS:${kind==='order'?'PEDIDO':'RESGATE'}:${r.codigo}`;
 res.json({codigo:r.codigo,conteudo:texto,svg:qrSvg(texto),imagem:`data:image/svg+xml;base64,${Buffer.from(qrSvg(texto)).toString('base64')}`});
}));
router.get('/settings/user',authRequired,wrap(async(req,res)=>{
 const [[r]]=await db.query('SELECT tema,sons,vibracao,tamanho_texto FROM configuracoes_usuario_v7 WHERE usuario_id=?',[req.user.id]);
 res.json(r||{tema:'sistema',sons:true,vibracao:true,tamanho_texto:'normal'});
}));
router.put('/settings/user',authRequired,wrap(async(req,res)=>{
 const tema=String(req.body.tema||'sistema'),tamanho=String(req.body.tamanho_texto||'normal');
 if(!['sistema','claro','escuro'].includes(tema)||!['normal','grande'].includes(tamanho)||typeof req.body.sons!=='boolean'||typeof req.body.vibracao!=='boolean')throw erro('Configurações inválidas.');
 await db.query(`INSERT INTO configuracoes_usuario_v7(usuario_id,tema,sons,vibracao,tamanho_texto) VALUES (?,?,?,?,?)
 ON DUPLICATE KEY UPDATE tema=VALUES(tema),sons=VALUES(sons),vibracao=VALUES(vibracao),tamanho_texto=VALUES(tamanho_texto)`,[req.user.id,tema,req.body.sons,req.body.vibracao,tamanho]);
 res.json({ok:true});
}));
router.get('/admin/rewards',authRequired,adminRequired,wrap(async(req,res)=>{
 const [r]=await db.query(`SELECT r.*,p.nome,p.preco,p.imagem_url FROM recompensas_v7 r JOIN produtos p ON p.id=r.produto_id ORDER BY r.id DESC`);res.json(r);
}));
router.post('/admin/rewards',authRequired,adminRequired,wrap(async(req,res)=>{
 const id=numeric(req.body.produto_id),custo=numeric(req.body.custo_pontos),estoque=numeric(req.body.estoque_resgates);
 if(!isId(id)||!Number.isSafeInteger(custo)||custo<1||custo>10000000||!Number.isSafeInteger(estoque)||estoque<0||estoque>100000)throw erro('Produto, custo ou estoque inválidos.');
 const [p]=await db.query('SELECT id FROM produtos WHERE id=?',[id]);if(!p.length)throw erro('Produto não existe.',404);
 const [r]=await db.query('INSERT INTO recompensas_v7(produto_id,custo_pontos,estoque_resgates,destaque) VALUES (?,?,?,?)',[id,custo,estoque,yes(req.body.destaque)]);
 await db.query('INSERT INTO auditoria_admin(usuario_id,acao,entidade,entidade_id,detalhes) VALUES (?,?,?,?,?)',[req.user.id,'recompensa_criada','recompensa',r.insertId,JSON.stringify({id,custo,estoque})]);
 res.status(201).json({id:r.insertId});
}));
router.patch('/admin/rewards/:id',authRequired,adminRequired,wrap(async(req,res)=>{
 if(!isId(req.params.id))throw erro('Recompensa inválida.');
 const fields=[],args=[];
 for(const k of ['custo_pontos','estoque_resgates'])if(req.body[k]!==undefined){const n=Number(req.body[k]);if(!Number.isSafeInteger(n)||n<(k==='custo_pontos'?1:0)||n>10000000)throw erro('Valor inválido.');fields.push(k+'=?');args.push(n)}
 for(const k of ['ativo','destaque'])if(typeof req.body[k]==='boolean'){fields.push(k+'=?');args.push(req.body[k])}
 if(!fields.length)throw erro('Nenhuma alteração válida.');
 args.push(req.params.id);
 const [r]=await db.query('UPDATE recompensas_v7 SET '+fields.join(',')+' WHERE id=?',args);if(!r.affectedRows)throw erro('Recompensa não encontrada.',404);
 res.json({ok:true});
}));
router.get('/admin/redemptions',authRequired,adminRequired,wrap(async(req,res)=>{
 const [r]=await db.query(`SELECT x.id,x.codigo,x.custo_pontos,x.status,x.criado_em,p.nome AS produto,u.nome AS cliente
 FROM resgates_v7 x JOIN usuarios u ON u.id=x.usuario_id JOIN recompensas_v7 r ON r.id=x.recompensa_id JOIN produtos p ON p.id=r.produto_id ORDER BY FIELD(x.status,'solicitado','pronto','entregue','cancelado'),x.criado_em DESC LIMIT 200`);res.json(r);
}));
router.patch('/admin/redemptions/:id',authRequired,adminRequired,wrap(async(req,res)=>{
 const status=String(req.body.status||'');if(!['pronto','entregue','cancelado'].includes(status)||!isId(req.params.id))throw erro('Status inválido.');
 const conn=await db.getConnection();try{
  await conn.beginTransaction();
  const [[r]]=await conn.query('SELECT * FROM resgates_v7 WHERE id=? FOR UPDATE',[req.params.id]);if(!r)throw erro('Resgate não encontrado.',404);
  const allowed={solicitado:['pronto','cancelado'],pronto:['entregue','cancelado'],entregue:[],cancelado:[]};
  if(!allowed[r.status].includes(status))throw erro('Transição não permitida.',409);
  if(status==='entregue' && String(req.body.codigo||'').trim().toUpperCase()!==r.codigo)throw erro('Confirme o código de retirada do aluno.',400);
  if(status==='cancelado'){
   await criarSaldo(conn,r.usuario_id);
   await conn.query('UPDATE pontos_fidelidade SET saldo=saldo+? WHERE usuario_id=?',[r.custo_pontos,r.usuario_id]);
   await conn.query('UPDATE recompensas_v7 SET estoque_resgates=estoque_resgates+1 WHERE id=?',[r.recompensa_id]);
   await conn.query('INSERT INTO movimentos_pontos_v7(usuario_id,pontos,motivo) VALUES (?,?,?)',[r.usuario_id,r.custo_pontos,`Estorno do resgate ${r.codigo}`]);
  }
  await conn.query('UPDATE resgates_v7 SET status=? WHERE id=?',[status,r.id]);
  await conn.query('INSERT INTO notificacoes(usuario_id,titulo,mensagem) VALUES (?,?,?)',[r.usuario_id,'Recompensa atualizada',`Seu resgate ${r.codigo}: ${status}.`]);
  await conn.query('INSERT INTO auditoria_admin(usuario_id,acao,entidade,entidade_id,detalhes) VALUES (?,?,?,?,?)',[req.user.id,'resgate_status','resgate',r.id,JSON.stringify({de:r.status,para:status})]);
  await conn.commit();res.json({ok:true,status});
 }catch(e){await conn.rollback();throw e}finally{conn.release()}
}));
router.get('/admin/users',authRequired,adminRequired,wrap(async(req,res)=>{
 const [r]=await db.query(`SELECT u.id,u.nome,u.email,u.funcao,u.ativo,u.criado_em,COALESCE(p.saldo,0) AS pontos,
 (SELECT COUNT(*) FROM pedidos x WHERE x.usuario_id=u.id) AS pedidos FROM usuarios u LEFT JOIN pontos_fidelidade p ON p.usuario_id=u.id ORDER BY u.id DESC LIMIT 250`);res.json(r);
}));
router.get('/admin/report.csv',authRequired,adminRequired,wrap(async(req,res)=>{
 const [r]=await db.query(`SELECT p.id,p.criado_em,u.nome AS cliente,p.status,p.total,p.codigo_retirada FROM pedidos p JOIN usuarios u ON u.id=p.usuario_id ORDER BY p.id DESC LIMIT 5000`);
 const csv=v=>`"${String(v??'').replace(/^[=+@\-]/,'\u0027$&').replace(/"/g,'""')}"`;
 res.set('Content-Type','text/csv; charset=utf-8');res.set('Content-Disposition','attachment; filename="relatorio-senai-v7.csv"');
 res.send('\ufeff'+[['ID','Data','Cliente','Status','Valor (R$)','Codigo de retirada'],...r.map(x=>[x.id,x.criado_em,x.cliente,x.status,x.total,x.codigo_retirada])].map(row=>row.map(csv).join(';')).join('\r\n'));
}));
router.get('/admin/metrics-v7',authRequired,adminRequired,wrap(async(req,res)=>{
 const [[stats]]=await db.query(`SELECT COUNT(*) AS total,COALESCE(SUM(CASE WHEN status='entregue' THEN total ELSE 0 END),0) AS realizados,
 COUNT(CASE WHEN status='entregue' THEN 1 END) AS entregues,COUNT(CASE WHEN status='cancelado' THEN 1 END) AS cancelados FROM pedidos`);
 const [[wallet]]=await db.query('SELECT COALESCE(SUM(saldo),0) AS pontos_circulando FROM pontos_fidelidade');
 const [[rewards]]=await db.query("SELECT COUNT(*) AS pendentes FROM resgates_v7 WHERE status IN ('solicitado','pronto')");
 const [hours]=await db.query("SELECT HOUR(criado_em) AS hora,COUNT(*) AS quantidade FROM pedidos GROUP BY HOUR(criado_em) ORDER BY hora");
 res.json({...stats,...wallet,...rewards,horarios_pico:hours,ticket_medio:Number(stats.entregues)?Number(stats.realizados)/Number(stats.entregues):0});
}));

// Administração de cupons. Descontos são calculados e debitados no checkout transacional.
router.get('/admin/coupons',authRequired,adminRequired,wrap(async(req,res)=>{
 const [rows]=await db.query('SELECT id,codigo,percentual,validade,limite_usos,usos,ativo FROM cupons ORDER BY id DESC LIMIT 150');
 res.json(rows);
}));
router.post('/admin/coupons',authRequired,adminRequired,wrap(async(req,res)=>{
 const codigo=String(req.body.codigo||'').trim().toUpperCase();
 const percentual=Number(req.body.percentual);
 const limite=req.body.limite_usos==null||req.body.limite_usos===''?null:Number(req.body.limite_usos);
 const validade=req.body.validade?String(req.body.validade):null;
 if(!/^[A-Z0-9_-]{3,32}$/.test(codigo)||!Number.isFinite(percentual)||percentual<=0||percentual>100||
    (limite!==null&&(!Number.isSafeInteger(limite)||limite<1||limite>100000))||
    (validade&&!/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(validade)))throw erro('Código, percentual, limite ou validade inválidos.');
 const [r]=await db.query('INSERT INTO cupons(codigo,percentual,validade,limite_usos,usos,ativo) VALUES (?,?,?,?,0,TRUE)',[codigo,percentual,validade,limite]);
 await db.query('INSERT INTO auditoria_admin(usuario_id,acao,entidade,entidade_id,detalhes) VALUES (?,?,?,?,?)',[req.user.id,'criar_cupom','cupom',r.insertId,JSON.stringify({codigo,percentual,limite})]);
 res.status(201).json({id:r.insertId});
}));
router.patch('/admin/coupons/:id',authRequired,adminRequired,wrap(async(req,res)=>{
 if(!isId(req.params.id)||typeof req.body.ativo!=='boolean')throw erro('Informe ID e ativo válidos.');
 const [r]=await db.query('UPDATE cupons SET ativo=? WHERE id=?',[req.body.ativo,req.params.id]);
 if(!r.affectedRows)throw erro('Cupom não encontrado.',404);
 await db.query('INSERT INTO auditoria_admin(usuario_id,acao,entidade,entidade_id,detalhes) VALUES (?,?,?,?,?)',[req.user.id,'alterar_cupom','cupom',req.params.id,JSON.stringify({ativo:req.body.ativo})]);
 res.json({ok:true});
}));

router.get('/help', (req,res)=>res.json({faq:[
 {pergunta:'Como retiro meu pedido?',resposta:'Aguarde o status Pronto, mostre o QR Code ou código no balcão.'},
 {pergunta:'Como ganho pontos?',resposta:'Cada R$ 1,00 pago em pedido entregue rende 100 pontos. Compras e pagamentos são simulados.'},
 {pergunta:'Posso trocar pontos?',resposta:'Na aba Pontos, escolha uma recompensa disponível e mostre o código de resgate.'},
 {pergunta:'Meu pedido foi cancelado?',resposta:'Consulte o histórico e envie um chamado na Central de ajuda.'}
]}));
module.exports={router,qrSvg};
