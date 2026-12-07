"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const sequelize_1 = require("sequelize");
const database_1 = __importDefault(require("../config/database"));
const INDEXES_TO_ENSURE = [
    {
        table: 'character_status_tags',
        indexName: 'idx_cst_char_status_exp',
        columns: ['character_id', 'status', 'expires_at'],
    },
    {
        table: 'world_news_feed',
        indexName: 'idx_wnf_feed_query',
        columns: ['channel', 'district_id', 'expires_at', 'created_at'],
    },
    {
        table: 'character_story_progress',
        indexName: 'uniq_csp_char_adv',
        columns: ['characterId', 'adventureId'],
        unique: true,
    },
    {
        table: 'definition_story_nodes',
        indexName: 'idx_dsn_adventure',
        columns: ['adventureId'],
    },
    {
        table: 'definition_story_choices',
        indexName: 'idx_dsc_node',
        columns: ['nodeId'],
    },
    {
        table: 'character_vampires',
        indexName: 'idx_cv_locations',
        columns: ['currentLocationId', 'homeLocationId'],
    },
    {
        table: 'character_combat_skills',
        indexName: 'uniq_ccs_char_skill',
        columns: ['character_vampire_id', 'combat_skill_id'],
        unique: true,
    },
    {
        table: 'world_director_rules',
        indexName: 'idx_wdr_trigger_active',
        columns: ['trigger_event', 'is_active'],
    },
    {
        table: 'definition_missions_idle',
        indexName: 'idx_dmi_cat_loc',
        columns: ['category', 'locationId'],
    },
    {
        table: 'definition_mission_action_rules',
        indexName: 'idx_dmar_action_id',
        columns: ['action_id'],
    },
];
async function run() {
    try {
        await database_1.default.authenticate();
        console.log('Conectado ao banco de dados com sucesso.');
        for (const spec of INDEXES_TO_ENSURE) {
            const existing = await database_1.default.query(`SELECT INDEX_NAME FROM INFORMATION_SCHEMA.STATISTICS
         WHERE TABLE_SCHEMA = DATABASE()
           AND TABLE_NAME = :table
           AND INDEX_NAME = :indexName
         LIMIT 1`, {
                replacements: { table: spec.table, indexName: spec.indexName },
                type: sequelize_1.QueryTypes.SELECT,
            });
            if (existing.length > 0) {
                console.log(`[SKIP] Índice ${spec.indexName} já existe em ${spec.table}`);
                continue;
            }
            const uniqueSql = spec.unique ? 'UNIQUE ' : '';
            const colsSql = spec.columns.map((c) => `\`${c}\``).join(', ');
            const sql = `CREATE ${uniqueSql}INDEX \`${spec.indexName}\` ON \`${spec.table}\` (${colsSql})`;
            try {
                await database_1.default.query(sql);
                console.log(`[OK] Criado ${spec.unique ? 'UNIQUE ' : ''}índice ${spec.indexName} em ${spec.table}`);
            }
            catch (err) {
                console.error(`[ERRO] Falha ao criar índice ${spec.indexName} em ${spec.table}:`, err?.message || err);
            }
        }
    }
    finally {
        await database_1.default.close();
    }
}
run()
    .then(() => {
    console.log('Finalizado.');
    process.exit(0);
})
    .catch((err) => {
    console.error('Erro fatal:', err);
    process.exit(1);
});
