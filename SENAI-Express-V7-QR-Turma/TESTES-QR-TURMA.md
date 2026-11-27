# Relatório técnico — QR Turma (V7)

## O que foi verificado neste ambiente

- Arquivos JavaScript alterados passam em `node --check`.
- Testes automatizados da lista de rotas permitidas/bloqueadas passam (3/3): cadastro, login, catálogo, pedidos; rotas `/api/admin`, `/api/presentation` e outras sensíveis bloqueadas no portal de alunos.
- QR SVG gerado com a biblioteca incluída na V7 e decodificado com a mesma URL exata (`https://demo-for-classroom.trycloudflare.com/app/`). O link real da apresentação será gerado pelo `cloudflared` no PC.
- No dashboard admin foi acrescentada consulta MySQL para `total_alunos` e `alunos_hoje`, com atualização periódica a cada 3 segundos.

## O que requer teste no computador SENAI

- Iniciar `backend` e `student-gateway` com dependências npm instaladas, servidor MySQL local e o `.env` real.
- Instalar/iniciar `cloudflared` e validar URL temporária real via 4G/5G externo.
- Escanear QR do portal e verificar cadastro, login, pedidos e painel integrado.
- Verificar desempenho e limites da conexão com 20 a 30 alunos simultâneos.

**Não é correto afirmar que o túnel externo foi publicado ou testado com alunos a partir deste ambiente.**

**Atenção:** O sistema de TCC original não passou por auditoria completa de segurança. Acesso público de demonstração somente, dados fictícios e senhas trocadas.
