"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const database_1 = __importDefault(require("../config/database"));
const sequelize_1 = require("sequelize");
const COLUMNS_TO_ADD = [
    // definition_story_nodes
    { table: 'definition_story_nodes', column: 'required_npc_species', definition: 'VARCHAR(30) NULL' },
    { table: 'definition_story_nodes', column: 'required_npc_id', definition: 'VARCHAR(36) NULL' },
    { table: 'definition_story_nodes', column: 'fallback_dead_node_id', definition: 'VARCHAR(36) NULL' },
    // definition_story_choices
    { table: 'definition_story_choices', column: 'required_money', definition: 'INT NULL' },
    { table: 'definition_story_choices', column: 'required_equipment_id', definition: 'VARCHAR(36) NULL' },
    { table: 'definition_story_choices', column: 'director_outcome_tag', definition: 'VARCHAR(60) NULL' },
    // 5 species tables
    ...['CharacterVampire', 'character_humans', 'character_hunters', 'character_werewolves', 'character_mages'].flatMap((table) => [
        { table, column: 'is_protected', definition: 'TINYINT(1) NOT NULL DEFAULT 0' },
        { table, column: 'killed_by_character_id', definition: 'VARCHAR(36) NULL' },
        { table, column: 'died_at', definition: 'DATETIME NULL' },
        { table, column: 'death_district_id', definition: 'VARCHAR(36) NULL' },
        { table, column: 'death_cause', definition: 'VARCHAR(255) NULL' },
    ]),
];
async function run() {
    try {
        await database_1.default.authenticate();
        const dbName = database_1.default.getDatabaseName();
        let added = 0;
        let skipped = 0;
        for (const spec of COLUMNS_TO_ADD) {
            const rows = await database_1.default.query(`SELECT COUNT(*) AS cnt FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = :db AND TABLE_NAME = :table AND COLUMN_NAME = :col`, {
                replacements: { db: dbName, table: spec.table, col: spec.column },
                type: sequelize_1.QueryTypes.SELECT,
            });
            const exists = Number(rows[0]?.cnt || 0) > 0;
            if (exists) {
                skipped++;
                continue;
            }
            await database_1.default.query(`ALTER TABLE \`${spec.table}\` ADD COLUMN \`${spec.column}\` ${spec.definition}`);
            console.log(`+ Added ${spec.table}.${spec.column}`);
            added++;
        }
        console.log(`Migration Phase 2 complete: ${added} columns added, ${skipped} already existed.`);
        process.exit(0);
    }
    catch (err) {
        console.error('Migration failed:', err);
        process.exit(1);
    }
}
run();
