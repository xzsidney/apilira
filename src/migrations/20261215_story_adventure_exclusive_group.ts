import 'dotenv/config';
import { QueryTypes } from 'sequelize';
import sequelize from '../config/database';

/**
 * Migration aditiva e idempotente para adicionar `exclusiveGroup`
 * na tabela `definition_story_adventures`, permitindo crônicas mutuamente exclusivas.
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

  const tableName = 'definition_story_adventures';
  const columnName = 'exclusiveGroup';

  if (!(await columnExists(tableName, columnName))) {
    await sequelize.query(
      `ALTER TABLE \`${tableName}\` ADD COLUMN \`${columnName}\` VARCHAR(100) NULL DEFAULT NULL`,
    );
    console.log(`[Migration] Coluna ${tableName}.${columnName} adicionada.`);
  } else {
    console.log(`[Migration] Coluna ${tableName}.${columnName} já existe — ignorada.`);
  }

  const indexName = 'idx_story_adventures_exclusive_group';
  if (!(await indexExists(tableName, indexName))) {
    await sequelize.query(
      `CREATE INDEX \`${indexName}\` ON \`${tableName}\` (\`${columnName}\`)`,
    );
    console.log(`[Migration] Índice ${indexName} criado.`);
  } else {
    console.log(`[Migration] Índice ${indexName} já existe — ignorado.`);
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
