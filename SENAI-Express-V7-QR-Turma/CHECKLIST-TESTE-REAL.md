# Checklist manual antes de mostrar para a banca

Marque somente depois de TESTAR no seu Windows/celular.

- [ ] MySQL 8 cria banco `senai_express_v7` sem erro no Workbench.
- [ ] `npm install` e `npm run create-admin` concluem sem erro no backend.
- [ ] `npm run dev` abre porta 3334 e `/api/health` retorna `ok: true`.
- [ ] `http://localhost:3334/painel/` aceita login de administrador e nega login de aluno.
- [ ] `http://localhost:3334/app/` mostra produtos, categorias e preços.
- [ ] Criar aluno e login no web + Expo usando o mesmo e-mail.
- [ ] Adicionar ao carrinho: conferir toast/efeitos, som após interação e quantidade.
- [ ] Criar cupom de desconto no admin e comprar com cupom válido (ver preço total final).
- [ ] Criar pedido de pagamento simulado. Estoque abaixa na quantidade comprada.
- [ ] Cozinha recebe o pedido automaticamente; mover até `pronto`.
- [ ] Loja web/Expo mostra status atualizado e QR válido.
- [ ] Admin não entrega com código errado; entrega com código certo.
- [ ] Pedido entregue gera exatamente 100 pontos por R$ 1 do total com desconto.
- [ ] Repetir entrega NÃO dobra pontos; outras transições inválidas são bloqueadas.
- [ ] Resgatar recompensa abaixo do saldo funciona; pontos e estoque de resgates abaixam.
- [ ] Saldo insuficiente não permite resgate.
- [ ] Cancelar resgate devolve pontos e estoque apenas uma vez.
- [ ] Cancelar pedido antes de preparo estorna estoque; durante preparo é bloqueado para aluno.
- [ ] Alternar tema claro/escuro e sons web/mobile.
- [ ] Exibir relatórios, estoque baixo, cupons, usuários e exportação CSV.
- [ ] Abrir web no navegador do PC e no celular; conferir responsividade.
- [ ] Expo consegue carregar no celular usando IPv4 da rede, e foto/perfil e favoritos funcionam.
- [ ] Testar Face ID/biometria somente em aparelho real compatível, com development build quando exigido.
- [ ] Roteiro de demonstração repete o fluxo completo 3 vezes sem falha.
