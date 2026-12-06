import { DataTypes } from 'sequelize';
import { sequelize } from './models';

interface ColumnSpec {
  table: string;
  column: string;
}

const COLUMNS_TO_ADD: ColumnSpec[] = [
  { table: 'DefinitionLocation', column: 'arena_backdrop_url' },
  { table: 'DefinitionMissionIdleAction', column: 'arena_backdrop_url' },
  { table: 'definition_story_choices', column: 'arena_backdrop_url' },
  { table: 'CharacterVampire', column: 'combat_sprite_url' },
  { table: 'character_humans', column: 'combat_sprite_url' },
  { table: 'character_hunters', column: 'combat_sprite_url' },
  { table: 'character_werewolves', column: 'combat_sprite_url' },
  { table: 'character_mages', column: 'combat_sprite_url' },
];

async function run() {
  const qi = sequelize.getQueryInterface();

  for (const spec of COLUMNS_TO_ADD) {
    try {
      const desc = await qi.describeTable(spec.table);
      if (desc[spec.column]) {
        console.log(`[OK] ${spec.table}.${spec.column} já existe.`);
        continue;
      }

      await qi.addColumn(spec.table, spec.column, {
        type: DataTypes.STRING(500),
        allowNull: true,
      });
      console.log(`[ADD] ${spec.table}.${spec.column} adicionada com sucesso.`);
    } catch (err: any) {
      console.error(`[ERRO] ${spec.table}.${spec.column}: ${err.message}`);
      process.exitCode = 1;
    }
  }

  await sequelize.close();
}

run();
