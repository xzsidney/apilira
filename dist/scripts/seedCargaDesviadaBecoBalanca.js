"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
const models_1 = require("../models");
async function run() {
    await models_1.sequelize.authenticate();
    console.log('Conectado ao banco de dados.');
    const campoLimpo = await models_1.DefinitionLocation.findOne({
        where: { name: 'Campo Limpo', level: 3 },
    });
    if (!campoLimpo) {
        throw new Error('Bairro "Campo Limpo" não encontrado em definition_locations.');
    }
    const existing = await models_1.DefinitionMissionIdle.findOne({
        where: {
            locationId: campoLimpo.id,
            title: 'Carga Desviada no Beco da Balança',
        },
    });
    if (existing) {
        console.log('[SKIP] Missão "Carga Desviada no Beco da Balança" já cadastrada:', existing.id);
        await models_1.sequelize.close();
        return;
    }
    const [glock17, choque] = await Promise.all([
        models_1.DefinitionEquipment.findOne({ where: { name: 'Glock 17' } }),
        models_1.DefinitionEquipment.findOne({ where: { name: 'Equipamento de Choque' } }),
    ]);
    const equipmentDropIds = [glock17?.id, choque?.id].filter((id) => Boolean(id));
    await models_1.sequelize.transaction(async (t) => {
        const mission = await models_1.DefinitionMissionIdle.create({
            locationId: campoLimpo.id,
            title: 'Carga Desviada no Beco da Balança',
            description: 'Os carregamentos clandestinos de Raul "Sombra" Vasconcelos passam pela Estrada do Campo Limpo sob escolta reduzida antes da troca de turno da PM. Aproveite a baixa vigilância da região para interceptar uma caixa de equipamentos táticos no Beco da Balança sem chamar a atenção dos Lasombra.',
            durationMinutes: 2,
            baseDifficulty: 6,
            category: 'OPERATION',
            cooldownMinutes: 60,
            allowedRequirements: {
                tier: 1,
            },
            rewardsJson: {
                exp: 2,
                money: 150,
                equipmentDropIds,
            },
            penaltiesJson: {
                healthDamageSuperficial: 1,
            },
        }, { transaction: t });
        const actionsData = [
            {
                stepOrder: 1,
                name: 'Sondar o Beco da Balança',
                description: 'Você observa as vielas da Vila Pirajussara e analisa a rotina dos olheiros antes de se aproximar do galpão.',
                difficulty: 6,
                attributeReq: 'Raciocínio',
                skillReq: 'Furtividade',
                successText: 'Você se mistura às sombras das vielas da Vila Pirajussara e identifica o galpão exato onde os capangas descarregam as caixas.',
                failureText: 'Um olheiro de Cleber "Faca-Cega" percebe sua movimentação perto do muro e fecha o portão principal antes da hora — você é encurralado e precisa lutar!',
                triggerCombatOn: 'ON_FAILURE',
                combatEnemiesJson: [
                    {
                        id: '17386a30-9cba-4927-b7fd-9e451e5a0513',
                        species: 'HUMAN',
                        name: 'Maicon "Dois-Toques" Ferreira',
                    },
                ],
            },
            {
                stepOrder: 2,
                name: 'Forçar o Cadeado do Depósito',
                description: 'Com o perímetro mapeado, você se aproxima da porta lateral do depósito para abrir a tranca sem disparar alarmes.',
                difficulty: 6,
                attributeReq: 'Destreza',
                skillReq: 'Ladroagem',
                successText: 'Com movimentos precisos, você rompe a tranca da porta lateral sem disparar alarmes e localiza o engradado marcado.',
                failureText: 'A tranca emperra e o estalo metálico ecoa pelo galpão, atraindo a atenção da vigília interna — Cleber "Faca-Cega" surge das sombras para o confronto!',
                triggerCombatOn: 'ON_FAILURE',
                combatEnemiesJson: [
                    {
                        id: '90ac0e8f-a9de-4d71-aa8e-d46c1347ca69',
                        species: 'VAMPIRE',
                        name: 'Cleber "Faca-Cega" Moreira',
                    },
                ],
            },
            {
                stepOrder: 3,
                name: 'Extrair o Equipamento e Sumir',
                description: 'Com a caixa tática em mãos, você precisa atravessar o pátio dos fundos e saltar o muro antes da troca de turno da PM.',
                difficulty: 6,
                attributeReq: 'Força',
                skillReq: 'Atletismo',
                successText: 'Você apanha o equipamento, salta o muro dos fundos e desaparece na garoa antes mesmo da viatura da PM dobrar a esquina.',
                failureText: 'Na fuga, um disparo de advertência atinge seu ombro e a ronda comprada bloqueia a saída do beco — só resta abrir caminho na força!',
                triggerCombatOn: 'ON_FAILURE',
                combatEnemiesJson: [
                    {
                        id: '14700ffc-0bb8-4d9d-a095-edecc630ebc0',
                        species: 'HUMAN',
                        name: 'Sargento Valdemar "Caixa-Preta" Soares',
                    },
                ],
            },
        ];
        for (const action of actionsData) {
            await models_1.DefinitionMissionIdleAction.create({
                missionId: mission.id,
                ...action,
            }, { transaction: t });
        }
        console.log('[OK] Missão cadastrada com sucesso:', {
            missionId: mission.id,
            location: campoLimpo.name,
            equipmentDropIds,
            steps: actionsData.length,
        });
    });
    await models_1.sequelize.close();
}
run().catch((err) => {
    console.error('Erro ao cadastrar missão:', err);
    process.exit(1);
});
