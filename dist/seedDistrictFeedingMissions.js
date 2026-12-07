"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
const sequelize_1 = require("sequelize");
const models_1 = require("./models");
async function ensureAdditiveSchema() {
    const columns = await models_1.sequelize.query(`SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS
     WHERE TABLE_SCHEMA = DATABASE()
       AND TABLE_NAME = 'definition_missions_idle'
       AND COLUMN_NAME = 'require_haven_in_district'`, { type: sequelize_1.QueryTypes.SELECT });
    if (columns.length === 0) {
        await models_1.sequelize.query(`ALTER TABLE definition_missions_idle
       ADD COLUMN require_haven_in_district TINYINT(1) NOT NULL DEFAULT 0`);
        console.log('✅ Coluna require_haven_in_district adicionada em definition_missions_idle.');
    }
    else {
        console.log('ℹ️ Coluna require_haven_in_district já existe em definition_missions_idle.');
    }
    await models_1.DefinitionMissionActionRule.sync();
    console.log('✅ Tabela definition_mission_action_rules sincronizada.');
}
async function seedDistrictFeedingMissions() {
    await models_1.sequelize.authenticate();
    console.log('🔌 Conectado ao banco de dados.');
    await ensureAdditiveSchema();
    const districtArg = process.argv.find((a) => a.startsWith('--district='));
    const targetDistrict = districtArg ? districtArg.split('=')[1]?.trim() : undefined;
    const districts = await models_1.DefinitionLocation.findAll({
        where: targetDistrict ? { level: 3, name: targetDistrict } : { level: 3 },
        order: [['name', 'ASC']],
    });
    console.log(`🗺️ Encontrados ${districts.length} bairros (level 3).`);
    let createdCount = 0;
    let skippedCount = 0;
    for (const district of districts) {
        const existing = await models_1.DefinitionMissionIdle.findOne({
            where: {
                locationId: district.id,
                category: 'HUNT',
                requireHavenInDistrict: true,
            },
        });
        if (existing) {
            skippedCount++;
            continue;
        }
        const mission = await models_1.DefinitionMissionIdle.create({
            locationId: district.id,
            title: `Caçada Noturna: ${district.name}`,
            description: `Saia discretamente do seu refúgio em ${district.name}, encontre um ponto sem testemunhas, selecione uma presa isolada e sacie a Besta antes que o alarme se espalhe.`,
            durationMinutes: 2,
            baseDifficulty: 6,
            category: 'HUNT',
            directorContext: 'HUNT',
            requireHavenInDistrict: true,
            allowedRequirements: {
                tier: 1,
                requireHavenInDistrict: true,
            },
            rewardsJson: {
                exp: 15,
            },
            penaltiesJson: {},
            cooldownMinutes: 0,
        });
        const stepsData = [
            {
                stepOrder: 1,
                name: 'Saída do Refúgio',
                description: `Você deixa a segurança do seu refúgio em ${district.name} e desliza pelas sombras da rua.`,
                successText: `As portas se fecham sem ruído. Você atravessa as vielas de ${district.name} sem chamar atenção de câmeras ou vizinhos.`,
                failureText: `Um movimento inesperado na saída alerta transeuntes próximos; você recua antes de encontrar qualquer vítima.`,
            },
            {
                stepOrder: 2,
                name: 'Procurar um Bom Local',
                description: `Você percorre becos, pontos de ônibus e áreas pouco iluminadas de ${district.name} em busca de um terreno seguro para emboscada.`,
                successText: `Você encontra um trecho silencioso longe de postes e vigias — o ponto perfeito para observar sem ser visto.`,
                failureText: `Rondas e movimento intenso bloqueiam os becos de ${district.name}; nenhuma presa em potencial passa pelo local.`,
            },
            {
                stepOrder: 3,
                name: 'Selecionar a Vítima',
                description: `Entre os mortais que cruzam ${district.name}, você avalia quem está isolado, distraído e longe de testemunhas.`,
                successText: `Você isola um alvo solitário caminhando apressado por uma esquina deserta, completamente alheio à sua presença.`,
                failureText: `Antes que você possa se aproximar, o alvo percebe algo errado, apressa o passo e foge em meio ao movimento.`,
            },
            {
                stepOrder: 4,
                name: 'Se Alimentar',
                description: `Você se aproxima pela retaguarda, contém a presa e crava as presas para saciar a Sede.`,
                successText: `O sangue quente aplaca o rugido da Besta. Você sela o ferimento e deixa a vítima atordoada nas sombras de ${district.name}.`,
                failureText: `No último instante, a vítima se debate, grita e consegue se soltar, fugindo desesperada pelas ruas de ${district.name}.`,
            },
        ];
        for (const s of stepsData) {
            const action = await models_1.DefinitionMissionIdleAction.create({
                missionId: mission.id,
                stepOrder: s.stepOrder,
                name: s.name,
                description: s.description,
                difficulty: 6,
                attributeReq: 'Destreza',
                skillReq: 'Sobrevivência',
                successText: s.successText,
                failureText: s.failureText,
                triggerCombatOn: 'NONE',
            });
            // Regra para todos os 4 passos: sem Sobrevivência (0), dificuldade sobe para 7 e exige 2 sucessos
            await models_1.DefinitionMissionActionRule.create({
                actionId: action.id,
                conditionType: 'IF_UNTRAINED',
                difficultyOverride: 7,
                minSuccessesOverride: 2,
                isActive: true,
            });
            // Regra para todos os 4 passos: Falha Crítica (0 sucessos + dado 1, mesmo com Fome 0) -> vítima foge, Fome +1, PROCURADO_POLICIA
            await models_1.DefinitionMissionActionRule.create({
                actionId: action.id,
                conditionType: 'ON_CRITICAL_FAILURE',
                hungerDelta: 1,
                applyTag: 'PROCURADO_POLICIA',
                triggerSoftDeath: false,
                allowCriticalWithoutHunger: true,
                isActive: true,
            });
            // Regras exclusivas do 4º passo (Se Alimentar)
            if (s.stepOrder === 4) {
                await models_1.DefinitionMissionActionRule.create({
                    actionId: action.id,
                    conditionType: 'ON_SUCCESS',
                    hungerDeltaPerSuccess: -1,
                    isActive: true,
                });
                await models_1.DefinitionMissionActionRule.create({
                    actionId: action.id,
                    conditionType: 'ON_MESSY_CRITICAL',
                    setHungerTo: 0,
                    stainsDelta: 1,
                    triggerRemorseCheck: true,
                    triggerSoftDeath: true,
                    isActive: true,
                });
            }
        }
        createdCount++;
    }
    console.log(`🩸 Seed concluído: ${createdCount} missões de caçada criadas (${skippedCount} já existentes).`);
    await models_1.sequelize.close();
}
seedDistrictFeedingMissions().catch((err) => {
    console.error('❌ Erro ao executar seedDistrictFeedingMissions:', err);
    process.exit(1);
});
