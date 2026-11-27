// SENAI Express V7 — regras isoladas e testáveis. Nenhum pagamento real.
const pontosPorValor = reais => Math.max(0, Math.round(Number(reais || 0) * 100));
const faixa = pontos => pontos >= 50000 ? 'Diamante' : pontos >= 20000 ? 'Ouro' : pontos >= 7500 ? 'Prata' : 'Bronze';
const erro = (mensagem, status=400) => Object.assign(new Error(mensagem), {status});

async function criarSaldo(conn, usuarioId) {
  await conn.query('INSERT IGNORE INTO pontos_fidelidade(usuario_id,saldo) VALUES (?,0)', [usuarioId]);
  const [[saldo]] = await conn.query('SELECT saldo FROM pontos_fidelidade WHERE usuario_id=? FOR UPDATE', [usuarioId]);
  return Number(saldo.saldo);
}

async function registrarPontosEntrega(conn, usuarioId, pedido) {
  // A chamada ocorre dentro da MESMA transação que altera o status do pedido.
  const [prev] = await conn.query('SELECT id FROM movimentos_pontos_v7 WHERE pedido_id=?', [pedido.id]);
  if (prev.length) return 0;
  const credito = pontosPorValor(pedido.total);
  await criarSaldo(conn, usuarioId);
  await conn.query('INSERT INTO movimentos_pontos_v7(usuario_id,pedido_id,pontos,motivo) VALUES (?,?,?,?)',
    [usuarioId, pedido.id, credito, 'Pedido entregue']);
  await conn.query('UPDATE pontos_fidelidade SET saldo=saldo+? WHERE usuario_id=?', [credito, usuarioId]);
  // Metas válidas uma única vez, incluindo o pedido recém-entregue.
  const [metas] = await conn.query('SELECT id,titulo,objetivo_pedidos,bonus_pontos FROM metas_v7 WHERE ativo=TRUE');
  const [[feitos]] = await conn.query("SELECT COUNT(*) AS n FROM pedidos WHERE usuario_id=? AND status='entregue'", [usuarioId]);
  for(const m of metas){
    if(Number(feitos.n) < Number(m.objetivo_pedidos)) continue;
    const [r] = await conn.query('INSERT IGNORE INTO metas_concluidas_v7(usuario_id,meta_id) VALUES (?,?)', [usuarioId,m.id]);
    if(r.affectedRows){
      await conn.query('INSERT INTO movimentos_pontos_v7(usuario_id,pontos,motivo) VALUES (?,?,?)', [usuarioId,m.bonus_pontos,`Meta: ${m.titulo}`]);
      await conn.query('UPDATE pontos_fidelidade SET saldo=saldo+? WHERE usuario_id=?',[m.bonus_pontos,usuarioId]);
    }
  }
  return credito;
}
module.exports = { pontosPorValor, faixa, erro, criarSaldo, registrarPontosEntrega };
