# Padrão Oficial de Migrations (`apilira/src/migrations/`)

Todas as alterações estruturais de banco de dados para novas funcionalidades devem seguir este padrão:

1. **Nomenclatura cronológica:** `YYYYMMDD_descricao_curta.ts` (ex.: `20261215_add_clan_reputation_column.ts`).
2. **100% Aditivo e Idempotente:**
   - Sempre consultar `INFORMATION_SCHEMA.TABLES`, `INFORMATION_SCHEMA.COLUMNS` ou `INFORMATION_SCHEMA.STATISTICS` antes de executar `CREATE TABLE`, `ADD COLUMN` ou `CREATE INDEX`.
   - Reexecutar a migration duas vezes seguidas nunca deve gerar erro nem duplicar índices.
3. **Proibições (`.agents/AGENTS.md`):**
   - **Nunca** usar `sequelize.sync({ alter: true })` em produção ou scripts.
   - **Nunca** executar `DROP TABLE`, `DROP COLUMN`, `TRUNCATE` ou `DELETE` em massa sem autorização explícita do usuário.
4. **Nomenclatura SQL:**
   - Tabelas novas em `snake_case` minúsculo no plural (prefixo `definition_` para bibliotecas de regras).
   - Modelos Sequelize com `freezeTableName: true` e `tableName` explícito em `snake_case`.

Use [`_template.ts`](./_template.ts) como base para toda nova migration.
