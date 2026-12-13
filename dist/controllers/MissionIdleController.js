"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.resolveMission = exports.startMission = exports.getActiveMission = exports.cancelMission = exports.listAvailableMissions = void 0;
const models_1 = require("../models");
const sequelize_1 = require("sequelize");
const CharacterService_1 = require("../services/CharacterService");
const NightCycleService_1 = require("../services/NightCycleService");
const weatherService_1 = require("../services/weatherService");
const missionRequirementsService_1 = require("../services/missionRequirementsService");
const WorldDirectorService_1 = require("../services/WorldDirectorService");
const authMiddleware_1 = require("../middlewares/authMiddleware");
function inferStepEntity(action, missionDef) {
    const raw = (0, missionRequirementsService_1.normalizeTextKey)(`${action?.name || ''} ${action?.description || ''} ${missionDef?.category || ''}`);
    if (/(clube|boate)/.test(raw))
        return { entityType: 'building', buildingLabel: 'CLUBE' };
    if (/(galpao|armazem|deposito)/.test(raw))
        return { entityType: 'building', buildingLabel: 'GALPÃO' };
    if (/(escritorio|sede|banco)/.test(raw))
        return { entityType: 'building', buildingLabel: 'ESCRITÓRIO' };
    if (/(infiltr|cofre|predio|mansao|bar)/.test(raw))
        return { entityType: 'building', buildingLabel: 'PRÉDIO' };
    if (/(chantag|coquetel|contato|informant|interrog|suborn|negoci|persuad|boato|conversa|reuniao)/.test(raw)) {
        return { entityType: 'informant', dialogueSnippet: 'Temos um assunto delicado para tratar...' };
    }
    if (/(hack|sistema|camera|terminal|dados|rede|computador|servidor)/.test(raw)) {
        return { entityType: 'terminal' };
    }
    if (/(guarda|vigia|seguranca|patrulha|policia|bouncer|escolta)/.test(raw)) {
        return { entityType: 'guard' };
    }
    return { entityType: 'victim' };
}
const listAvailableMissions = async (req, res) => {
    try {
        const { category, characterId, discoveredOnly } = req.query;
        const whereClause = {};
        if (category && category !== 'RECON' && category !== 'EXPLORE') {
            whereClause.category = category;
        }
        else {
            whereClause.category = { [sequelize_1.Op.notIn]: ['RECON', 'EXPLORE'] };
        }
        const missions = await models_1.DefinitionMissionIdle.findAll({
            where: whereClause,
            include: [
                {
                    model: models_1.DefinitionMissionIdleAction,
                    as: 'Actions',
                    attributes: ['id', 'stepOrder', 'name', 'difficulty', 'attributeReq', 'skillReq', 'description']
                }
            ]
        });
        if (!characterId) {
            const districts = await models_1.DefinitionLocation.findAll({ where: { level: 3 }, attributes: ['id', 'name'] });
            const locMap = new Map(districts.map((d) => [String(d.id), String(d.name)]));
            const plain = missions.map((m) => {
                const json = m.toJSON();
                json.locationName = json.locationId ? locMap.get(String(json.locationId)) || null : null;
                return json;
            });
            return res.status(200).json(plain);
        }
        const isFilteredByCategory = Boolean(category && category !== 'RECON' && category !== 'EXPLORE');
        const allMissionsForChain = isFilteredByCategory
            ? await models_1.DefinitionMissionIdle.findAll({
                where: { category: { [sequelize_1.Op.notIn]: ['RECON', 'EXPLORE'] } },
                attributes: ['id', 'title', 'locationId', 'category', 'baseDifficulty', 'allowedRequirements'],
            })
            : missions;
        const context = await (0, missionRequirementsService_1.loadProgressionContext)(String(characterId), allMissionsForChain);
        const modifiers = await WorldDirectorService_1.WorldDirectorService.getCharacterOperationalModifiers(String(characterId), null);
        const districtStates = await models_1.WorldDistrictState.findAll();
        const heatMap = new Map(districtStates.map((s) => [String(s.districtId), { heatLevel: s.heatLevel || 0, scarcity: s.scarcity || 0 }]));
        // Carregar último log de cada missão para calcular cooldown por personagem
        const recentLogs = await models_1.CharacterActivityLog.findAll({
            where: { characterId: String(characterId), activityType: 'IDLE_MISSION' },
            order: [['createdAt', 'DESC']],
            attributes: ['referenceId', 'createdAt'],
            limit: 200,
        });
        const lastMissionRunMap = new Map();
        for (const log of recentLogs) {
            if (log.referenceId && !lastMissionRunMap.has(String(log.referenceId))) {
                lastMissionRunMap.set(String(log.referenceId), new Date(log.createdAt));
            }
        }
        const nowMs = Date.now();
        let enriched = missions.map((m) => {
            const json = m.toJSON();
            json.locationName = json.locationId ? context.locationNames.get(String(json.locationId)) || null : null;
            json.progression = (0, missionRequirementsService_1.evaluateMissionProgression)(json, context);
            const dState = json.locationId ? heatMap.get(String(json.locationId)) : undefined;
            const heatLevel = dState?.heatLevel || 0;
            const districtHeatPenalty = (0, WorldDirectorService_1.computeHeatDifficultyPenalty)(heatLevel);
            const isCleanup = json.directorContext === 'CLEANUP';
            const bypassStreetBlock = isCleanup || Boolean(json.requireHavenInDistrict);
            let cooldownRemainingSeconds = 0;
            if ((json.cooldownMinutes || 0) > 0) {
                const lastRun = lastMissionRunMap.get(String(json.id));
                if (lastRun) {
                    const unlockAt = lastRun.getTime() + Number(json.cooldownMinutes) * 60_000;
                    if (unlockAt > nowMs) {
                        cooldownRemainingSeconds = Math.ceil((unlockAt - nowMs) / 1000);
                    }
                }
            }
            json.worldDirector = {
                districtHeatLevel: heatLevel,
                districtHeatPenalty,
                characterTagPenalty: modifiers.tagPenalty,
                totalDifficultyModifier: isCleanup ? 0 : Math.min(5, districtHeatPenalty + modifiers.tagPenalty),
                blocksStreetOps: bypassStreetBlock ? false : modifiers.blocksStreetOps,
                cooldownRemainingSeconds,
            };
            return json;
        });
        if (String(discoveredOnly) === 'true') {
            enriched = enriched.filter((m) => m.locationId && context.discoveredLocationIds.has(String(m.locationId)));
        }
        // Missões exclusivas do bairro do Refúgio só aparecem para o bairro onde o Refúgio está localizado
        enriched = enriched.filter((m) => {
            const reqHaven = Boolean(m.requireHavenInDistrict || m.allowedRequirements?.requireHavenInDistrict);
            if (reqHaven) {
                return Boolean(m.locationId &&
                    context.havenLocationId &&
                    String(m.locationId) === String(context.havenLocationId));
            }
            return true;
        });
        return res.status(200).json(enriched);
    }
    catch (error) {
        console.error('Error fetching idle missions:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
};
exports.listAvailableMissions = listAvailableMissions;
const cancelMission = async (req, res) => {
    try {
        const { activeMissionId } = req.body;
        if (!activeMissionId)
            return res.status(400).json({ error: 'Active mission ID required' });
        const activeMission = await models_1.CharacterActiveMission.findByPk(activeMissionId, {
            include: [{ model: models_1.CharacterVampire, as: 'CharacterVampire', attributes: ['id', 'userId', 'isNpc'] }]
        });
        if (!activeMission)
            return res.status(404).json({ error: 'Active mission not found' });
        const owner = activeMission.CharacterVampire;
        if (owner && !(0, authMiddleware_1.isAuthorizedForCharacter)(req, owner)) {
            return res.status(403).json({ error: 'Acesso negado: esta operação não pertence ao seu personagem.' });
        }
        if (activeMission.status !== 'IN_PROGRESS')
            return res.status(400).json({ error: 'Only in-progress missions can be cancelled' });
        activeMission.status = 'CANCELLED';
        await activeMission.save();
        return res.status(200).json({ success: true, message: 'Mission cancelled successfully' });
    }
    catch (error) {
        console.error('Error cancelling mission:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
};
exports.cancelMission = cancelMission;
const getActiveMission = async (req, res) => {
    try {
        const { characterId } = req.params;
        if (!characterId) {
            return res.status(400).json({ error: 'Character ID is required' });
        }
        const character = await models_1.CharacterVampire.findByPk(characterId);
        if (!character) {
            return res.status(404).json({ error: 'Character not found' });
        }
        if (!(0, authMiddleware_1.isAuthorizedForCharacter)(req, character)) {
            return res.status(403).json({ error: 'Acesso negado: este personagem não pertence ao seu usuário.' });
        }
        const activeMission = await models_1.CharacterActiveMission.findOne({
            where: {
                characterId,
                status: 'IN_PROGRESS'
            },
            include: [
                { model: models_1.DefinitionMissionIdle, as: 'DefinitionMissionIdle' }
            ]
        });
        if (!activeMission)
            return res.status(200).json(null);
        const isSunHazard = (character.nightMinutesSpent || 0) >= 600;
        // Filter report logs based on time (hide future steps)
        const now = new Date();
        const startedAt = new Date(activeMission.startedAt);
        const expiresAt = new Date(activeMission.expiresAt);
        // Parse the report JSON
        let fullReport = null;
        if (activeMission.reportJson) {
            try {
                fullReport = JSON.parse(activeMission.reportJson);
            }
            catch (e) {
                console.error('Failed to parse reportJson');
            }
        }
        const responseMission = activeMission.toJSON();
        responseMission.isPausedBySunHazard = isSunHazard;
        if (fullReport && fullReport.steps) {
            const totalSteps = fullReport.steps.length;
            const timelineSteps = [];
            let completedCount = 0;
            if (isSunHazard) {
                // SOB AMEAÇA SOLAR: CONGELA 100% DOS PASSOS NA HORA
                timelineSteps.push({
                    order: 1,
                    actionName: fullReport.steps[0].actionName,
                    pool: fullReport.steps[0].pool,
                    status: 'FROZEN_SUN',
                    narrative: '⛔ Operação paralisada pelos raios solares! O vampiro precisou cessar a ação para não ser incinerado pelo sol.'
                });
                for (let i = 1; i < totalSteps; i++) {
                    timelineSteps.push({
                        order: i + 1,
                        actionName: fullReport.steps[i].actionName,
                        pool: fullReport.steps[i].pool,
                        status: 'LOCKED',
                        narrative: '🔒 Bloqueada. O amanhecer impede o avanço de qualquer atividade em campo aberto.'
                    });
                }
                responseMission.currentReport = {
                    title: fullReport.title,
                    weather: fullReport.weather,
                    isExploration: Boolean(fullReport.isExploration),
                    steps: timelineSteps,
                    isSuccess: null,
                    finalChanges: []
                };
                responseMission.currentStage = 0;
                responseMission.totalStages = totalSteps;
                responseMission.readyToResolve = false;
            }
            else {
                // FLUXO NORMAL NOTURNO
                const isExpired = now >= expiresAt;
                const totalDurationMs = Math.max(1000, expiresAt.getTime() - startedAt.getTime());
                const activeStepsCount = Math.max(1, fullReport.steps.filter((s) => !s.skippedDueToFailure).length);
                const stepDurationMs = totalDurationMs / activeStepsCount;
                for (let i = 0; i < totalSteps; i++) {
                    const rawStep = fullReport.steps[i];
                    if (rawStep.skippedDueToFailure) {
                        if (isExpired) {
                            timelineSteps.push({
                                order: i + 1,
                                actionName: rawStep.actionName,
                                pool: rawStep.pool,
                                status: 'COMPLETED',
                                passed: false,
                                rolls: [],
                                successes: 0,
                                narrative: rawStep.narrative || 'Etapa cancelada após falha anterior.',
                                entityType: rawStep.entityType,
                                buildingLabel: rawStep.buildingLabel,
                            });
                        }
                        else {
                            timelineSteps.push({
                                order: i + 1,
                                actionName: rawStep.actionName,
                                pool: rawStep.pool,
                                status: 'LOCKED',
                                narrative: 'Aguardando conclusão da etapa anterior para iniciar.',
                            });
                        }
                        continue;
                    }
                    const stepEndTime = new Date(startedAt.getTime() + (i + 1) * stepDurationMs);
                    const stepStartTime = new Date(startedAt.getTime() + i * stepDurationMs);
                    const stepTriggersCombat = rawStep.triggerCombatOn === 'ALWAYS' ||
                        (rawStep.triggerCombatOn === 'ON_FAILURE' && !rawStep.passed);
                    if (now >= stepEndTime || isExpired) {
                        completedCount++;
                        timelineSteps.push({
                            order: i + 1,
                            actionName: rawStep.actionName,
                            pool: rawStep.pool,
                            status: 'COMPLETED',
                            passed: rawStep.passed,
                            difficulty: rawStep.difficulty ?? 6,
                            rolls: rawStep.rolls,
                            successes: rawStep.successes,
                            narrative: rawStep.narrative,
                            entityType: rawStep.entityType,
                            buildingLabel: rawStep.buildingLabel,
                            dialogueSnippet: rawStep.dialogueSnippet,
                            outcomeBadge: rawStep.outcomeBadge,
                            triggerCombatOn: rawStep.triggerCombatOn || 'NONE',
                            combatTriggered: stepTriggersCombat,
                            combatEnemiesJson: stepTriggersCombat ? rawStep.combatEnemiesJson || null : null,
                        });
                    }
                    else if (now >= stepStartTime) {
                        timelineSteps.push({
                            order: i + 1,
                            actionName: rawStep.actionName,
                            pool: rawStep.pool,
                            status: 'IN_PROGRESS',
                            difficulty: rawStep.difficulty ?? 6,
                            narrative: 'O vampiro está atuando nas sombras desta etapa... Avaliando instintos e perícias.',
                            entityType: rawStep.entityType,
                            buildingLabel: rawStep.buildingLabel,
                            dialogueSnippet: rawStep.dialogueSnippet,
                            triggerCombatOn: rawStep.triggerCombatOn || 'NONE',
                            combatTriggered: stepTriggersCombat,
                            combatEnemiesJson: stepTriggersCombat ? rawStep.combatEnemiesJson || null : null,
                        });
                    }
                    else {
                        timelineSteps.push({
                            order: i + 1,
                            actionName: rawStep.actionName,
                            pool: rawStep.pool,
                            status: 'LOCKED',
                            narrative: 'Aguardando conclusão da etapa anterior para iniciar.'
                        });
                    }
                }
                responseMission.currentReport = {
                    title: fullReport.title,
                    weather: fullReport.weather,
                    isExploration: Boolean(fullReport.isExploration),
                    steps: timelineSteps,
                    isSuccess: isExpired ? fullReport.isSuccess : null,
                    finalChanges: isExpired ? fullReport.finalChanges : []
                };
                responseMission.currentStage = isExpired ? totalSteps : completedCount;
                responseMission.totalStages = totalSteps;
                const combatStep = timelineSteps.find((s) => s.combatTriggered);
                responseMission.pendingCombat = Boolean(combatStep && !fullReport.combatResolved);
                responseMission.combatResolved = Boolean(fullReport.combatResolved);
                responseMission.combatOutcome = fullReport.combatOutcome || null;
                let parsedEnemies = combatStep?.combatEnemiesJson || null;
                if (typeof parsedEnemies === 'string') {
                    try {
                        parsedEnemies = JSON.parse(parsedEnemies);
                    }
                    catch {
                        parsedEnemies = null;
                    }
                }
                responseMission.combatEnemies = Array.isArray(parsedEnemies) ? parsedEnemies : null;
                if (isExpired) {
                    responseMission.readyToResolve = !responseMission.pendingCombat;
                }
            }
        }
        return res.status(200).json(responseMission);
    }
    catch (error) {
        console.error('Error fetching active mission:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
};
exports.getActiveMission = getActiveMission;
const startMission = async (req, res) => {
    try {
        const { characterId, definitionMissionIdleId, forcedActionId } = req.body;
        if (!characterId || !definitionMissionIdleId) {
            return res.status(400).json({ error: 'Missing required parameters' });
        }
        const existingActive = await models_1.CharacterActiveMission.findOne({
            where: {
                characterId,
                status: 'IN_PROGRESS'
            }
        });
        if (existingActive) {
            return res.status(400).json({ error: 'Character already has an active mission' });
        }
        const character = await models_1.CharacterVampire.findByPk(characterId, {
            include: [
                { model: models_1.CharacterVampireAttribute, include: [{ model: models_1.DefinitionAttribute }] },
                { model: models_1.CharacterVampireSkill, include: [{ model: models_1.DefinitionSkill }] }
            ]
        });
        if (!character)
            return res.status(404).json({ error: 'Character not found' });
        // Bloqueia novas operações se o sol já raiou
        if ((character.nightMinutesSpent || 0) >= 600) {
            return res.status(400).json({
                error: 'O Sol raiou em Nocturna (06:00)! É impossível realizar operações durante o dia. Retorne ao seu refúgio e avance para a próxima noite.'
            });
        }
        // Bloqueia operações se a Vitalidade estiver esgotada
        const totalHealthDmg = (character.healthDamageSuperficial || 0) + (character.healthDamageAggravated || 0);
        if (totalHealthDmg >= (character.healthMax || 4)) {
            return res.status(403).json({
                error: 'Você está gravemente ferido (Vitalidade esgotada) e não pode operar pela cidade. Retorne ao Refúgio para se curar ou procure um médico.'
            });
        }
        const getAttrVal = (name) => {
            const found = character.CharacterVampireAttributes?.find((a) => a.DefinitionAttribute?.name === name);
            return found ? found.value : 1;
        };
        const getSkillVal = (name) => {
            const found = character.CharacterVampireSkills?.find((a) => a.DefinitionSkill?.name === name);
            return found ? found.value : 0;
        };
        const missionDef = await models_1.DefinitionMissionIdle.findByPk(definitionMissionIdleId, {
            include: [
                {
                    model: models_1.DefinitionMissionIdleAction,
                    as: 'Actions',
                    include: [
                        {
                            model: models_1.DefinitionMissionActionRule,
                            as: 'Rules',
                            where: { isActive: true },
                            required: false,
                        },
                    ],
                },
            ],
        });
        if (!missionDef) {
            return res.status(404).json({ error: 'Mission not found' });
        }
        // Validação autoritativa de Grau e Pré-Requisitos
        if (missionDef.category !== 'RECON' && missionDef.category !== 'EXPLORE') {
            const allMissionsForChain = await models_1.DefinitionMissionIdle.findAll({
                where: { category: { [sequelize_1.Op.notIn]: ['RECON', 'EXPLORE'] } },
                attributes: ['id', 'title', 'locationId', 'category', 'baseDifficulty', 'allowedRequirements'],
            });
            const progCtx = await (0, missionRequirementsService_1.loadProgressionContext)(characterId, allMissionsForChain);
            const progression = (0, missionRequirementsService_1.evaluateMissionProgression)(missionDef.toJSON(), progCtx);
            if (!progression.isUnlocked) {
                return res.status(403).json({
                    error: 'Pré-requisitos da operação não atendidos.',
                    progression,
                });
            }
        }
        if (missionDef.maxCompletions !== null && missionDef.maxCompletions > 0) {
            const completions = await CharacterService_1.CharacterService.getCompletionCount(characterId, 'IDLE_MISSION', definitionMissionIdleId);
            if (completions >= missionDef.maxCompletions) {
                return res.status(403).json({ error: 'Maximum completions reached for this mission' });
            }
        }
        // World Director: verificar bloqueio por Tag, cooldown por personagem e penalidade de dificuldade
        const isCleanupMission = missionDef.directorContext === 'CLEANUP';
        const isHavenSurvival = Boolean(missionDef.requireHavenInDistrict);
        const modifiers = await WorldDirectorService_1.WorldDirectorService.getCharacterOperationalModifiers(characterId, missionDef.locationId || null);
        if (!isCleanupMission && !isHavenSurvival && modifiers.blocksStreetOps) {
            const blockingTag = modifiers.activeTags.find((t) => t.blocksStreetOps);
            return res.status(403).json({
                error: `Operação bloqueada pela condição "${blockingTag?.label || 'Impedido'}". Aguarde a recuperação ou conclua uma missão de limpeza.`,
            });
        }
        if ((missionDef.cooldownMinutes || 0) > 0) {
            const lastRun = await models_1.CharacterActivityLog.findOne({
                where: {
                    characterId,
                    activityType: 'IDLE_MISSION',
                    referenceId: definitionMissionIdleId,
                },
                order: [['createdAt', 'DESC']],
            });
            if (lastRun) {
                const unlockAt = new Date(lastRun.createdAt).getTime() + Number(missionDef.cooldownMinutes) * 60_000;
                if (unlockAt > Date.now()) {
                    const minsLeft = Math.ceil((unlockAt - Date.now()) / 60_000);
                    return res.status(429).json({
                        error: `Operação em recarga (cooldown). Aguarde mais ${minsLeft} minuto(s) antes de repetir esta missão.`,
                    });
                }
            }
        }
        let actions = missionDef.Actions || [];
        actions.sort((a, b) => a.stepOrder - b.stepOrder);
        // If forcedActionId is provided (e.g. Hunting Predation choice), use ONLY that action.
        if (forcedActionId) {
            const specificAction = actions.find((a) => a.id === forcedActionId);
            if (specificAction) {
                actions = [specificAction];
            }
        }
        const totalActions = actions.length || 1;
        let stepDurationMinutes = missionDef.durationMinutes / totalActions;
        if (stepDurationMinutes <= 0)
            stepDurationMinutes = 1;
        // Calcula trânsito e tempo de jogo da missão
        const transit = await NightCycleService_1.NightCycleService.calculateTransit(character.currentLocationId || null, missionDef.locationId || null);
        const missionInGameMinutes = NightCycleService_1.NightCycleService.getMissionInGameMinutes(missionDef.baseDifficulty || 5, missionDef.durationMinutes);
        // Avança o relógio da noite do personagem
        const nightAdvance = await NightCycleService_1.NightCycleService.advanceNightTime(character.id, transit.transitMinutesInGame, missionInGameMinutes, missionDef.locationId || undefined);
        const weather = (0, weatherService_1.pickWeatherForTime)(character.nightMinutesSpent || 0);
        const activeDifficultyPenalty = isCleanupMission ? 0 : modifiers.totalDifficultyModifier;
        const report = {
            title: missionDef.title,
            weather,
            isSuccess: true,
            isMessyCritical: false,
            isBestialFailure: false,
            districtHeatLevel: modifiers.districtHeatLevel,
            directorDifficultyModifier: activeDifficultyPenalty,
            transitMinutes: transit.transitMinutesInGame,
            missionInGameMinutes,
            departureLocation: transit.fromLocationName,
            targetLocation: transit.toLocationName,
            isSunHazardTriggered: nightAdvance.isSunHazardTriggered,
            steps: [],
            finalChanges: [],
            actionEffects: {
                hasActionRules: false,
                hungerDelta: 0,
                setHungerTo: null,
                stainsDelta: 0,
                triggerRemorseCheck: false,
                applyTags: [],
                triggerSoftDeath: false,
                suppressSoftDeath: false,
            },
        };
        let missionFailed = false;
        let failedAtStep = 0;
        const hungerDiceCount = Math.max(0, Math.min(5, character.hunger || 0));
        for (let i = 0; i < actions.length; i++) {
            const action = actions[i];
            const rules = (action.Rules || []).filter((r) => r.isActive !== false);
            if (rules.length > 0) {
                report.actionEffects.hasActionRules = true;
            }
            // Dice pool calculation
            const attrVal = action.attributeReq ? getAttrVal(action.attributeReq) : 1;
            const skillVal = action.skillReq ? getSkillVal(action.skillReq) : 0;
            const isUntrained = Boolean(action.skillReq) && skillVal === 0;
            const untrainedRule = isUntrained
                ? rules.find((r) => r.conditionType === 'IF_UNTRAINED')
                : null;
            const baseStepDifficulty = untrainedRule?.difficultyOverride ?? action.difficulty ?? 6;
            const minSuccesses = Math.max(1, untrainedRule?.minSuccessesOverride ?? 1);
            const numDice = attrVal + skillVal;
            const difficulty = Math.min(10, baseStepDifficulty + activeDifficultyPenalty);
            let successes = 0;
            let tensCount = 0;
            let hungerTenRolled = false;
            let hungerOneRolled = false;
            let anyOneRolled = false;
            const diceRolls = [];
            const effectiveHungerDice = Math.min(hungerDiceCount, numDice);
            for (let d = 0; d < numDice; d++) {
                const roll = Math.floor(Math.random() * 10) + 1;
                const isHungerDie = d < effectiveHungerDice;
                diceRolls.push(roll);
                if (roll >= difficulty)
                    successes++;
                if (roll === 10) {
                    successes++; // V5 simple critical bonus
                    tensCount++;
                    if (isHungerDie)
                        hungerTenRolled = true;
                }
                if (roll === 1) {
                    anyOneRolled = true;
                    if (isHungerDie)
                        hungerOneRolled = true;
                }
            }
            const stepPassed = successes >= minSuccesses;
            const stepMessyCritical = stepPassed && tensCount >= 2 && hungerTenRolled;
            const critFailRule = rules.find((r) => r.conditionType === 'ON_CRITICAL_FAILURE');
            const allowNoHungerCrit = Boolean(critFailRule?.allowCriticalWithoutHunger);
            const stepBestialFailure = !stepPassed && (hungerOneRolled || (allowNoHungerCrit && anyOneRolled));
            if (stepMessyCritical) {
                report.isMessyCritical = true;
            }
            if (stepBestialFailure) {
                report.isBestialFailure = true;
            }
            // Avalia regras vinculadas ao passo
            let matchedOutcomeRules = [];
            if (stepPassed) {
                const messyRules = stepMessyCritical
                    ? rules.filter((r) => r.conditionType === 'ON_MESSY_CRITICAL')
                    : [];
                matchedOutcomeRules =
                    messyRules.length > 0
                        ? messyRules
                        : rules.filter((r) => r.conditionType === 'ON_SUCCESS');
            }
            else {
                const critRules = stepBestialFailure
                    ? rules.filter((r) => r.conditionType === 'ON_CRITICAL_FAILURE')
                    : [];
                matchedOutcomeRules =
                    critRules.length > 0
                        ? critRules
                        : rules.filter((r) => r.conditionType === 'ON_FAILURE');
            }
            for (const rule of matchedOutcomeRules) {
                if (rule.setHungerTo !== null && rule.setHungerTo !== undefined) {
                    report.actionEffects.setHungerTo = Number(rule.setHungerTo);
                }
                if (rule.hungerDelta) {
                    report.actionEffects.hungerDelta += Number(rule.hungerDelta);
                }
                if (rule.hungerDeltaPerSuccess) {
                    report.actionEffects.hungerDelta += Number(rule.hungerDeltaPerSuccess) * successes;
                }
                if (rule.stainsDelta) {
                    report.actionEffects.stainsDelta += Number(rule.stainsDelta);
                }
                if (rule.triggerRemorseCheck) {
                    report.actionEffects.triggerRemorseCheck = true;
                }
                if (rule.applyTag && !report.actionEffects.applyTags.includes(rule.applyTag)) {
                    report.actionEffects.applyTags.push(rule.applyTag);
                }
                if (rule.triggerSoftDeath) {
                    report.actionEffects.triggerSoftDeath = true;
                }
                else if (!stepPassed) {
                    report.actionEffects.suppressSoftDeath = true;
                }
            }
            const inferred = inferStepEntity(action, missionDef);
            const stepLog = {
                stepOrder: i + 1,
                actionName: action.name,
                pool: `${action.attributeReq} + ${action.skillReq} (${numDice} dados)`,
                difficulty,
                minSuccesses,
                rolls: diceRolls,
                successes,
                passed: stepPassed,
                isMessyCritical: stepMessyCritical,
                isCriticalFailure: stepBestialFailure,
                narrative: stepPassed ? action.successText : action.failureText,
                entityType: inferred.entityType,
                buildingLabel: inferred.buildingLabel,
                dialogueSnippet: inferred.dialogueSnippet,
                triggerCombatOn: action.triggerCombatOn || 'NONE',
                combatEnemiesJson: (() => {
                    if (!action.combatEnemiesJson)
                        return null;
                    if (typeof action.combatEnemiesJson === 'string') {
                        try {
                            return JSON.parse(action.combatEnemiesJson);
                        }
                        catch {
                            return null;
                        }
                    }
                    return action.combatEnemiesJson;
                })(),
            };
            report.steps.push(stepLog);
            if (!stepPassed) {
                missionFailed = true;
                failedAtStep = i + 1;
                report.isSuccess = false;
                // Preenche as etapas restantes como planejadas (marcadas como abortadas após a falha)
                for (let j = i + 1; j < actions.length; j++) {
                    const remAction = actions[j];
                    const remInferred = inferStepEntity(remAction, missionDef);
                    report.steps.push({
                        stepOrder: j + 1,
                        actionName: remAction.name,
                        pool: `${remAction.attributeReq} + ${remAction.skillReq} (${numDice} dados)`,
                        difficulty,
                        minSuccesses,
                        rolls: [],
                        successes: 0,
                        passed: false,
                        skippedDueToFailure: true,
                        narrative: 'Etapa não executada — a operação foi interrompida na etapa anterior.',
                        entityType: remInferred.entityType,
                        buildingLabel: remInferred.buildingLabel,
                        dialogueSnippet: remInferred.dialogueSnippet,
                        triggerCombatOn: 'NONE',
                        combatEnemiesJson: null,
                    });
                }
                break; // Stop simulating if failed
            }
        }
        // Set expiration based on failure or success (em milissegundos para suportar passos de 30s)
        const startedAt = new Date();
        const expiresAt = missionFailed
            ? new Date(startedAt.getTime() + failedAtStep * stepDurationMinutes * 60_000)
            : new Date(startedAt.getTime() + missionDef.durationMinutes * 60_000);
        const newActiveMission = await models_1.CharacterActiveMission.create({
            characterId,
            definitionMissionIdleId,
            startedAt,
            expiresAt,
            status: 'IN_PROGRESS',
            stepDurationMinutes,
            reportJson: JSON.stringify(report)
        });
        return res.status(201).json(newActiveMission);
    }
    catch (error) {
        console.error('Error starting mission:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
};
exports.startMission = startMission;
const resolveMission = async (req, res) => {
    try {
        const { activeMissionId } = req.body;
        if (!activeMissionId)
            return res.status(400).json({ error: 'Active mission ID required' });
        const activeMission = await models_1.CharacterActiveMission.findByPk(activeMissionId, {
            include: [
                { model: models_1.DefinitionMissionIdle, as: 'DefinitionMissionIdle' },
                { model: models_1.CharacterVampire, as: 'CharacterVampire' }
            ]
        });
        if (!activeMission)
            return res.status(404).json({ error: 'Active mission not found' });
        if (activeMission.status !== 'IN_PROGRESS')
            return res.status(400).json({ error: 'Mission is already resolved' });
        const character = activeMission.CharacterVampire;
        if (character && !(0, authMiddleware_1.isAuthorizedForCharacter)(req, character)) {
            return res.status(403).json({ error: 'Acesso negado: esta operação não pertence ao seu personagem.' });
        }
        if (character && (character.nightMinutesSpent || 0) >= 600) {
            return res.status(400).json({
                error: 'O Sol raiou em Nocturna (06:00)! Você está sob perigo imediato de queimação solar. É impossível finalizar operações na rua durante o dia — busque um abrigo imediatamente!'
            });
        }
        if (new Date() < new Date(activeMission.expiresAt))
            return res.status(400).json({ error: 'Mission time has not expired yet' });
        const missionDef = activeMission.DefinitionMissionIdle;
        const report = activeMission.reportJson ? JSON.parse(activeMission.reportJson) : { isSuccess: true, finalChanges: [] };
        if (!report.finalChanges)
            report.finalChanges = [];
        // Trava atômica de idempotência: apenas 1 requisição consegue transicionar IN_PROGRESS -> COMPLETED/FAILED
        const targetStatus = report.isSuccess ? 'COMPLETED' : 'FAILED';
        const [lockedRows] = await models_1.CharacterActiveMission.update({ status: targetStatus }, { where: { id: activeMission.id, status: 'IN_PROGRESS' } });
        if (lockedRows === 0) {
            return res.status(409).json({ error: 'Missão já foi resolvida ou está sendo processada.' });
        }
        activeMission.status = targetStatus;
        // Fluxo especial de Exploração Surpresa do Bairro
        if (report.isExploration === true) {
            const explorationImpact = report.explorationImpact || {};
            await CharacterService_1.CharacterService.applyImpact(character.id, explorationImpact);
            await character.reload();
            if (Array.isArray(report.explorationSummaryLines)) {
                for (const line of report.explorationSummaryLines) {
                    report.finalChanges.push(line);
                }
            }
            if (report.unlocksDistrict && missionDef?.locationId) {
                let known = await models_1.CharacterKnownLocation.findOne({
                    where: { characterId: character.id, locationId: missionDef.locationId }
                });
                if (known) {
                    known.status = 'DISCOVERED';
                    await known.save();
                }
                else {
                    await models_1.CharacterKnownLocation.create({
                        characterId: character.id,
                        locationId: missionDef.locationId,
                        status: 'DISCOVERED'
                    });
                }
                report.finalChanges.push(`🗺️ Território de ${report.targetLocation} mapeado e adicionado ao seu Quadro Tático!`);
            }
            activeMission.status = report.isSuccess ? 'COMPLETED' : 'FAILED';
            if (!report.isSuccess) {
                const directorRes = await WorldDirectorService_1.WorldDirectorService.processEvent({
                    triggerEvent: 'EXPLORATION_FAILED',
                    idempotencyKey: `IDLE_MISSION:${activeMission.id}`,
                    characterId: character.id,
                    characterName: character.name,
                    districtId: missionDef?.locationId || null,
                    districtName: report.targetLocation || null,
                    missionId: missionDef?.id || null,
                    missionTitle: missionDef?.title || null,
                });
                if (directorRes.heatDeltaApplied > 0) {
                    report.finalChanges.push(`🚨 A confusão nas ruas elevou o alerta policial em ${report.targetLocation || 'setor'} (+${directorRes.heatDeltaApplied} Heat).`);
                }
            }
            await CharacterService_1.CharacterService.logActivity(character.id, 'IDLE_MISSION', missionDef.id, {
                success: Boolean(report.isSuccess),
                title: missionDef.title,
                category: missionDef.category,
                explorationImpact,
                report
            });
            const havenExp = await models_1.CharacterHaven.findOne({ where: { characterId: character.id } });
            const targetHavenLocExp = havenExp?.locationId || character.homeLocationId || null;
            if (targetHavenLocExp) {
                character.currentLocationId = targetHavenLocExp;
            }
            character.isRestingInHaven = true;
            await character.save();
            report.finalChanges.push('🏠 Você retornou automaticamente ao seu Refúgio ao concluir a operação.');
            activeMission.reportJson = JSON.stringify(report);
            await activeMission.save();
            return res.status(200).json({
                success: true,
                report,
                character
            });
        }
        const parseJson = (val) => {
            if (!val)
                return {};
            if (typeof val === 'object')
                return val;
            try {
                return JSON.parse(val);
            }
            catch (e) {
                return {};
            }
        };
        const rewards = parseJson(missionDef.rewardsJson);
        const penalties = parseJson(missionDef.penaltiesJson);
        const actionEffects = report.actionEffects || null;
        if (report.isSuccess) {
            const prevHunger = Number(character.hunger || 0);
            const impact = {};
            if (rewards.hunger)
                impact.hunger = Number(rewards.hunger);
            if (rewards.exp)
                impact.exp = Number(rewards.exp);
            if (rewards.healthDamageSuperficial)
                impact.healthDamageSuperficial = Number(rewards.healthDamageSuperficial);
            if (rewards.willpowerDamageSuperficial)
                impact.willpowerDamageSuperficial = Number(rewards.willpowerDamageSuperficial);
            if (rewards.humanity)
                impact.humanity = Number(rewards.humanity);
            if (rewards.money)
                impact.money = Number(rewards.money);
            if (rewards.equipmentDropId)
                impact.equipmentDropId = rewards.equipmentDropId;
            if (Array.isArray(rewards.equipmentDropIds))
                impact.equipmentDropIds = rewards.equipmentDropIds;
            if (rewards.attributeBonus?.name && rewards.attributeBonus?.value)
                impact.attributeBonus = rewards.attributeBonus;
            if (rewards.skillBonus?.name && rewards.skillBonus?.value)
                impact.skillBonus = rewards.skillBonus;
            if (actionEffects) {
                if (actionEffects.setHungerTo !== null && actionEffects.setHungerTo !== undefined) {
                    impact.hunger = Number(actionEffects.setHungerTo) - prevHunger;
                }
                else if (actionEffects.hungerDelta) {
                    impact.hunger = (impact.hunger || 0) + Number(actionEffects.hungerDelta);
                }
                if (actionEffects.stainsDelta) {
                    impact.stains = (impact.stains || 0) + Number(actionEffects.stainsDelta);
                }
            }
            await CharacterService_1.CharacterService.applyImpact(character.id, impact);
            await character.reload();
            if (rewards.exp)
                report.finalChanges.push(`✨ Ganhou +${rewards.exp} XP.`);
            if (actionEffects?.setHungerTo !== null && actionEffects?.setHungerTo !== undefined) {
                report.finalChanges.push(`🩸 A Besta drenou a vítima até o fim! Fome zerada (${character.hunger}/5).`);
            }
            else if (impact.hunger && impact.hunger < 0) {
                const satiated = Math.max(0, prevHunger - Number(character.hunger || 0));
                if (satiated > 0) {
                    report.finalChanges.push(`🩸 Fome saciada em ${satiated} ponto(s) (Atual: ${character.hunger}/5).`);
                }
                else {
                    report.finalChanges.push(`🩸 Você já estava saciado (Fome: 0/5).`);
                }
            }
            else if (rewards.hunger) {
                report.finalChanges.push(`🩸 Fome saciada em ${Math.abs(rewards.hunger)} ponto(s) (Atual: ${character.hunger}/5).`);
            }
            if (actionEffects?.stainsDelta > 0) {
                report.finalChanges.push(`🥀 Recebeu +${actionEffects.stainsDelta} Mancha(s) na Humanidade pelo assassinato.`);
            }
            if (actionEffects?.triggerRemorseCheck) {
                const emptyBoxes = Math.max(1, 10 - (character.humanity ?? 7) - (character.stains ?? 0));
                let remorseSuccesses = 0;
                for (let r = 0; r < emptyBoxes; r++) {
                    const roll = Math.floor(Math.random() * 10) + 1;
                    if (roll >= 6)
                        remorseSuccesses++;
                }
                character.stains = 0;
                if (remorseSuccesses > 0) {
                    await character.save();
                    report.finalChanges.push(`🕊️ Teste de Remorso (${emptyBoxes}d10 → ${remorseSuccesses} sucesso(s)): Você sentiu o peso da morte e manteve sua Humanidade (${character.humanity}/10).`);
                }
                else {
                    character.humanity = Math.max(0, (character.humanity ?? 7) - 1);
                    await character.save();
                    report.finalChanges.push(`🥀 Teste de Remorso falhou (${emptyBoxes}d10 → 0 sucessos): A Besta endureceu seu coração (-1 Humanidade, atual: ${character.humanity}/10).`);
                }
            }
            if (rewards.money)
                report.finalChanges.push(`💵 Obteve R$ ${rewards.money} em recursos e espólio financeiro.`);
            if (rewards.equipmentDropId) {
                const dropItem = await models_1.DefinitionEquipment.findByPk(rewards.equipmentDropId);
                if (dropItem) {
                    report.finalChanges.push(`🗡️ Item de Arsenal obtido: ${dropItem.name} (${dropItem.type})!`);
                }
            }
            if (rewards.willpowerDamageSuperficial)
                report.finalChanges.push(`🧠 Força de Vontade recuperada.`);
            if (rewards.humanity)
                report.finalChanges.push(`🕊️ Humanidade alterada (Atual: ${character.humanity}/10).`);
            if (rewards.attributeBonus?.name)
                report.finalChanges.push(`💪 +${rewards.attributeBonus.value} em ${rewards.attributeBonus.name}!`);
            if (rewards.skillBonus?.name)
                report.finalChanges.push(`🎯 +${rewards.skillBonus.value} em ${rewards.skillBonus.name}!`);
            // Se for missão de RECONHECIMENTO e teve sucesso, promove o distrito para DISCOVERED
            if (missionDef.category === 'RECON' && missionDef.locationId) {
                let known = await models_1.CharacterKnownLocation.findOne({
                    where: { characterId: character.id, locationId: missionDef.locationId }
                });
                if (known) {
                    known.status = 'DISCOVERED';
                    await known.save();
                }
                else {
                    await models_1.CharacterKnownLocation.create({
                        characterId: character.id,
                        locationId: missionDef.locationId,
                        status: 'DISCOVERED'
                    });
                }
                report.finalChanges.push(`🗺️ O distrito foi totalmente mapeado! Dados estratégicos e incursões desbloqueadas.`);
            }
            activeMission.status = 'COMPLETED';
            if (missionDef.directorContext === 'CLEANUP') {
                const clearedCount = await WorldDirectorService_1.WorldDirectorService.clearCharacterTags(character.id);
                if (clearedCount > 0) {
                    report.finalChanges.push(`🧹 Contramedida concluída: ${clearedCount} marca(s) de procurado/bloqueio foram limpas da sua ficha.`);
                }
            }
            if (report.isMessyCritical && missionDef.category !== 'RECON') {
                const messyRes = await WorldDirectorService_1.WorldDirectorService.processEvent({
                    triggerEvent: 'MESSY_CRITICAL',
                    idempotencyKey: `IDLE_MISSION:${activeMission.id}`,
                    characterId: character.id,
                    characterName: character.name,
                    districtId: missionDef.locationId || null,
                    districtName: report.targetLocation || null,
                    missionId: missionDef.id,
                    missionTitle: missionDef.title,
                });
                if (messyRes.tagsApplied.length > 0 || messyRes.newsCreated > 0 || messyRes.newsGrouped > 0) {
                    report.finalChanges.push(`🩸 Crítico Despudorado! Sua brutalidade deixou rastros comentados na SchreckNET.`);
                }
                const shouldApplySoftDeath = actionEffects?.hasActionRules
                    ? Boolean(actionEffects.triggerSoftDeath)
                    : (missionDef.category === 'HUNT' || missionDef.directorContext === 'HUNT');
                if (shouldApplySoftDeath) {
                    const huntDeath = await WorldDirectorService_1.WorldDirectorService.applySoftDeath({
                        districtId: missionDef.locationId || null,
                        killerCharacterId: character.id,
                        killerCharacterName: character.name,
                        deathCause: 'Ataque brutal durante caçada (Crítico Bestial)',
                        idempotencyKey: `HUNT_DEATH:${activeMission.id}`,
                    });
                    if (huntDeath.applied && huntDeath.npcName) {
                        report.finalChanges.push(`💀 Vítima fatal na caçada: ${huntDeath.npcName} morreu no bairro.`);
                    }
                    if (huntDeath.butterflyNotes.length > 0) {
                        report.finalChanges.push(...huntDeath.butterflyNotes);
                    }
                }
            }
            else {
                await WorldDirectorService_1.WorldDirectorService.processEvent({
                    triggerEvent: 'MISSION_SUCCESS',
                    idempotencyKey: `IDLE_MISSION:${activeMission.id}`,
                    characterId: character.id,
                    characterName: character.name,
                    districtId: missionDef.locationId || null,
                    districtName: report.targetLocation || null,
                    missionId: missionDef.id,
                    missionTitle: missionDef.title,
                });
            }
            await CharacterService_1.CharacterService.logActivity(character.id, 'IDLE_MISSION', missionDef.id, {
                success: true,
                title: missionDef.title,
                category: missionDef.category,
                rewards,
                report
            });
        }
        else {
            const impact = {};
            if (penalties.hunger)
                impact.hunger = Number(penalties.hunger);
            if (penalties.healthDamageSuperficial)
                impact.healthDamageSuperficial = Number(penalties.healthDamageSuperficial);
            if (penalties.healthDamageAggravated)
                impact.healthDamageAggravated = Number(penalties.healthDamageAggravated);
            if (penalties.willpowerDamageSuperficial)
                impact.willpowerDamageSuperficial = Number(penalties.willpowerDamageSuperficial);
            if (penalties.willpowerDamageAggravated)
                impact.willpowerDamageAggravated = Number(penalties.willpowerDamageAggravated);
            if (penalties.humanity)
                impact.humanity = Number(penalties.humanity);
            if (penalties.stains)
                impact.stains = Number(penalties.stains);
            if (penalties.money)
                impact.money = -Math.abs(Number(penalties.money));
            if (penalties.lostEquipmentId)
                impact.lostEquipmentId = penalties.lostEquipmentId;
            if (actionEffects) {
                if (actionEffects.hungerDelta) {
                    impact.hunger = (impact.hunger || 0) + Number(actionEffects.hungerDelta);
                }
                if (actionEffects.stainsDelta) {
                    impact.stains = (impact.stains || 0) + Number(actionEffects.stainsDelta);
                }
            }
            await CharacterService_1.CharacterService.applyImpact(character.id, impact);
            await character.reload();
            if (impact.hunger && impact.hunger > 0) {
                report.finalChanges.push(`🩸 A agitação da Besta aumentou a Fome em +${impact.hunger} (Atual: ${character.hunger}/5).`);
            }
            if (!report.isBestialFailure && actionEffects?.hasActionRules && !impact.hunger) {
                report.finalChanges.push(`💨 A vítima escapou na escuridão antes que você pudesse se alimentar.`);
            }
            if (penalties.money)
                report.finalChanges.push(`💸 Teve R$ ${penalties.money} confiscados ou perdidos no recuo.`);
            if (penalties.lostEquipmentId) {
                const lostItem = await models_1.DefinitionEquipment.findByPk(penalties.lostEquipmentId);
                if (lostItem) {
                    report.finalChanges.push(`⚠️ Perdeu o item do inventário: ${lostItem.name} (${lostItem.type})!`);
                }
            }
            if (penalties.healthDamageSuperficial)
                report.finalChanges.push(`💔 Sofreu ${penalties.healthDamageSuperficial} de dano superficial à Vitalidade.`);
            if (penalties.healthDamageAggravated)
                report.finalChanges.push(`☠️ Sofreu ${penalties.healthDamageAggravated} de DANO AGRAVADO à Vitalidade!`);
            if (penalties.willpowerDamageSuperficial)
                report.finalChanges.push(`🧠 Sofreu ${penalties.willpowerDamageSuperficial} de dano superficial à Força de Vontade.`);
            if (penalties.willpowerDamageAggravated)
                report.finalChanges.push(`💥 Sofreu ${penalties.willpowerDamageAggravated} de dano agravado à Força de Vontade.`);
            if (penalties.stains)
                report.finalChanges.push(`🥀 Recebeu +${penalties.stains} Mancha(s) na Humanidade.`);
            if (missionDef.category === 'RECON') {
                report.finalChanges.push(`⚠️ A infiltração nas sombras falhou. O distrito permanece oculto na névoa.`);
            }
            activeMission.status = 'FAILED';
            if (missionDef.category !== 'RECON') {
                if (!missionDef.requireHavenInDistrict) {
                    const recklessnessNote = await WorldDirectorService_1.WorldDirectorService.applyWantedRecklessnessPenalty(character.id, missionDef.locationId || null);
                    if (recklessnessNote) {
                        report.finalChanges.push(recklessnessNote);
                        await character.reload();
                    }
                }
                const triggerEvent = report.isBestialFailure ? 'BESTIAL_FAILURE' : 'MISSION_FAILED';
                const directorRes = await WorldDirectorService_1.WorldDirectorService.processEvent({
                    triggerEvent,
                    idempotencyKey: `IDLE_MISSION:${activeMission.id}`,
                    characterId: character.id,
                    characterName: character.name,
                    districtId: missionDef.locationId || null,
                    districtName: report.targetLocation || null,
                    missionId: missionDef.id,
                    missionTitle: missionDef.title,
                });
                if (directorRes.tagsApplied.length > 0) {
                    report.finalChanges.push(`⚠️ Alerta do Diretor de Mundo: Você recebeu a marca [${directorRes.tagsApplied.join(', ')}].`);
                }
                if (directorRes.heatDeltaApplied > 0) {
                    report.finalChanges.push(`📺 O incidente aumentou o alerta policial em ${report.targetLocation || 'Nocturna'} (+${directorRes.heatDeltaApplied} Heat).`);
                }
                if (Array.isArray(actionEffects?.applyTags) && actionEffects.applyTags.length > 0) {
                    for (const tagCode of actionEffects.applyTags) {
                        await WorldDirectorService_1.WorldDirectorService.applyCharacterTag({
                            characterId: character.id,
                            tagCode,
                            districtId: missionDef.locationId || null,
                        });
                        report.finalChanges.push(`🚨 A vítima escapou e acionou as autoridades! Você recebeu a marca [${tagCode}].`);
                    }
                }
                const shouldApplyFailureSoftDeath = actionEffects?.hasActionRules
                    ? Boolean(actionEffects.triggerSoftDeath)
                    : Boolean(report.isBestialFailure && (missionDef.category === 'HUNT' || missionDef.directorContext === 'HUNT'));
                if (shouldApplyFailureSoftDeath) {
                    const huntDeath = await WorldDirectorService_1.WorldDirectorService.applySoftDeath({
                        districtId: missionDef.locationId || null,
                        killerCharacterId: character.id,
                        killerCharacterName: character.name,
                        deathCause: 'Descontrole da Besta durante caçada (Falha Bestial)',
                        idempotencyKey: `HUNT_DEATH:${activeMission.id}`,
                    });
                    if (huntDeath.applied && huntDeath.npcName) {
                        report.finalChanges.push(`💀 A Besta fez uma vítima fatal: ${huntDeath.npcName} morreu no bairro.`);
                    }
                    if (huntDeath.butterflyNotes.length > 0) {
                        report.finalChanges.push(...huntDeath.butterflyNotes);
                    }
                }
            }
            await CharacterService_1.CharacterService.logActivity(character.id, 'IDLE_MISSION', missionDef.id, {
                success: false,
                title: missionDef.title,
                category: missionDef.category,
                penalties,
                report
            });
        }
        const haven = await models_1.CharacterHaven.findOne({ where: { characterId: character.id } });
        const targetHavenLoc = haven?.locationId || character.homeLocationId || null;
        if (targetHavenLoc) {
            character.currentLocationId = targetHavenLoc;
        }
        character.isRestingInHaven = true;
        await character.save();
        report.finalChanges.push('🏠 Você retornou automaticamente ao seu Refúgio ao concluir a operação.');
        activeMission.reportJson = JSON.stringify(report);
        await activeMission.save();
        return res.status(200).json({
            success: true,
            report,
            character
        });
    }
    catch (error) {
        console.error('Error resolving mission:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
};
exports.resolveMission = resolveMission;
