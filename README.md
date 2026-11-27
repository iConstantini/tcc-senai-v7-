# 🍔 SENAI Express V7 — QR Turma

### Sistema inteligente de digitalização da cantina do SENAI

![Version](https://img.shields.io/badge/Versão-7.0-red)
![Node.js](https://img.shields.io/badge/Node.js-Backend-green)
![React Native](https://img.shields.io/badge/React%20Native-Mobile-blue)
![MySQL](https://img.shields.io/badge/MySQL-Database-orange)
![Status](https://img.shields.io/badge/Projeto-TCC-purple)

## 📖 Sobre o projeto

O SENAI Express é um projeto de conclusão de curso (TCC) desenvolvido com o objetivo de modernizar o atendimento da cantina do SENAI, digitalizando pedidos, reduzindo filas e melhorando a experiência dos alunos e administradores.

O sistema possui aplicativo mobile, loja virtual, painel administrativo e integração com banco de dados.

## 🚀 Principais funcionalidades

- Cadastro e login de usuários
- Catálogo digital de produtos
- Carrinho de compras
- Agendamento de retirada
- Pagamentos simulados
- QR Code para acesso dos alunos
- QR Code para retirada de pedidos
- Sistema de pontos e recompensas
- Ranking de usuários
- Controle de estoque
- Gerenciamento de pedidos
- Painel administrativo
- Painel de cozinha e produção
- Dashboard de vendas
- Relatórios administrativos
- Modo claro e escuro
- Interface responsiva
- Autenticação biométrica no aplicativo
- Atualização automática dos pedidos

## 💻 Linguagens e tecnologias

| Tecnologia | Finalidade |
|---|---|
| HTML5 | Estrutura das páginas web |
| CSS3 | Design, responsividade e animações |
| JavaScript | Lógica e interatividade |
| TypeScript | Desenvolvimento e configuração mobile |
| SQL | Manipulação do banco de dados |
| React Native | Desenvolvimento do aplicativo |
| Expo | Execução e testes mobile |
| Node.js | Processamento no servidor |
| Express.js | Desenvolvimento da API REST |
| MySQL | Armazenamento de informações |
| JWT | Autenticação dos usuários |
| Bcrypt | Proteção de senhas |
| Cloudflare Tunnel | Acesso externo ao sistema |
| Git e GitHub | Controle de versões |

## 🏗️ Arquitetura

O projeto utiliza uma arquitetura Full Stack, dividida em três camadas:

- Front-end: interface dos alunos e administradores.
- Back-end: processamento das informações e regras de negócio.
- Banco de dados: armazenamento de usuários, produtos, pedidos e estoque.

## 📂 Estrutura do projeto

- backend/ — Servidor, API e sistema web
- database/ — Scripts do banco de dados
- mobile/ — Aplicativo React Native
- scripts-windows/ — Scripts de inicialização
- backup-original/ — Backup do projeto

## ⚙️ Instalação e execução

### Requisitos

- Node.js
- NPM
- MySQL
- Visual Studio Code (opcional)
- Expo Go (para testes mobile)

### Backend

Entre na pasta backend, configure o arquivo .env, prepare o banco de dados e execute:

    npm install
    npm run dev

### Portal dos alunos

Em outro terminal, dentro da pasta backend:

    node src/student-gateway.js

### Aplicativo mobile

Dentro da pasta mobile:

    npm install
    npx expo start --clear

## 🌐 Endereços locais

| Sistema | Endereço |
|---|---|
| Painel administrativo | http://localhost:3334/painel/ |
| Loja dos alunos | http://localhost:3335/app/ |
| Gerador de QR Code | http://localhost:3334/apresentacao/ |
| Verificação da API | http://localhost:3334/api/health |

## 📱 Acesso por QR Code

O sistema possui um gateway exclusivo para os alunos, permitindo acesso pelo navegador sem a necessidade de instalar o aplicativo.

O acesso externo depende de um Cloudflare Tunnel ativo e de uma conexão de rede autorizada.

## 🔐 Segurança

- Autenticação por tokens JWT
- Senhas protegidas por hash
- Separação entre usuários e administradores
- Controle de permissões
- Variáveis de ambiente
- Gateway de acesso público separado

## 📚 Documentação

- [Acessar código-fonte](./SENAI-Express-V7-QR-Turma/)
- [Guia de instalação V7](./SENAI-Express-V7-QR-Turma/COMECAR-AQUI-V7.md)
- [Guia do QR Code](./SENAI-Express-V7-QR-Turma/COMECAR-AQUI-QR-TURMA.md)
- [Auditoria de funcionalidades](./SENAI-Express-V7-QR-Turma/AUDITORIA-90-FUNCIONALIDADES.md)

## ⚠️ Aviso

Este projeto possui finalidade acadêmica. Os pagamentos são simulados e não realizam cobranças financeiras reais.

O acesso público e algumas funcionalidades dependem da configuração do ambiente e de testes em dispositivos físicos.

## 👨‍💻 Desenvolvimento

**Enzo Constantini**

Projeto de Conclusão de Curso — SENAI

Santo André, São Paulo — 2026

---

**SENAI Express — Tecnologia, inovação e praticidade em um único sistema.**
