"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
const sequelize_1 = require("sequelize");
const models_1 = require("../models");
async function ensureArenaIdColumn(tableName, indexName) {
    const cols = await models_1.sequelize.query(`SELECT COLUMN_NAME
     FROM INFORMATION_SCHEMA.COLUMNS
     WHERE TABLE_SCHEMA = DATABASE()
       AND TABLE_NAME = :tableName
       AND COLUMN_NAME = 'arena_id'
     LIMIT 1`, { replacements: { tableName }, type: sequelize_1.QueryTypes.SELECT });
    if (cols.length === 0) {
        await models_1.sequelize.query(`ALTER TABLE \`${tableName}\`
       ADD COLUMN \`arena_id\` VARCHAR(36) NULL DEFAULT NULL`);
        console.log(`[OK] Coluna arena_id adicionada em ${tableName}`);
    }
    else {
        console.log(`[SKIP] Coluna arena_id já existe em ${tableName}`);
    }
    const idx = await models_1.sequelize.query(`SELECT INDEX_NAME
     FROM INFORMATION_SCHEMA.STATISTICS
     WHERE TABLE_SCHEMA = DATABASE()
       AND TABLE_NAME = :tableName
       AND INDEX_NAME = :indexName
     LIMIT 1`, { replacements: { tableName, indexName }, type: sequelize_1.QueryTypes.SELECT });
    if (idx.length === 0) {
        await models_1.sequelize.query(`CREATE INDEX \`${indexName}\` ON \`${tableName}\` (\`arena_id\`)`);
        console.log(`[OK] Índice ${indexName} criado em ${tableName}`);
    }
}
async function run() {
    await models_1.sequelize.authenticate();
    console.log('Conectado ao banco de dados.');
    // 1. Cria tabela definition_arenas se ainda não existir (sem sync({ alter: true }))
    await models_1.sequelize.query(`
    CREATE TABLE IF NOT EXISTS \`definition_arenas\` (
      \`id\` VARCHAR(36) NOT NULL,
      \`slug\` VARCHAR(80) NOT NULL,
      \`name\` VARCHAR(120) NOT NULL,
      \`description\` TEXT NULL,
      \`backdrop_url\` VARCHAR(500) NOT NULL,
      \`floor_url\` VARCHAR(500) NULL,
      \`backdrop_translate_y\` INT NOT NULL DEFAULT -25,
      \`floor_translate_y\` INT NOT NULL DEFAULT 1,
      \`player_left_pct\` DECIMAL(5,2) NOT NULL DEFAULT 28.00,
      \`player_bottom_pct\` DECIMAL(5,2) NOT NULL DEFAULT 26.00,
      \`player_scale\` DECIMAL(4,2) NOT NULL DEFAULT 1.42,
      \`enemy_left_pct\` DECIMAL(5,2) NOT NULL DEFAULT 72.00,
      \`enemy_bottom_pct\` DECIMAL(5,2) NOT NULL DEFAULT 28.00,
      \`enemy_scale\` DECIMAL(4,2) NOT NULL DEFAULT 1.32,
      \`player_flip_x\` TINYINT(1) NOT NULL DEFAULT 0,
      \`enemy_flip_x\` TINYINT(1) NOT NULL DEFAULT 1,
      \`is_active\` TINYINT(1) NOT NULL DEFAULT 1,
      \`created_at\` DATETIME NOT NULL,
      \`updated_at\` DATETIME NOT NULL,
      PRIMARY KEY (\`id\`),
      UNIQUE KEY \`uniq_da_slug\` (\`slug\`),
      KEY \`idx_da_is_active\` (\`is_active\`)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);
    console.log('[OK] Tabela definition_arenas garantida.');
    // 2. Garante player_flip_x e enemy_flip_x em definition_arenas existentes
    for (const [colName, defVal] of [
        ['player_flip_x', 0],
        ['enemy_flip_x', 1],
    ]) {
        const flipCols = await models_1.sequelize.query(`SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS
       WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'definition_arenas' AND COLUMN_NAME = :colName LIMIT 1`, { replacements: { colName }, type: sequelize_1.QueryTypes.SELECT });
        if (flipCols.length === 0) {
            await models_1.sequelize.query(`ALTER TABLE \`definition_arenas\` ADD COLUMN \`${colName}\` TINYINT(1) NOT NULL DEFAULT ${defVal}`);
            console.log(`[OK] Coluna ${colName} adicionada em definition_arenas`);
        }
    }
    // 3. Adiciona arena_id nas tabelas de destino
    await ensureArenaIdColumn('definition_locations', 'idx_dl_arena_id');
    await ensureArenaIdColumn('definition_mission_idle_actions', 'idx_dmia_arena_id');
    await ensureArenaIdColumn('definition_story_choices', 'idx_dsc_arena_id');
    // 3. Migra a arena inicial de Campo Limpo se existir
    const campoLimpo = await models_1.DefinitionLocation.findOne({
        where: { name: 'Campo Limpo', level: 3 },
    });
    if (campoLimpo && campoLimpo.arenaBackdropUrl) {
        const [arena] = await models_1.DefinitionArena.findOrCreate({
            where: { slug: 'beco-balanca-campo-limpo' },
            defaults: {
                slug: 'beco-balanca-campo-limpo',
                name: 'Beco da Balança — Campo Limpo',
                description: 'Galpões clandestinos e vielas úmidas na Estrada do Campo Limpo.',
                backdropUrl: campoLimpo.arenaBackdropUrl,
                floorUrl: null,
                backdropTranslateY: -25,
                floorTranslateY: 1,
                playerLeftPct: 28,
                playerBottomPct: 26,
                playerScale: 1.42,
                enemyLeftPct: 72,
                enemyBottomPct: 28,
                enemyScale: 1.32,
                isActive: true,
            },
        });
        if (!campoLimpo.arenaId) {
            campoLimpo.arenaId = arena.id;
            await campoLimpo.save();
            console.log(`[OK] Arena "${arena.name}" vinculada a Campo Limpo.`);
        }
    }
    await models_1.sequelize.close();
}
run()
    .then(() => {
    console.log('Sincronização de definition_arenas concluída.');
    process.exit(0);
})
    .catch((err) => {
    console.error('Erro em syncDefinitionArenas:', err);
    process.exit(1);
});
