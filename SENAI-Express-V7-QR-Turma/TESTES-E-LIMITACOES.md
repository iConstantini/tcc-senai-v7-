# Verificações técnicas da SENAI Express V7

## Confirmado neste ambiente

- `node --check` na API, no painel e no aplicativo web: arquivos JS válidos sintaticamente.
- Expo `mobile/App.js` analisado pelo parser TypeScript JSX: sem erros sintáticos.
- Testes Node sem dependências externas (`backend/tests/v7-core.test.js`): cálculo de 100 pontos por R$ 1, níveis, não duplicação de crédito por pedido, metas idempotentes, débito do resgate, bloqueio de saldo insuficiente, rejeição de recompensa esgotada e geração de QR.
- QR SVG real gerado a partir da biblioteca QR vendorizada, renderizado em PNG e **decodificado por OpenCV** retornando exatamente o texto esperado.
- Auditoria estática das chaves estrangeiras das **36 tabelas** do script novo, incluindo correção de `favoritos` do script herdado V6: tipos conferidos.
- ZIP pode ser verificado via integridade zip; arquivos fonte da V6 preservados em backup.

## NÃO verificado aqui (não confundir com aprovado)

- Instalação `npm install` e execução real do Expo em Android/iPhone: dependências não instaláveis devido a acesso de rede indisponível no ambiente de criação.
- MySQL local: não há servidor de banco instalado. O SQL foi verificado estaticamente, mas **não foi executado contra o MySQL**.
- Testes integrados de login, pedidos, estoque, pedidos simultâneos e rollback com MySQL real, envio de push app fechado, Face ID e impressão digital física.
- Segurança de hospedagem pública, performance em produção, auditoria WCAG, testes ponta a ponta completos.

## Decisões de arquitetura

- Sincronização é por consulta a cada 7 segundos na web e ~10 segundos no Expo, não WebSockets. Som e alertas dependem de aplicativo/página abertos e permissões/interação prévia.
- 3D é efeito visual CSS no dashboard. Não há objetos WebGL.
- Armazenamento offline da PWA é só para recursos estáticos. Novos pedidos nunca são enviados sem internet.
- Os pagamentos são simulados. Não há Pix bancário verdadeiro.

## Próximos testes necessários no PC do SENAI

Siga `CHECKLIST-TESTE-REAL.md` com dois terminais, MySQL e um celular. Registre qualquer mensagem do terminal ou tela para correção.
