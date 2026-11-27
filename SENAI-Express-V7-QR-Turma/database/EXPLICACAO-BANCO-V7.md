# SENAI Express V7 — MySQL

- Banco independente: `senai_express_v7` (não substitui os bancos anteriores).
- Execute apenas **INSTALAR_BANCO_V7.sql** no Workbench para uma instalação nova. Ele já inclui as tabelas do módulo V7 e catálogo exemplo.
- O script **MIGRACAO-V7.sql** é referência de mudanças para quem já tem a estrutura base copiada para `senai_express_v7`. **Não execute sobre V3 ou V6.**
- Confira no começo do editor que o banco selecionado é `senai_express_v7` antes de executar scripts.
- Faça backup previamente: `mysqldump -u root -p senai_express_v6 > backup_v6.sql`.
- Configurar `backend/.env` com `DB_NAME=senai_express_v7` e usuário do MySQL autorizado nesse banco.
- Os pagamentos são simulados. Nenhuma integração com cobrança bancária ou Pix real.
