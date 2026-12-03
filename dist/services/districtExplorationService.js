"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ExplorationError = void 0;
exports.startDistrictExploration = startDistrictExploration;
const models_1 = require("../models");
const NightCycleService_1 = require("./NightCycleService");
const missionRequirementsService_1 = require("./missionRequirementsService");
const weatherService_1 = require("./weatherService");
const WorldDirectorService_1 = require("./WorldDirectorService");
class ExplorationError extends Error {
    statusCode;
    constructor(statusCode, message) {
        super(message);
        this.statusCode = statusCode;
        this.name = 'ExplorationError';
    }
}
exports.ExplorationError = ExplorationError;
const BUILDING_LABELS = ['CLUBE', 'BAR', 'PRÉDIO', 'GALPÃO', 'ESCRITÓRIO'];
const INFORMANT_DIALOGUES = [
    'Ouvi falar de um carregamento chegando...',
    'Cuidado com a esquina da 4ª...',
    'Tem gente pagando bem por informação...',
    'A polícia reforçou a ronda perto da praça...',
    'Um contato deixou um recado no beco...',
];
const INFORMANT_OPTIONS = [
    { name: 'Contato nas Sombras', attr: 'Carisma', skill: 'Persuasão' },
    { name: 'Informante da Esquina', attr: 'Manipulação', skill: 'Manha' },
    { name: 'Sussurros no Beco', attr: 'Carisma', skill: 'Manha' },
];
const BUILDING_OPTIONS = [
    { attr: 'Destreza', skill: 'Furtividade' },
    { attr: 'Inteligência', skill: 'Investigação' },
];
const STREET_ENCOUNTER_OPTIONS = [
    {
        entityType: 'victim',
        name: 'Ronda pelo Beco',
        attr: 'Raciocínio',
        skill: 'Prontidão',
    },
    {
        entityType: 'guard',
        name: 'Patrulha na Encruzilhada',
        attr: 'Percepção',
        skill: 'Furtividade',
    },
    {
        entityType: 'informant',
        name: 'Olheiro da Madrugada',
        attr: 'Manipulação',
        skill: 'Persuasão',
        dialogueSnippet: 'Vi movimento estranho atrás do galpão...',
    },
    {
        entityType: 'terminal',
        name: 'Caixa de Registro Urbano',
        attr: 'Raciocínio',
        skill: 'Sobrevivência',
    },
];
function pickRandom(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
}
function rollD10Pool(numDice, difficulty = 6) {
    const rolls = [];
    let successes = 0;
    for (let d = 0; d < numDice; d++) {
        const roll = Math.floor(Math.random() * 10) + 1;
        rolls.push(roll);
        if (roll >= difficulty)
            successes++;
        if (roll === 10)
            successes++;
    }
    return { rolls, successes };
}
async function startDistrictExploration(characterId, locationId) {
    if (!locationId || !characterId) {
        throw new ExplorationError(400, 'locationId e characterId são obrigatórios.');
    }
    const character = await models_1.CharacterVampire.findByPk(characterId, {
        include: [
            { model: models_1.CharacterVampireAttribute, include: [{ model: models_1.DefinitionAttribute }] },
            { model: models_1.CharacterVampireSkill, include: [{ model: models_1.DefinitionSkill }] },
        ],
    });
    if (!character) {
        throw new ExplorationError(404, 'Personagem não encontrado.');
    }
    if ((character.nightMinutesSpent || 0) >= 600) {
        throw new ExplorationError(400, 'O Sol raiou em Nocturna (06:00)! É impossível explorar as ruas durante o dia. Retorne ao seu refúgio e avance para a próxima noite.');
    }
    const existingActive = await models_1.CharacterActiveMission.findOne({
        where: { characterId, status: 'IN_PROGRESS' },
    });
    if (existingActive) {
        throw new ExplorationError(400, 'O vampiro já está em uma operação em andamento.');
    }
    const location = await models_1.DefinitionLocation.findByPk(locationId);
    if (!location || location.level !== 3) {
        throw new ExplorationError(404, 'Bairro não encontrado.');
    }
    // World Director: checa bloqueio por Tag e penalidade territorial/pessoal
    const directorModifiers = await WorldDirectorService_1.WorldDirectorService.getCharacterOperationalModifiers(characterId, location.id);
    if (directorModifiers.blocksStreetOps) {
        const blockingTag = directorModifiers.activeTags.find((t) => t.blocksStreetOps);
        throw new ExplorationError(403, `Exploração bloqueada pela marca "${blockingTag?.label || 'Impedido'}". Aguarde recuperação antes de sair às ruas.`);
    }
    // Reaproveita ou cria registro técnico DefinitionMissionIdle para EXPLORE
    let exploreMission = await models_1.DefinitionMissionIdle.findOne({
        where: { locationId: location.id, category: 'EXPLORE' },
    });
    if (!exploreMission) {
        exploreMission = await models_1.DefinitionMissionIdle.create({
            title: `Exploração Urbana: ${location.name}`,
            description: `Ronda surpresa pelas ruas, contatos e prédios de ${location.name}.`,
            category: 'EXPLORE',
            durationMinutes: 2,
            baseDifficulty: 5,
            locationId: location.id,
            rewardsJson: JSON.stringify({}),
            penaltiesJson: JSON.stringify({}),
        });
    }
    const getAttrVal = (name) => {
        const key = (0, missionRequirementsService_1.normalizeTextKey)(name);
        const found = character.CharacterVampireAttributes?.find((a) => (0, missionRequirementsService_1.normalizeTextKey)(a.DefinitionAttribute?.name || '') === key);
        return found ? Number(found.value) : 1;
    };
    const getSkillVal = (name) => {
        const key = (0, missionRequirementsService_1.normalizeTextKey)(name);
        const found = character.CharacterVampireSkills?.find((s) => (0, missionRequirementsService_1.normalizeTextKey)(s.DefinitionSkill?.name || '') === key);
        return found ? Number(found.value) : 0;
    };
    // Clima coerente com o horário atual antes de avançar
    const weather = (0, weatherService_1.pickWeatherForTime)(character.nightMinutesSpent || 0);
    // Calcula trânsito e avança 120 min (2h) na noite
    const transit = await NightCycleService_1.NightCycleService.calculateTransit(character.currentLocationId || null, location.id, character.id);
    const missionInGameMinutes = 120;
    const nightAdvance = await NightCycleService_1.NightCycleService.advanceNightTime(character.id, transit.transitMinutesInGame, missionInGameMinutes, location.id);
    // Checa se o bairro era RUMOR antes
    const known = await models_1.CharacterKnownLocation.findOne({
        where: { characterId, locationId: location.id },
    });
    const wasRumor = !known || known.status !== 'DISCOVERED';
    // Busca equipamentos candidatos para drop raro (~20%)
    const candidateEquipments = await models_1.DefinitionEquipment.findAll({
        limit: 20,
    });
    const explorationImpact = {};
    const explorationSummaryLines = [];
    const addMoney = (amount) => {
        explorationImpact.money = (explorationImpact.money || 0) + amount;
    };
    const addExp = (amount) => {
        explorationImpact.exp = (explorationImpact.exp || 0) + amount;
    };
    // Monta os 3 checkpoints dinâmicos
    const informantCfg = pickRandom(INFORMANT_OPTIONS);
    const buildingLabel = pickRandom(BUILDING_LABELS);
    const buildingCfg = pickRandom(BUILDING_OPTIONS);
    const streetCfg = pickRandom(STREET_ENCOUNTER_OPTIONS);
    const stepConfigs = [
        {
            stepOrder: 1,
            actionName: informantCfg.name,
            attr: informantCfg.attr,
            skill: informantCfg.skill,
            entityType: 'informant',
            dialogueSnippet: pickRandom(INFORMANT_DIALOGUES),
        },
        {
            stepOrder: 2,
            actionName: `Vasculhar Interior do ${buildingLabel}`,
            attr: buildingCfg.attr,
            skill: buildingCfg.skill,
            entityType: 'building',
            buildingLabel,
        },
        {
            stepOrder: 3,
            actionName: streetCfg.name,
            attr: streetCfg.attr,
            skill: streetCfg.skill,
            entityType: streetCfg.entityType,
            dialogueSnippet: streetCfg.dialogueSnippet,
        },
    ];
    const steps = [];
    let simulatedMoney = character.money || 0;
    let simulatedHunger = character.hunger || 0;
    let passedSteps = 0;
    const effectiveDifficulty = Math.min(9, 6 + directorModifiers.totalDifficultyModifier);
    for (const cfg of stepConfigs) {
        const attrVal = getAttrVal(cfg.attr);
        const skillVal = getSkillVal(cfg.skill);
        const numDice = Math.max(2, attrVal + skillVal);
        const { rolls, successes } = rollD10Pool(numDice, effectiveDifficulty);
        const passed = successes > 0;
        let outcomeBadge = '';
        let narrative = '';
        if (passed) {
            passedSteps++;
            const rollChoice = Math.random();
            if (rollChoice < 0.2 && candidateEquipments.length > 0 && !explorationImpact.equipmentDropId) {
                const drop = pickRandom(candidateEquipments);
                explorationImpact.equipmentDropId = drop.id;
                outcomeBadge = 'ITEM ACHADO!';
                narrative = `Em meio às sombras de ${location.name}, você encontrou um item abandonado: ${drop.name}!`;
                explorationSummaryLines.push(`🗡️ Item encontrado na ronda: ${drop.name} (${drop.type}).`);
            }
            else if (rollChoice < 0.42 && simulatedHunger > 0) {
                explorationImpact.hunger = (explorationImpact.hunger || 0) - 1;
                simulatedHunger = Math.max(0, simulatedHunger - 1);
                outcomeBadge = '-1 FOME';
                narrative = `Você interceptou uma presa desprevenida sem quebrar a Máscara, acalmando a Besta.`;
                explorationSummaryLines.push(`🩸 Presa desprevenida saciou 1 ponto de Fome.`);
            }
            else if (rollChoice < 0.65) {
                addExp(4);
                outcomeBadge = 'NOVA PISTA';
                narrative = `Você descobriu movimentação e novas oportunidades de contrato operando neste setor.`;
                explorationSummaryLines.push(`✨ Nova pista descoberta em ${location.name}: +4 XP.`);
            }
            else if (rollChoice < 0.84) {
                addExp(5);
                addMoney(120);
                simulatedMoney += 120;
                outcomeBadge = 'ALIADO';
                narrative = `Um contato local reconheceu seu nome nas ruas e passou a colaborar com informações e recursos.`;
                explorationSummaryLines.push(`🤝 Aliado conquistado nas ruas: +5 XP e +R$ 120.`);
            }
            else {
                const cash = Math.floor(180 + Math.random() * 371); // 180..550
                addMoney(cash);
                simulatedMoney += cash;
                outcomeBadge = `+R$ ${cash}`;
                narrative = `Você localizou um pequeno espólio escondido longe dos olhos da polícia e facções rivais.`;
                explorationSummaryLines.push(`💵 Espólio encontrado na ronda: +R$ ${cash}.`);
            }
        }
        else {
            const failChoice = Math.random();
            if (failChoice < 0.3) {
                explorationImpact.healthDamageSuperficial =
                    (explorationImpact.healthDamageSuperficial || 0) + 1;
                outcomeBadge = 'EMBOSCADA (-1 VIT)';
                narrative = `Uma emboscada inesperada no beco forçou um confronto rápido antes que você pudesse recuar.`;
                explorationSummaryLines.push(`💔 Emboscada na ronda: sofreu 1 de dano superficial à Vitalidade.`);
            }
            else if (failChoice < 0.58) {
                explorationImpact.hunger = (explorationImpact.hunger || 0) + 1;
                simulatedHunger = Math.min(5, simulatedHunger + 1);
                outcomeBadge = 'BESTA (+1 FOME)';
                narrative = `A tensão da noite e o cheiro de sangue próximo agitaram sua Besta interior.`;
                explorationSummaryLines.push(`🩸 A Besta se agitou durante a ronda: +1 de Fome.`);
            }
            else if (failChoice < 0.82 || simulatedMoney < 100) {
                explorationImpact.willpowerDamageSuperficial =
                    (explorationImpact.willpowerDamageSuperficial || 0) + 1;
                outcomeBadge = 'ABALO (-1 VONT)';
                narrative = `Você quase expôs sua natureza diante de testemunhas e precisou conter seus impulsos à força.`;
                explorationSummaryLines.push(`🧠 Pressão psicológica na rua: -1 de Força de Vontade superficial.`);
            }
            else {
                const lost = Math.min(simulatedMoney, 150);
                addMoney(-lost);
                simulatedMoney -= lost;
                outcomeBadge = `-R$ ${lost}`;
                narrative = `Você precisou pagar um suborno rápido para despistar uma patrulha e sair sem deixar rastros.`;
                explorationSummaryLines.push(`💸 Fuga custosa / suborno na ronda: -R$ ${lost}.`);
            }
        }
        steps.push({
            stepOrder: cfg.stepOrder,
            actionName: cfg.actionName,
            pool: `${cfg.attr} + ${cfg.skill} (${numDice} dados)`,
            rolls,
            successes,
            passed,
            narrative,
            entityType: cfg.entityType,
            buildingLabel: cfg.buildingLabel,
            dialogueSnippet: cfg.dialogueSnippet,
            outcomeBadge,
        });
    }
    const report = {
        title: `Exploração Urbana: ${location.name}`,
        isExploration: true,
        weather,
        isSuccess: passedSteps >= 1,
        unlocksDistrict: wasRumor && passedSteps >= 2,
        districtHeatLevel: directorModifiers.districtHeatLevel,
        directorDifficultyModifier: directorModifiers.totalDifficultyModifier,
        transitMinutes: transit.transitMinutesInGame,
        missionInGameMinutes,
        departureLocation: transit.fromLocationName,
        targetLocation: transit.toLocationName,
        isSunHazardTriggered: nightAdvance.isSunHazardTriggered,
        explorationImpact,
        explorationSummaryLines,
        steps,
        finalChanges: [],
    };
    const startedAt = new Date();
    const expiresAt = new Date(startedAt.getTime() + 2 * 60 * 1000);
    const activeMission = await models_1.CharacterActiveMission.create({
        characterId,
        definitionMissionIdleId: exploreMission.id,
        startedAt,
        expiresAt,
        status: 'IN_PROGRESS',
        stepDurationMinutes: 1,
        reportJson: JSON.stringify(report),
    });
    return {
        success: true,
        message: `Exploração surpresa iniciada em ${location.name}!`,
        activeMission,
    };
}
