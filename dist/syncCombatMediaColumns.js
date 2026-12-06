"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const sequelize_1 = require("sequelize");
const models_1 = require("./models");
const COLUMNS_TO_ADD = [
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
    const qi = models_1.sequelize.getQueryInterface();
    for (const spec of COLUMNS_TO_ADD) {
        try {
            const desc = await qi.describeTable(spec.table);
            if (desc[spec.column]) {
                console.log(`[OK] ${spec.table}.${spec.column} já existe.`);
                continue;
            }
            await qi.addColumn(spec.table, spec.column, {
                type: sequelize_1.DataTypes.STRING(500),
                allowNull: true,
            });
            console.log(`[ADD] ${spec.table}.${spec.column} adicionada com sucesso.`);
        }
        catch (err) {
            console.error(`[ERRO] ${spec.table}.${spec.column}: ${err.message}`);
            process.exitCode = 1;
        }
    }
    await models_1.sequelize.close();
}
run();
