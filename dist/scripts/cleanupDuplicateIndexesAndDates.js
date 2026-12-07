"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const sequelize_1 = require("sequelize");
const database_1 = __importDefault(require("../config/database"));
async function dropDuplicateIndexes(table, column, keepIndex) {
    const rows = await database_1.default.query(`SELECT DISTINCT INDEX_NAME
     FROM INFORMATION_SCHEMA.STATISTICS
     WHERE TABLE_SCHEMA = DATABASE()
       AND TABLE_NAME = :table
       AND COLUMN_NAME = :column
       AND NON_UNIQUE = 0
       AND INDEX_NAME <> 'PRIMARY'`, {
        replacements: { table, column },
        type: sequelize_1.QueryTypes.SELECT,
    });
    const names = rows.map((r) => r.INDEX_NAME);
    if (names.length <= 1) {
        console.log(`[SKIP] ${table}.${column} já possui apenas ${names.length} índice único.`);
        return;
    }
    const indexToKeep = names.includes(keepIndex) ? keepIndex : names[0];
    for (const idx of names) {
        if (idx === indexToKeep)
            continue;
        await database_1.default.query(`ALTER TABLE \`${table}\` DROP INDEX \`${idx}\``);
        console.log(`[OK] Removido índice duplicado ${idx} de ${table} (mantido: ${indexToKeep})`);
    }
}
async function fixZeroDates() {
    const [, metadata] = await database_1.default.query(`UPDATE \`character_vampires\`
     SET \`lastNightCycleDate\` = \`createdAt\`
     WHERE CAST(\`lastNightCycleDate\` AS CHAR) = '0000-00-00 00:00:00'`);
    const affected = metadata?.affectedRows ?? metadata?.changedRows ?? 0;
    console.log(`[OK] Datas zeradas corrigidas em character_vampires: ${affected} registro(s).`);
}
async function run() {
    try {
        await database_1.default.authenticate();
        console.log('Conectado ao banco de dados.');
        await dropDuplicateIndexes('users', 'email', 'email');
        await dropDuplicateIndexes('definition_blood_potencies', 'level', 'level');
        await fixZeroDates();
    }
    finally {
        await database_1.default.close();
    }
}
run()
    .then(() => {
    console.log('Limpeza concluída.');
    process.exit(0);
})
    .catch((err) => {
    console.error('Erro na limpeza:', err);
    process.exit(1);
});
