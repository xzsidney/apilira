import path from 'path';
import dotenv from 'dotenv';

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

import sequelize from '../config/database';

const NEW_COLUMNS = [
  { name: 'obscurity_level', label: 'Ocultação / Discrição' },
  { name: 'size_level', label: 'Tamanho / Capacidade' },
  { name: 'escape_routes_level', label: 'Acesso / Rotas de Fuga' },
  { name: 'network_level', label: 'Rede / Infraestrutura' },
  { name: 'domain_level', label: 'Domínio / Controle Local' },
] as const;

/**
 * Script aditivo idempotente: adiciona as 5 novas colunas de atributos do Refúgio
 * na tabela `character_havens` verificando `INFORMATION_SCHEMA.COLUMNS` antes.
 */
async function addHavenAttributes() {
  try {
    await sequelize.authenticate();
    console.log('Conectado ao banco de dados.');

    const [rows] = await sequelize.query(
      `SELECT COLUMN_NAME
       FROM INFORMATION_SCHEMA.COLUMNS
       WHERE TABLE_SCHEMA = DATABASE()
         AND TABLE_NAME = 'character_havens'`,
    );

    const existingColumns = new Set(
      (rows as Array<{ COLUMN_NAME: string }>).map((r) => r.COLUMN_NAME.toLowerCase()),
    );

    for (const col of NEW_COLUMNS) {
      if (existingColumns.has(col.name)) {
        console.log(`Coluna '${col.name}' já existe em character_havens. Ignorando.`);
        continue;
      }

      await sequelize.query(
        `ALTER TABLE character_havens ADD COLUMN ${col.name} INT NOT NULL DEFAULT 1`,
      );
      console.log(`Coluna '${col.name}' (${col.label}) adicionada com sucesso.`);
    }

    console.log('Atualização aditiva de character_havens concluída.');
    process.exit(0);
  } catch (error) {
    console.error('Erro ao adicionar colunas em character_havens:', error);
    process.exit(1);
  }
}

void addHavenAttributes();
