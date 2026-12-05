"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.runActionsSyncAndSeed = runActionsSyncAndSeed;
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
const models_1 = require("./models");
const actions_json_1 = __importDefault(require("./data/actions.json"));
async function runActionsSyncAndSeed() {
    await models_1.sequelize.authenticate();
    // Sincronização 100% aditiva: cria definition_actions se ainda não existir
    await models_1.DefinitionAction.sync({ alter: false });
    console.log('[DB] Tabela definition_actions sincronizada (modo aditivo).');
    let createdCount = 0;
    let updatedCount = 0;
    for (const raw of actions_json_1.default) {
        const payload = {
            slug: raw.slug.trim(),
            name: raw.name.trim(),
            category: raw.category,
            description: raw.description.trim(),
            synonyms: Array.isArray(raw.synonyms) ? raw.synonyms : [],
            attributeSlug: raw.attribute.trim(),
            skillSlug: raw.skill ? raw.skill.trim() : null,
            disciplineSlug: raw.discipline ? raw.discipline.trim() : null,
            requiresRoll: raw.requires_roll ?? true,
            defaultDifficulty: raw.default_difficulty ?? 2,
            masqueradeRisk: (raw.masquerade_risk || 'NONE'),
            isActive: raw.is_active ?? true,
        };
        const [action, created] = await models_1.DefinitionAction.findOrCreate({
            where: { slug: payload.slug },
            defaults: payload,
        });
        if (created) {
            createdCount++;
        }
        else {
            await action.update(payload);
            updatedCount++;
        }
    }
    console.log(`[Seed] definition_actions concluído: ${createdCount} criadas, ${updatedCount} atualizadas (total JSON: ${actions_json_1.default.length}).`);
}
if (require.main === module) {
    runActionsSyncAndSeed()
        .then(() => {
        console.log('Seed de ações finalizado com sucesso.');
        process.exit(0);
    })
        .catch((err) => {
        console.error('Erro ao sincronizar/popular definition_actions:', err);
        process.exit(1);
    });
}
