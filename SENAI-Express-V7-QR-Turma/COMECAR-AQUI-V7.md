# SENAI Express V7 — Ultimate Edition | TCC

**Base:** V6 original recebida; alterações feitas em pasta separada e banco V7 isolado. Projeto acadêmico com pagamento **SIMULADO**. A interface web e o painel usam HTML/CSS/JavaScript, e a API permanece Node.js + MySQL; o celular usa Expo / React Native.

> **Leia antes de usar:** este ZIP é a versão mais ampla implementada nesta sessão, não a comprovação de que todas as 90 ideias estão concluídas. Confira `AUDITORIA-90-FUNCIONALIDADES.md` e `TESTES-E-LIMITACOES.md`.

## O que vem no pacote

- `backend/src/`: API Express, autenticação JWT, estoque e pedidos, cupons, pontos e resgates transacionais, QR de retirada, auditoria.
- `backend/public/`: painel do administrador em `/painel/`, com cozinha em kanban, gráficos, estoque, pontos, cupons, relatórios, suporte.
- `backend/store/`: site responsivo e PWA do aluno em `/app/`, com cardápio, carrinho, compras, pedidos, favoritos, pontos, recompensas, notificações.
- `mobile/`: app Expo com telas do aluno e do admin, temas, toasts, sons, agenda, QR e desbloqueio biométrico opcional em aparelho compatível.
- `database/INSTALAR_BANCO_V7.sql`: instalador de **banco NOVO** `senai_express_v7` com tabelas, índices e catálogo de exemplo.
- `scripts-windows/`: atalhos `.cmd` para iniciar os projetos.
- `backup-original/`: cópia do ZIP V6 recebido, sem modificação.

## Passo a passo no Windows 10/11

### 1) Extrair a pasta e instalar dependências

Requisitos: **Node.js + npm**, **MySQL 8**, **MySQL Workbench**, celular na mesma rede Wi-Fi para usar Expo. Conexão à internet necessária para `npm install`, caso não tenha as dependências em cache.

Extraia o ZIP normalmente. Não tente rodar o aplicativo de dentro do ZIP compactado.

### 2) Criar banco isolado

Abra o MySQL Workbench, conecte ao MySQL e execute **apenas** o arquivo `database/INSTALAR_BANCO_V7.sql`. Ele cria `senai_express_v7`. Não aplique os scripts antigos no banco V3/V6. Não execute `MIGRACAO-V7.sql` novamente sobre a instalação nova, pois já está incorporado.

Opcional (recomendado): crie uma conta própria para a API executando, no Workbench como administrador:

```sql
CREATE USER IF NOT EXISTS 'senai_v7'@'127.0.0.1' IDENTIFIED BY 'ESCOLHA-UMA-SENHA-FORTE';
GRANT SELECT, INSERT, UPDATE, DELETE ON senai_express_v7.* TO 'senai_v7'@'127.0.0.1';
```

Use o mesmo usuário e senha em `.env`. Se sua instalação só aceita host `localhost`, ajuste usuário e DB_HOST conforme necessário.

### 3) Configurar backend e criar admin

Abra **Prompt de Comando** na pasta `backend`:

```bat
copy .env.example .env
npm install
```

Abra `backend/.env` e configure `DB_USER`, `DB_PASSWORD`, `DB_NAME=senai_express_v7`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` (pelo menos 10 caracteres). A chave JWT pode ser gerada com:

```bat
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Cole a saída em `JWT_SECRET` (não compartilhe essa chave). Em seguida:

```bat
npm run create-admin
npm run dev
```

O terminal deve informar que o servidor está em **http://localhost:3334**. Confira o navegador em **http://localhost:3334/api/health** para confirmar a conexão SQL.

### 4) Abrir as telas web

No **mesmo computador** do backend, abra:

- **Loja do aluno:** http://localhost:3334/app/
- **Painel administrativo + cozinha:** http://localhost:3334/painel/

Entre no painel usando o ADMIN_EMAIL e ADMIN_PASSWORD definidos por você. No modo web, o sistema ocupa a tela do PC/tablet/celular e se adapta à largura. Não há outro serviço ou porta 3000: a API serve as páginas.

### 5) Iniciar o celular com Expo

Abra outro terminal, dentro da pasta `mobile`:

```bat
npm install
```

Em `mobile/src/config.ts`, substitua a configuração **`SEU_IP_ATUAL` pelo IPv4 do PC** obtido com `ipconfig`, por exemplo:

```ts
export const API_URL = 'http://192.168.0.12:3334/api';
```

**Esse IP é um EXEMPLO.** Celular e PC devem estar na mesma rede. Autorize a porta 3334 no firewall do Windows para uso em rede local quando solicitado. No terminal `mobile`:

```bat
npx expo start --clear
```

Abra o app Expo Go compatível com o SDK instalado ou use um development build quando necessário. Recursos como **Face ID** podem exigir development build iOS e aparelho compatível. Não use `localhost` como endereço do backend no celular.

### 6) Demonstração recomendada do TCC

1. Crie um usuário aluno na loja web ou no Expo.
2. Faça um pedido; escolha horário e pagamento simulado; veja código/QR de retirada.
3. Abra `/painel/` num notebook e avance o pedido: confirmado → preparando → pronto.
4. No celular/web, aguarde atualização automática (consulta periódica, não instantânea por socket).
5. Confirme a entrega no painel digitando o **código exato** do aluno: ele recebe 100 pontos por R$ 1 do valor final.
6. Na loja de pontos, resgate uma recompensa; marque pronta no painel e confirme entrega com o código do resgate.
7. Confira relatório, estoque e registros de auditoria. Teste também o cancelamento antes do preparo e um cupom criado no painel.

### Testes automáticos disponíveis

```bat
cd backend
npm run test:core
```

Os testes de regra de pontos, duplicação, resgates e QR não exigem banco. Também faça o roteiro manual `CHECKLIST-TESTE-REAL.md` depois de instalar.

### Diagnóstico rápido

- `Access denied`: conferir DB_USER/DB_PASSWORD/host/permissões no `.env`.
- `Unknown database`: executar `INSTALAR_BANCO_V7.sql` no Workbench.
- `Cannot find module`: fazer `npm install` na pasta correta.
- `Network request failed` no Expo: editar `mobile/src/config.ts`, checar IP, rede Wi-Fi, firewall e porta.
- `Sessão inválida`: verificar se `JWT_SECRET` não mudou e fazer login novamente.
- Erros de componentes biométricos/SDK: instalar dependências compatíveis via `npx expo install` e usar development build se necessário.

### Segurança e limites

Pagamento e Pix são **demonstrativos**, não monetizam e não devem ser usados para vendas reais. QR de retirada contém um código da aplicação, não dados bancários. Não publicar servidor diretamente na internet sem HTTPS, controle de origem CORS, revisão de segurança, limites de upload, gestão de sessão, LGPD e testes completos. O painel guarda token em memória e exige permissão admin nas rotas. O PWA guarda somente arquivos estáticos; pedidos exigem backend online.

**Nota técnica:** o antigo `mobile/package-lock.json` não combinava com `package.json`; ficou guardado como `package-lock-V6-LEGADO.json`. Execute `npm install` no `mobile` para gerar um lock atualizado para sua versão.
