import dotenv from 'dotenv';
dotenv.config();

import { QueryTypes } from 'sequelize';
import { sequelize, DefinitionStoryTheme } from './models';
import type {
  StoryThemeActionType,
  StoryThemeAtmosphereType,
  StoryThemeBackdropType,
  StoryThemeRightActorType,
} from './models/DefinitionStoryTheme';

interface StoryThemeSeed {
  slug: string;
  name: string;
  actionType: StoryThemeActionType;
  backdropType: StoryThemeBackdropType;
  atmosphereType: StoryThemeAtmosphereType;
  defaultRightActor: StoryThemeRightActorType;
  description: string;
}

const INITIAL_STORY_THEMES: StoryThemeSeed[] = [
  {
    slug: 'dialogue_alley',
    name: 'Diálogo no Beco Noturno',
    actionType: 'dialogue',
    backdropType: 'alley',
    atmosphereType: 'rain',
    defaultRightActor: 'informant',
    description: 'Conversa tensa sob postes de luz em beco chuvoso de Nocturna.',
  },
  {
    slug: 'dialogue_room',
    name: 'Diálogo em Cômodo (Chuva na Janela)',
    actionType: 'dialogue',
    backdropType: 'room',
    atmosphereType: 'window_rain',
    defaultRightActor: 'informant',
    description: 'Encontro reservado em sala, quarto ou escritório com chuva batendo na janela.',
  },
  {
    slug: 'dialogue_salon',
    name: 'Audiência no Salão da Corte',
    actionType: 'dialogue',
    backdropType: 'salon',
    atmosphereType: 'gold_dust',
    defaultRightActor: 'vampire_noble',
    description: 'Diálogo formal sob holofotes dourados em salão aristocrático ou Elísio.',
  },
  {
    slug: 'investigation_room',
    name: 'Investigação com Lanterna (Cômodo)',
    actionType: 'investigation',
    backdropType: 'room',
    atmosphereType: 'window_rain',
    defaultRightActor: 'none',
    description: 'Vampiro varre o cômodo escuro com lanterna em busca de pistas.',
  },
  {
    slug: 'investigation_corridor',
    name: 'Investigação em Corredor Escuro',
    actionType: 'investigation',
    backdropType: 'corridor',
    atmosphereType: 'flicker',
    defaultRightActor: 'none',
    description: 'Exploração cautelosa com lanterna sob lâmpada piscando em corredor.',
  },
  {
    slug: 'combat_brawl',
    name: 'Combate / Briga Corpo a Corpo',
    actionType: 'combat',
    backdropType: 'alley',
    atmosphereType: 'rain',
    defaultRightActor: 'guard',
    description: 'Confronto direto com golpes, faíscas de impacto e avanço agressivo.',
  },
  {
    slug: 'stealth_sewer',
    name: 'Furtividade no Subterrâneo',
    actionType: 'stealth',
    backdropType: 'sewer',
    atmosphereType: 'sewer_mist',
    defaultRightActor: 'guard',
    description: 'Infiltração silenciosa entre névoa densa e arcos de esgoto.',
  },
  {
    slug: 'feeding_alley',
    name: 'Caçada Noturna / Alimentação',
    actionType: 'feeding',
    backdropType: 'alley',
    atmosphereType: 'rain',
    defaultRightActor: 'victim',
    description: 'Aproximação predatória para caçar sangue nas ruas.',
  },
];

async function ensureColumnExists(tableName: string, columnName: string) {
  const rows = await sequelize.query<{ count: number }>(
    `SELECT COUNT(*) AS count
     FROM information_schema.COLUMNS
     WHERE TABLE_SCHEMA = DATABASE()
       AND TABLE_NAME = :tableName
       AND COLUMN_NAME = :columnName`,
    {
      replacements: { tableName, columnName },
      type: QueryTypes.SELECT,
    },
  );

  const exists = Number(rows[0]?.count ?? 0) > 0;
  if (!exists) {
    await sequelize.query(
      `ALTER TABLE \`${tableName}\` ADD COLUMN \`${columnName}\` VARCHAR(36) NULL`,
    );
    console.log(`[DB] Coluna ${tableName}.${columnName} adicionada com sucesso.`);
  } else {
    console.log(`[DB] Coluna ${tableName}.${columnName} já existe.`);
  }
}

export async function runStoryThemesSyncAndSeed() {
  await sequelize.authenticate();

  // 1. Cria tabela definition_story_themes se ainda não existir (operação 100% aditiva)
  await DefinitionStoryTheme.sync({ alter: false });
  console.log('[DB] Tabela definition_story_themes sincronizada.');

  // 2. Adiciona colunas themeId em nós e escolhas se ainda não existirem
  await ensureColumnExists('definition_story_nodes', 'themeId');
  await ensureColumnExists('definition_story_choices', 'themeId');

  // 3. Upsert dos temas base
  for (const item of INITIAL_STORY_THEMES) {
    const [theme, created] = await DefinitionStoryTheme.findOrCreate({
      where: { slug: item.slug },
      defaults: item,
    });
    if (!created) {
      await theme.update(item);
    }
  }

  console.log(`[Seed] ${INITIAL_STORY_THEMES.length} temas de crônicas sincronizados.`);
}

if (require.main === module) {
  runStoryThemesSyncAndSeed()
    .then(() => {
      console.log('Seed de temas finalizado com sucesso.');
      process.exit(0);
    })
    .catch((err) => {
      console.error('Erro ao sincronizar/popular temas:', err);
      process.exit(1);
    });
}
