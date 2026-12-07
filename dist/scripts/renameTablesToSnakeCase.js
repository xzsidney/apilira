"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const sequelize_1 = require("sequelize");
const database_1 = __importDefault(require("../config/database"));
const TABLE_RENAMES = [
    ['User', 'users'],
    ['CharacterVampire', 'character_vampires'],
    ['CharacterVampireAttribute', 'character_vampire_attributes'],
    ['CharacterVampireBackground', 'character_vampire_backgrounds'],
    ['CharacterVampireDiscipline', 'character_vampire_disciplines'],
    ['CharacterVampireEquipment', 'character_vampire_equipments'],
    ['CharacterVampireMeritFlaw', 'character_vampire_merits_flaws'],
    ['CharacterVampirePower', 'character_vampire_powers'],
    ['CharacterVampireSkill', 'character_vampire_skills'],
    ['CreationPackage', 'creation_packages'],
    ['CreationPackageItem', 'creation_package_items'],
    ['DefinitionArchetype', 'definition_archetypes'],
    ['DefinitionAttribute', 'definition_attributes'],
    ['DefinitionBackground', 'definition_backgrounds'],
    ['DefinitionBloodPotency', 'definition_blood_potencies'],
    ['DefinitionClan', 'definition_clans'],
    ['DefinitionDiscipline', 'definition_disciplines'],
    ['DefinitionDisciplinePower', 'definition_discipline_powers'],
    ['DefinitionEquipment', 'definition_equipments'],
    ['DefinitionLocation', 'definition_locations'],
    ['DefinitionMeritFlaw', 'definition_merits_flaws'],
    ['DefinitionMissionIdleAction', 'definition_mission_idle_actions'],
    ['DefinitionPredator', 'definition_predators'],
    ['DefinitionResonance', 'definition_resonances'],
    ['DefinitionSkill', 'definition_skills'],
];
async function tableExistsExact(tableName) {
    const rows = await database_1.default.query(`SELECT TABLE_NAME FROM INFORMATION_SCHEMA.TABLES
     WHERE TABLE_SCHEMA = DATABASE()
       AND BINARY TABLE_NAME = :tableName
     LIMIT 1`, {
        replacements: { tableName },
        type: sequelize_1.QueryTypes.SELECT,
    });
    return rows.length > 0;
}
async function run() {
    try {
        await database_1.default.authenticate();
        console.log('Conectado ao banco de dados.');
        for (const [oldName, newName] of TABLE_RENAMES) {
            const hasOld = await tableExistsExact(oldName);
            const hasNew = await tableExistsExact(newName);
            if (!hasOld && hasNew) {
                console.log(`[SKIP] ${newName} já está padronizada.`);
                continue;
            }
            if (!hasOld && !hasNew) {
                console.warn(`[WARN] Nem ${oldName} nem ${newName} existem no banco.`);
                continue;
            }
            if (hasOld && hasNew) {
                console.error(`[CONFLITO] Ambas ${oldName} e ${newName} existem! Abortando este item por segurança.`);
                continue;
            }
            await database_1.default.query(`RENAME TABLE \`${oldName}\` TO \`${newName}\``);
            console.log(`[OK] Renomeada: ${oldName} -> ${newName}`);
        }
    }
    finally {
        await database_1.default.close();
    }
}
run()
    .then(() => {
    console.log('Padronização de tabelas concluída.');
    process.exit(0);
})
    .catch((err) => {
    console.error('Erro ao renomear tabelas:', err);
    process.exit(1);
});
