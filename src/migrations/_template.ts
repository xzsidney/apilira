import 'dotenv/config';
import { QueryTypes } from 'sequelize';
import sequelize from '../config/db';

/**
 * Template oficial de migration idempotente e aditiva.
 * Copiar para `YYYYMMDD_descricao_curta.ts` e executar com:
 *   npx ts-node src/migrations/YYYYMMDD_descricao_curta.ts
 */

async function columnExists(tableName: string, columnName: string): Promise<boolean> {
  const rows = await sequelize.query<{ total: number }>(
    `SELECT COUNT(*) AS total
       FROM INFORMATION_SCHEMA.COLUMNS
      WHERE TABLE_SCHEMA = DATABASE()
        AND TABLE_NAME = :tableName
        AND COLUMN_NAME = :columnName`,
    {
      replacements: { tableName, columnName },
      type: QueryTypes.SELECT,
    },
  );
  return Number(rows[0]?.total ?? 0) > 0;
}

async function indexExists(tableName: string, indexName: string): Promise<boolean> {
  const rows = await sequelize.query<{ total: number }>(
    `SELECT COUNT(*) AS total
       FROM INFORMATION_SCHEMA.STATISTICS
      WHERE TABLE_SCHEMA = DATABASE()
        AND TABLE_NAME = :tableName
        AND INDEX_NAME = :indexName`,
    {
      replacements: { tableName, indexName },
      type: QueryTypes.SELECT,
    },
  );
  return Number(rows[0]?.total ?? 0) > 0;
}

async function up() {
  await sequelize.authenticate();

  const tableName = 'character_vampires';
  const columnName = 'exemplo_nova_coluna';

  if (!(await columnExists(tableName, columnName))) {
    await sequelize.query(
      `ALTER TABLE \`${tableName}\` ADD COLUMN \`${columnName}\` INT NOT NULL DEFAULT 0`,
    );
    console.log(`[Migration] Coluna ${tableName}.${columnName} adicionada.`);
  } else {
    console.log(`[Migration] Coluna ${tableName}.${columnName} já existe — ignorada.`);
  }

  const indexName = 'idx_exemplo_nova_coluna';
  if (!(await indexExists(tableName, indexName))) {
    await sequelize.query(
      `CREATE INDEX \`${indexName}\` ON \`${tableName}\` (\`${columnName}\`)`,
    );
    console.log(`[Migration] Índice ${indexName} criado.`);
  }
}

up()
  .catch((err) => {
    console.error('[Migration] Erro:', err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await sequelize.close();
  });
