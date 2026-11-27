# SENAI Express V7 — acesso da turma pelo QR Code (sem Expo)

## O que foi preparado

- Portal público separado (porta **3335**) que publica **somente a loja dos alunos**. O painel e as rotas `api/admin` permanecem indisponíveis nesse endereço.
- Página de apresentação do TCC em `http://localhost:3334/apresentacao/` que gera e permite baixar um QR em SVG para o link público.
- Painel administrativo local em `http://localhost:3334/painel/` sincronizando **a cada 3 segundos**, com total de alunos cadastrados, cadastros do dia e aviso de novos pedidos/cadastros.
- Alunos usam **Safari/Chrome** com qualquer rede, inclusive 4G/5G. Não precisam instalar Expo Go. O Expo continua disponível separadamente.

## PASSO A PASSO NO WINDOWS

1. **Faça backup** do seu projeto atual. Descompacte este ZIP em uma **nova** pasta para não sobrescrever `.env` ou edições que você fez. Copie seu `backend/.env` da V7 atual para a nova pasta `backend` (não publique esse arquivo). O banco MySQL V7 existente é reutilizado; **não execute o SQL de instalação de novo**.
2. Na pasta `backend` da nova cópia, rode `npm install` se necessário, depois `npm run dev` em um CMD. Mantenha esse CMD aberto.
3. Verifique `http://127.0.0.1:3334/api/health` e `http://127.0.0.1:3334/painel/`. A resposta da API deve conter `"database":"connected"`.
4. Instale o **Cloudflare cloudflared** pelo terminal administrativo autorizado: `winget install --id Cloudflare.cloudflared -e`. Feche e reabra o CMD. Se o SENAI bloquear a instalação, peça autorização ao responsável de TI ou use um computador permitido.
5. Dê duplo clique em **`scripts-windows/07-INICIAR-QR-ALUNOS.cmd`**. O script verifica o backend, abre o portal 3335 e liga o Cloudflare Tunnel. **Mantenha as janelas abertas.**
6. O Cloudflare deve mostrar uma URL temporária, semelhante a `https://exemplo-aleatorio.trycloudflare.com`. Copie **a URL gerada no seu computador**, não use o exemplo.
7. Na aba local aberta (`http://localhost:3334/apresentacao/`), cole a URL e clique **Gerar QR Code da turma**. Projete no telão ou baixe o SVG. O QR leva direto à tela de cadastro: `https://URL-REAL.trycloudflare.com/app/?cadastro=1`.
8. Teste com um celular usando 4G/5G: escaneie, cadastre um **aluno de teste**, faça login e um **pedido simulado**; acompanhe o pedido no painel admin local. Peça a outro colega para testar.
9. Para encerrar o acesso externo, feche a janela do **cloudflared**. O link temporário deixará de funcionar. Se iniciar outro túnel, gere outro QR Code (o endereço muda).

## IMPORTANTE ANTES DE EXPOR A LOJA NA INTERNET

- **Troque** as credenciais MySQL, senha administrativa e `JWT_SECRET` que foram compartilhadas anteriormente. `JWT_SECRET` precisa ter 32+ caracteres aleatórios. Atualize `.env` e execute `npm run create-admin` para atualizar a conta admin. Isso invalida sessões antigas; o banco de dados permanece.
- O acesso QR é temporário e para demonstração acadêmica, **não é uma hospedagem de produção**. Não utilize pagamentos reais nem dados pessoais sensíveis. Explique aos colegas que é uma demonstração de TCC e peça dados de teste quando possível.
- O gateway 3335 restringe as rotas do aluno; o admin permanece no painel local. Mesmo assim, o código base não passou por auditoria de segurança completa. O próprio servidor 3334 continua visível na rede local, por isso use redes confiáveis.
- O portal web atualiza os pedidos do aluno periodicamente (7 s); o painel admin, a cada **3 s**. Isso é sincronização quase em tempo real, não push instantâneo.
- **Não compartilhe** o endereço público que aponta direto à porta 3334; o túnel deve apontar exclusivamente à **porta 3335**.
- Um Cloudflare Quick Tunnel é **temporário**, gera URL nova a cada execução, pode ser instável e não deve ser usado como hospedagem permanente. Fonte: https://developers.cloudflare.com/tunnel/get-started/quick-tunnels/

## Diagnóstico

- Se `npm run dev` falhar, confirme Node, MySQL e `backend/.env`.
- Se `cloudflared` não for reconhecido: instale, depois reabra o CMD.
- Se der `502`: confira se o backend está ligado e se `http://localhost:3334/api/health` responde 200.
- Se o site abrir, mas não cadastrar, verifique os erros no CMD do backend e o acesso a `https://URL-REAL.trycloudflare.com/api/health`.
- Se a escola bloquear ferramentas de túnel, solicite autorização ao TI. **Não tente contornar políticas da rede**.
- Se o contador de alunos não mudar no painel, recarregue o admin, entre em Visão geral e aguarde até 3 s.
