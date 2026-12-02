"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.runStoryThemesSyncAndSeed = runStoryThemesSyncAndSeed;
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
const sequelize_1 = require("sequelize");
const models_1 = require("./models");
const INITIAL_STORY_THEMES = [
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
async function ensureColumnExists(tableName, columnName) {
    const rows = await models_1.sequelize.query(`SELECT COUNT(*) AS count
     FROM information_schema.COLUMNS
     WHERE TABLE_SCHEMA = DATABASE()
       AND TABLE_NAME = :tableName
       AND COLUMN_NAME = :columnName`, {
        replacements: { tableName, columnName },
        type: sequelize_1.QueryTypes.SELECT,
    });
    const exists = Number(rows[0]?.count ?? 0) > 0;
    if (!exists) {
        await models_1.sequelize.query(`ALTER TABLE \`${tableName}\` ADD COLUMN \`${columnName}\` VARCHAR(36) NULL`);
        console.log(`[DB] Coluna ${tableName}.${columnName} adicionada com sucesso.`);
    }
    else {
        console.log(`[DB] Coluna ${tableName}.${columnName} já existe.`);
    }
}
async function runStoryThemesSyncAndSeed() {
    await models_1.sequelize.authenticate();
    // 1. Cria tabela definition_story_themes se ainda não existir (operação 100% aditiva)
    await models_1.DefinitionStoryTheme.sync({ alter: false });
    console.log('[DB] Tabela definition_story_themes sincronizada.');
    // 2. Adiciona colunas themeId em nós e escolhas se ainda não existirem
    await ensureColumnExists('definition_story_nodes', 'themeId');
    await ensureColumnExists('definition_story_choices', 'themeId');
    // 3. Upsert dos temas base
    for (const item of INITIAL_STORY_THEMES) {
        const [theme, created] = await models_1.DefinitionStoryTheme.findOrCreate({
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
