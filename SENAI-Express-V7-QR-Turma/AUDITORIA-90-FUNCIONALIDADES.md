# Auditoria das 90 funcionalidades — SENAI Express V7

**Importante:** este é o estado auditado do **código entregue**, não uma certificação de que foi executado com MySQL/Expo neste ambiente.

**Status:** 36 implementadas em código, 34 parciais, 20 pendentes. Nenhum item foi marcado como aprovado em produção sem teste real.

| Nº | Funcionalidade | Situação | Limite / Observação |
|---:|---|---|---|
| 1 | Tema claro, escuro e automático | **Implementado** | Expo e web; painel tem alternância local. |
| 2 | Cards com profundidade e sensação 3D | **Parcial** | Transformações e sombras CSS no navegador, não 3D renderizado. |
| 3 | Transições suaves entre telas | **Parcial** | Animações web; não todas as telas do Expo. |
| 4 | Brilho nos botões principais | **Implementado** | CSS web. |
| 5 | Skeleton durante carregamento | **Pendente** | Há indicador simples de carregamento. |
| 6 | Animações na entrada de produtos | **Implementado** | Interface web. |
| 7 | Navegação moderna com ícones | **Implementado** | Web e mobile. |
| 8 | Resposta tátil nos botões | **Parcial** | Vibração em ações do Expo, não em cada botão. |
| 9 | Comemoração ao concluir pedido | **Parcial** | Tela de sucesso, som e mensagem; sem confete completo. |
| 10 | Personalização de cores e fonte | **Parcial** | Tema e preferência de tamanho salvos; personalização universal incompleta. |
| 11 | Mensagem item adicionado | **Implementado** | Web e Expo. |
| 12 | Som ao adicionar produto | **Implementado** | Web e Expo. |
| 13 | Contador do carrinho | **Implementado** | Web; carrinho visível no Expo. |
| 14 | Produto voa até carrinho | **Pendente** | Não implementado. |
| 15 | Desfazer remoção do carrinho | **Pendente** | Não implementado. |
| 16 | Observações dos pedidos | **Implementado** | Pedido com campo de observação. |
| 17 | Salvar favoritos | **Implementado** | API, web e Expo. |
| 18 | Repetir um pedido | **Parcial** | Web; busca nomes no catálogo, não refaz personalizações. |
| 19 | Progresso do pedido | **Implementado** | Etapas no web/Expo. |
| 20 | Som de confirmação do pagamento | **Parcial** | Som no sucesso do checkout; pagamentos são simulados. |
| 21 | Código e QR Code para retirada | **Implementado** | QR gerado no servidor e mostrado nas telas. |
| 22 | Som quando pedido pronto | **Parcial** | Com a página/aplicativo abertos em primeiro plano. |
| 23 | Notificações em outras abas | **Parcial** | Notificações internas com consulta periódica; sem push fechado. |
| 24 | Histórico com recibo detalhado | **Parcial** | Histórico e itens, sem PDF formal de recibo. |
| 25 | Estimativa de preparo por pedido | **Pendente** | Tempo padrão configurável, mas sem cálculo de ETA. |
| 26 | Avaliação de pedido com estrelas | **Parcial** | Avaliação de produtos herdada da V6. |
| 27 | Tela especial de conclusão | **Implementado** | Tela mobile + aviso e QR web. |
| 28 | Cancelamento com regras | **Implementado** | Aluno antes de preparo; admin pode cancelar em outros estágios. |
| 29 | 100 pontos por R$1 | **Implementado** | Crédito na entrega; calculado no backend. |
| 30 | Carteira digital de pontos | **Implementado** | Saldo no banco e interface. |
| 31 | Loja de recompensas | **Implementado** | Web e Expo. |
| 32 | Resgatar produto por pontos | **Implementado** | Transação de resgate, código e baixa em estoque de recompensas. |
| 33 | Pagamento misto pontos/dinheiro | **Pendente** | Pontos usados só para resgates separados. |
| 34 | Extrato de pontos | **Implementado** | Tabela de movimentos. |
| 35 | Bônus no primeiro pedido | **Pendente** | Há metas por quantidade, não primeira compra. |
| 36 | Missões semanais | **Parcial** | Metas por 3 e 10 pedidos; sem período semanal. |
| 37 | Níveis Bronze, Prata, Ouro e Diamante | **Implementado** | Calculados pelo saldo. |
| 38 | Barra até próximo nível | **Pendente** | Nível exibido, sem barra universal. |
| 39 | Cupons exclusivos por nível | **Pendente** | Cupons gerais, sem segmentação por nível. |
| 40 | Programa de indicação | **Pendente** | Não implementado. |
| 41 | Proteção contra resgates duplicados/saldo negativo | **Implementado** | Transações com bloqueio de linhas no MySQL; testes com mocks. |
| 42 | Dashboard com cards 3D | **Parcial** | Cards animados CSS em desktop. |
| 43 | Vendas diárias, semanais e mensais | **Parcial** | Gráfico dos últimos 30 dias; sem todos os agrupamentos. |
| 44 | Faturamento e ticket médio | **Implementado** | Valores demonstrativos e métricas. |
| 45 | Mais vendidos | **Implementado** | Top produtos no dashboard. |
| 46 | Picos de horário | **Parcial** | Endpoint de métricas; apresentação web incompleta. |
| 47 | CRUD de categorias e produtos | **Parcial** | Cadastrar/editar/pausar produto; categorias não têm CRUD completo. |
| 48 | Estoque em tempo real | **Implementado** | Debita no pedido e devolve no cancelamento. |
| 49 | Alertas de estoque baixo | **Implementado** | API e dashboard. |
| 50 | Várias imagens por produto | **Pendente** | Apenas URL de imagem principal. |
| 51 | Promoções e cupons | **Implementado** | Cadastro/ativação no painel e desconto no checkout. |
| 52 | Gerenciamento de pontos/recompensas | **Implementado** | Admin cria/edita recompensas e acompanha resgates. |
| 53 | Filtros avançados de pedidos | **Parcial** | Busca por aluno, código e status; demais filtros pendentes. |
| 54 | Exportar PDF e Excel | **Parcial** | Exportação CSV compatível com Excel; PDF pendente. |
| 55 | Gerenciar usuários/permissões | **Parcial** | Lista de alunos, JWT aluno/admin; sem editor de papéis. |
| 56 | Auditoria administrativa | **Implementado** | Registros de ações e tela de consulta. |
| 57 | Relatórios de desempenho | **Implementado** | Vendas simuladas, estoque e métricas. |
| 58 | Modo demonstração com dados fictícios | **Parcial** | Catálogo de amostra e pagamentos simulados; sem alternância de dados. |
| 59 | Foto por câmera/galeria | **Parcial** | Galeria e envio via Expo; captura direta não completa. |
| 60 | Perfil com nome/turma/curso | **Parcial** | Nome, e-mail, foto; turma e curso pendentes. |
| 61 | Cartão virtual do aluno | **Pendente** | Não implementado. |
| 62 | Histórico de compras filtrável | **Parcial** | Histórico disponível; filtros pessoais incompletos. |
| 63 | Estatísticas pessoais de consumo | **Pendente** | Não implementado. |
| 64 | Favoritos no perfil | **Implementado** | Web e Expo. |
| 65 | Carteira no perfil | **Implementado** | Acesso à carteira de pontos. |
| 66 | Preferências de sons e avisos | **Implementado** | Preferências de tema/sons no servidor. |
| 67 | Configurações de privacidade | **Pendente** | Sem centro de consentimento/exportação de dados. |
| 68 | Biometria Android/iPhone | **Parcial** | Implementação Expo; requer hardware e teste em dispositivo. |
| 69 | Trocar e recuperar senha | **Pendente** | Login e cadastro disponíveis; recuperação ainda não. |
| 70 | Gestão de sessões ativas | **Pendente** | Tokens têm expiração; revogação multiaparelhos pendente. |
| 71 | Cozinha em colunas | **Implementado** | Kanban recebido/em preparo/pronto. |
| 72 | Som de pedido novo na cozinha | **Parcial** | Som no navegador aberto, após interação inicial. |
| 73 | Cronômetro de preparo | **Pendente** | Não implementado. |
| 74 | Priorizar por horário agendado | **Parcial** | Horário exibido e agendado; priorização automática não. |
| 75 | Marcar pedido pronto | **Implementado** | Backend e painel. |
| 76 | Atualização instantânea no celular | **Parcial** | Consulta automática periódica; não WebSocket. |
| 77 | Escanear QR Code na retirada | **Parcial** | QR válido gerado; confirmação manual por código, sem leitor câmera. |
| 78 | Bloquear retirada duplicada | **Implementado** | Transição de status impede segunda entrega. |
| 79 | Destacar atrasos | **Pendente** | Sem alerta automático baseado em SLA. |
| 80 | Painel de senhas para TV | **Pendente** | Ainda não há rota própria pública para TV. |
| 81 | Busca por nome/categoria/ingrediente | **Parcial** | Nome, descrição e categoria; ingredientes estruturados não pesquisados. |
| 82 | Sugestões personalizadas por histórico | **Pendente** | Não implementado. |
| 83 | Combos inteligentes | **Pendente** | Não implementado. |
| 84 | Assistente virtual de dúvidas | **Parcial** | FAQ e central de suporte, sem bot inteligente. |
| 85 | Acessibilidade avançada | **Parcial** | Semântica HTML básica; auditoria WCAG e textos escaláveis incompletos. |
| 86 | Modo offline limitado | **Parcial** | PWA guarda arquivos de interface; pedidos sempre exigem internet. |
| 87 | Agendar pedidos | **Implementado** | Slots de retirada e controle de capacidade. |
| 88 | Notificações de promoções | **Parcial** | Comunicados e notificações internas, sem push remoto. |
| 89 | Pesquisa de satisfação | **Parcial** | Avaliação de produtos, não pesquisa dedicada. |
| 90 | Central de ajuda e FAQ | **Implementado** | FAQ, abertura de chamados e moderação admin. |

## O que significa cada situação

- **Implementado:** API/interface ou módulo presente no ZIP; pode precisar de dependências e validação de integração no computador.
- **Parcial:** existe um subconjunto ou aproximação funcional, mas ainda não cobre todo o combinado.
- **Pendente:** não entregue; não confundir intenção com função existente.

## Prioridades para conclusão total

Push real (app fechado), scanner de QR por câmera, recuperação de senha, segurança de produção/HTTPS, personalizações e combinações de produtos, fidelidade ampliada, testes E2E reais com MySQL + Android + iOS, e conclusão dos demais pendentes desta tabela.
