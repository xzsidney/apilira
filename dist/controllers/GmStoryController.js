"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteTheme = exports.updateTheme = exports.createTheme = exports.listThemes = exports.grantPlayerLocation = exports.getPlayersOverview = exports.getCompendiumEquipments = exports.updateCompendiumLocation = exports.getCompendiumLocations = exports.getCompendiumNpcs = exports.getGmOverview = exports.deleteChoice = exports.updateChoice = exports.createChoice = exports.deleteNode = exports.updateNode = exports.createNode = exports.deleteAdventure = exports.updateAdventure = exports.createAdventure = exports.getAdventureDetail = exports.listAdventures = void 0;
const sequelize_1 = require("sequelize");
const models_1 = require("../models");
// ==================== AVENTURAS ====================
const listAdventures = async (req, res) => {
    try {
        const userId = req.userId;
        const whereCondition = userId ? { [sequelize_1.Op.or]: [{ userId }, { userId: null }] } : {};
        const adventures = await models_1.DefinitionStoryAdventure.findAll({
            where: whereCondition,
            include: [
                {
                    model: models_1.DefinitionStoryNode,
                    as: "nodes",
                    attributes: ["id", "narrativeText", "isEnding"]
                }
            ],
            order: [["createdAt", "DESC"]]
        });
        return res.status(200).json(adventures);
    }
    catch (error) {
        console.error("Erro ao listar aventuras do GM:", error);
        return res.status(500).json({ error: "Erro interno no servidor" });
    }
};
exports.listAdventures = listAdventures;
const getAdventureDetail = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.userId;
        const whereCondition = userId ? { id, [sequelize_1.Op.or]: [{ userId }, { userId: null }] } : { id };
        const adventure = await models_1.DefinitionStoryAdventure.findOne({
            where: whereCondition,
            include: [
                {
                    model: models_1.DefinitionStoryNode,
                    as: "nodes",
                    include: [
                        {
                            model: models_1.DefinitionStoryTheme,
                            as: "theme"
                        },
                        {
                            model: models_1.DefinitionStoryChoice,
                            as: "choices",
                            include: [
                                {
                                    model: models_1.DefinitionStoryTheme,
                                    as: "theme"
                                }
                            ]
                        }
                    ]
                }
            ]
        });
        if (!adventure) {
            return res.status(404).json({ error: "Aventura não encontrada ou não pertence a este narrador" });
        }
        return res.status(200).json(adventure);
    }
    catch (error) {
        console.error("Erro ao buscar detalhes da aventura:", error);
        return res.status(500).json({ error: "Erro interno no servidor" });
    }
};
exports.getAdventureDetail = getAdventureDetail;
const createAdventure = async (req, res) => {
    try {
        const { title, description, maxCompletions } = req.body;
        const userId = req.userId;
        if (!title) {
            return res.status(400).json({ error: "Título da crônica é obrigatório" });
        }
        const adventure = await models_1.DefinitionStoryAdventure.create({
            title,
            description: description || "",
            maxCompletions: maxCompletions !== undefined && maxCompletions !== "" && maxCompletions !== null ? parseInt(maxCompletions, 10) : null,
            userId
        });
        return res.status(201).json(adventure);
    }
    catch (error) {
        console.error("Erro ao criar aventura:", error);
        return res.status(500).json({ error: "Erro interno no servidor" });
    }
};
exports.createAdventure = createAdventure;
const updateAdventure = async (req, res) => {
    try {
        const { id } = req.params;
        const { title, description, firstNodeId, maxCompletions } = req.body;
        const userId = req.userId;
        const isLeadMaster = userId === "37339df8-b042-458d-8d9c-d15cf18adbd8" || req.userRole === "ADMIN";
        const adventure = isLeadMaster
            ? await models_1.DefinitionStoryAdventure.findByPk(id)
            : await models_1.DefinitionStoryAdventure.findOne({ where: { id, [sequelize_1.Op.or]: [{ userId }, { userId: null }] } });
        if (!adventure) {
            return res.status(404).json({ error: "Aventura não encontrada" });
        }
        adventure.title = title ?? adventure.title;
        adventure.description = description ?? adventure.description;
        adventure.firstNodeId = firstNodeId !== undefined ? firstNodeId : adventure.firstNodeId;
        adventure.maxCompletions = maxCompletions !== undefined ? (maxCompletions !== "" && maxCompletions !== null ? parseInt(maxCompletions, 10) : null) : adventure.maxCompletions;
        await adventure.save();
        return res.status(200).json(adventure);
    }
    catch (error) {
        console.error("Erro ao atualizar aventura:", error);
        return res.status(500).json({ error: "Erro interno no servidor" });
    }
};
exports.updateAdventure = updateAdventure;
const deleteAdventure = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.userId;
        const isLeadMaster = userId === "37339df8-b042-458d-8d9c-d15cf18adbd8" || req.userRole === "ADMIN";
        const adventure = isLeadMaster
            ? await models_1.DefinitionStoryAdventure.findByPk(id)
            : await models_1.DefinitionStoryAdventure.findOne({ where: { id, [sequelize_1.Op.or]: [{ userId }, { userId: null }] } });
        if (!adventure) {
            return res.status(404).json({ error: "Aventura não encontrada" });
        }
        // Busca todos os nós desta aventura
        const nodes = await models_1.DefinitionStoryNode.findAll({ where: { adventureId: id } });
        const nodeIds = nodes.map(n => n.id);
        if (nodeIds.length > 0) {
            // Deleta todas as escolhas ligadas a esses nós
            await models_1.DefinitionStoryChoice.destroy({ where: { nodeId: nodeIds } });
            // Deleta todos os nós
            await models_1.DefinitionStoryNode.destroy({ where: { id: nodeIds } });
        }
        await adventure.destroy();
        return res.status(200).json({ message: "Aventura excluída com sucesso" });
    }
    catch (error) {
        console.error("Erro ao excluir aventura:", error);
        return res.status(500).json({ error: "Erro interno no servidor" });
    }
};
exports.deleteAdventure = deleteAdventure;
// ==================== NÓS / CENAS ====================
const createNode = async (req, res) => {
    try {
        const { adventureId, narrativeText, speakerName, backgroundImageUrl, leftCharacterImageUrl, rightCharacterImageUrl, isEnding, themeId, requiredNpcSpecies, requiredNpcId, fallbackDeadNodeId } = req.body;
        const userId = req.userId;
        const isLeadMaster = userId === "37339df8-b042-458d-8d9c-d15cf18adbd8" || req.userRole === "ADMIN";
        if (!adventureId || !narrativeText) {
            return res.status(400).json({ error: "ID da aventura e texto narrativo são obrigatórios" });
        }
        const adventure = isLeadMaster
            ? await models_1.DefinitionStoryAdventure.findByPk(adventureId)
            : await models_1.DefinitionStoryAdventure.findOne({ where: { id: adventureId, [sequelize_1.Op.or]: [{ userId }, { userId: null }] } });
        if (!adventure) {
            return res.status(403).json({ error: "Permissão negada para esta aventura" });
        }
        const node = await models_1.DefinitionStoryNode.create({
            adventureId,
            narrativeText,
            speakerName: speakerName || null,
            backgroundImageUrl: backgroundImageUrl || null,
            leftCharacterImageUrl: leftCharacterImageUrl || null,
            rightCharacterImageUrl: rightCharacterImageUrl || null,
            isEnding: !!isEnding,
            themeId: themeId || null,
            requiredNpcSpecies: requiredNpcSpecies || null,
            requiredNpcId: requiredNpcId || null,
            fallbackDeadNodeId: fallbackDeadNodeId || null
        });
        // Se for o primeiro nó criado na aventura, define automaticamente como firstNodeId
        if (!adventure.firstNodeId) {
            adventure.firstNodeId = node.id;
            await adventure.save();
        }
        return res.status(201).json(node);
    }
    catch (error) {
        console.error("Erro ao criar nó da história:", error);
        return res.status(500).json({ error: "Erro interno no servidor" });
    }
};
exports.createNode = createNode;
const updateNode = async (req, res) => {
    try {
        const { id } = req.params;
        const { narrativeText, speakerName, backgroundImageUrl, leftCharacterImageUrl, rightCharacterImageUrl, isEnding, themeId, requiredNpcSpecies, requiredNpcId, fallbackDeadNodeId } = req.body;
        const userId = req.userId;
        const isLeadMaster = userId === "37339df8-b042-458d-8d9c-d15cf18adbd8" || req.userRole === "ADMIN";
        const node = await models_1.DefinitionStoryNode.findByPk(id);
        if (!node) {
            return res.status(404).json({ error: "Cena/Nó não encontrado" });
        }
        const adventure = isLeadMaster
            ? await models_1.DefinitionStoryAdventure.findByPk(node.adventureId)
            : await models_1.DefinitionStoryAdventure.findOne({ where: { id: node.adventureId, [sequelize_1.Op.or]: [{ userId }, { userId: null }] } });
        if (!adventure) {
            return res.status(403).json({ error: "Permissão negada para editar esta cena" });
        }
        node.narrativeText = narrativeText ?? node.narrativeText;
        node.speakerName = speakerName !== undefined ? (speakerName || null) : node.speakerName;
        node.backgroundImageUrl = backgroundImageUrl !== undefined ? (backgroundImageUrl || null) : node.backgroundImageUrl;
        node.leftCharacterImageUrl = leftCharacterImageUrl !== undefined ? (leftCharacterImageUrl || null) : node.leftCharacterImageUrl;
        node.rightCharacterImageUrl = rightCharacterImageUrl !== undefined ? (rightCharacterImageUrl || null) : node.rightCharacterImageUrl;
        node.isEnding = isEnding !== undefined ? !!isEnding : node.isEnding;
        node.themeId = themeId !== undefined ? (themeId || null) : node.themeId;
        node.requiredNpcSpecies = requiredNpcSpecies !== undefined ? (requiredNpcSpecies || null) : node.requiredNpcSpecies;
        node.requiredNpcId = requiredNpcId !== undefined ? (requiredNpcId || null) : node.requiredNpcId;
        node.fallbackDeadNodeId = fallbackDeadNodeId !== undefined ? (fallbackDeadNodeId || null) : node.fallbackDeadNodeId;
        await node.save();
        return res.status(200).json(node);
    }
    catch (error) {
        console.error("Erro ao atualizar nó da história:", error);
        return res.status(500).json({ error: "Erro interno no servidor" });
    }
};
exports.updateNode = updateNode;
const deleteNode = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.userId;
        const isLeadMaster = userId === "37339df8-b042-458d-8d9c-d15cf18adbd8" || req.userRole === "ADMIN";
        const node = await models_1.DefinitionStoryNode.findByPk(id);
        if (!node) {
            return res.status(404).json({ error: "Cena/Nó não encontrado" });
        }
        const adventure = isLeadMaster
            ? await models_1.DefinitionStoryAdventure.findByPk(node.adventureId)
            : await models_1.DefinitionStoryAdventure.findOne({ where: { id: node.adventureId, [sequelize_1.Op.or]: [{ userId }, { userId: null }] } });
        if (!adventure) {
            return res.status(403).json({ error: "Permissão negada para excluir esta cena" });
        }
        // Remove as escolhas associadas ao nó
        await models_1.DefinitionStoryChoice.destroy({ where: { nodeId: id } });
        // Se era o nó inicial, limpa o firstNodeId da aventura
        if (adventure.firstNodeId === id) {
            adventure.firstNodeId = undefined;
            await adventure.save();
        }
        await node.destroy();
        return res.status(200).json({ message: "Cena excluída com sucesso" });
    }
    catch (error) {
        console.error("Erro ao excluir nó da história:", error);
        return res.status(500).json({ error: "Erro interno no servidor" });
    }
};
exports.deleteNode = deleteNode;
// ==================== ESCOLHAS / RAMIFICAÇÕES ====================
const createChoice = async (req, res) => {
    try {
        const { nodeId, choiceText, attributeReq, skillReq, difficulty, successNodeId, failureNodeId, customStyle, themeId, requiredMoney, requiredEquipmentId, directorOutcomeTag, triggerCombatOn, trigger_combat_on, combatEnemiesJson, combat_enemies_json, arenaBackdropUrl, arena_backdrop_url, } = req.body;
        const userId = req.userId;
        const isLeadMaster = userId === "37339df8-b042-458d-8d9c-d15cf18adbd8" || req.userRole === "ADMIN";
        if (!nodeId || !choiceText) {
            return res.status(400).json({ error: "ID do nó e texto da escolha são obrigatórios" });
        }
        const node = await models_1.DefinitionStoryNode.findByPk(nodeId);
        if (!node) {
            return res.status(404).json({ error: "Cena/Nó pai não encontrado" });
        }
        const adventure = isLeadMaster
            ? await models_1.DefinitionStoryAdventure.findByPk(node.adventureId)
            : await models_1.DefinitionStoryAdventure.findOne({ where: { id: node.adventureId, [sequelize_1.Op.or]: [{ userId }, { userId: null }] } });
        if (!adventure) {
            return res.status(403).json({ error: "Permissão negada para adicionar escolhas nesta cena" });
        }
        const rawTrigger = triggerCombatOn ?? trigger_combat_on;
        const validTrigger = ['NONE', 'ALWAYS', 'ON_FAILURE'].includes(String(rawTrigger))
            ? String(rawTrigger)
            : 'NONE';
        const rawEnemies = combatEnemiesJson ?? combat_enemies_json;
        const normalizedEnemies = Array.isArray(rawEnemies) && rawEnemies.length > 0 ? rawEnemies : null;
        const choice = await models_1.DefinitionStoryChoice.create({
            nodeId,
            choiceText,
            attributeReq: attributeReq || null,
            skillReq: skillReq || null,
            difficulty: difficulty ? parseInt(difficulty, 10) : 1,
            successNodeId: successNodeId || null,
            failureNodeId: failureNodeId || null,
            customStyle: customStyle || null,
            themeId: themeId || null,
            requiredMoney: requiredMoney !== undefined && requiredMoney !== '' && requiredMoney !== null ? parseInt(requiredMoney, 10) : null,
            requiredEquipmentId: requiredEquipmentId || null,
            directorOutcomeTag: directorOutcomeTag || null,
            triggerCombatOn: validTrigger,
            combatEnemiesJson: normalizedEnemies,
            arenaBackdropUrl: (arenaBackdropUrl ?? arena_backdrop_url) || null
        });
        return res.status(201).json(choice);
    }
    catch (error) {
        console.error("Erro ao criar escolha:", error);
        return res.status(500).json({ error: "Erro interno no servidor" });
    }
};
exports.createChoice = createChoice;
const updateChoice = async (req, res) => {
    try {
        const { id } = req.params;
        const { choiceText, attributeReq, skillReq, difficulty, successNodeId, failureNodeId, customStyle, themeId, requiredMoney, requiredEquipmentId, directorOutcomeTag, triggerCombatOn, trigger_combat_on, combatEnemiesJson, combat_enemies_json, arenaBackdropUrl, arena_backdrop_url, } = req.body;
        const userId = req.userId;
        const isLeadMaster = userId === "37339df8-b042-458d-8d9c-d15cf18adbd8" || req.userRole === "ADMIN";
        const choice = await models_1.DefinitionStoryChoice.findByPk(id);
        if (!choice) {
            return res.status(404).json({ error: "Escolha não encontrada" });
        }
        const node = await models_1.DefinitionStoryNode.findByPk(choice.nodeId);
        if (!node) {
            return res.status(404).json({ error: "Nó pai não encontrado" });
        }
        const adventure = isLeadMaster
            ? await models_1.DefinitionStoryAdventure.findByPk(node.adventureId)
            : await models_1.DefinitionStoryAdventure.findOne({ where: { id: node.adventureId, [sequelize_1.Op.or]: [{ userId }, { userId: null }] } });
        if (!adventure) {
            return res.status(403).json({ error: "Permissão negada para editar esta escolha" });
        }
        choice.choiceText = choiceText ?? choice.choiceText;
        choice.attributeReq = attributeReq !== undefined ? (attributeReq || null) : choice.attributeReq;
        choice.skillReq = skillReq !== undefined ? (skillReq || null) : choice.skillReq;
        choice.difficulty = difficulty !== undefined ? (difficulty ? parseInt(difficulty, 10) : 1) : choice.difficulty;
        choice.successNodeId = successNodeId !== undefined ? (successNodeId || null) : choice.successNodeId;
        choice.failureNodeId = failureNodeId !== undefined ? (failureNodeId || null) : choice.failureNodeId;
        choice.customStyle = customStyle !== undefined ? (customStyle || null) : choice.customStyle;
        choice.themeId = themeId !== undefined ? (themeId || null) : choice.themeId;
        choice.requiredMoney = requiredMoney !== undefined ? (requiredMoney !== '' && requiredMoney !== null ? parseInt(requiredMoney, 10) : null) : choice.requiredMoney;
        choice.requiredEquipmentId = requiredEquipmentId !== undefined ? (requiredEquipmentId || null) : choice.requiredEquipmentId;
        choice.directorOutcomeTag = directorOutcomeTag !== undefined ? (directorOutcomeTag || null) : choice.directorOutcomeTag;
        const incomingTrigger = triggerCombatOn !== undefined ? triggerCombatOn : trigger_combat_on;
        if (incomingTrigger !== undefined) {
            choice.triggerCombatOn = ['NONE', 'ALWAYS', 'ON_FAILURE'].includes(String(incomingTrigger))
                ? String(incomingTrigger)
                : 'NONE';
        }
        const incomingEnemies = combatEnemiesJson !== undefined ? combatEnemiesJson : combat_enemies_json;
        if (incomingEnemies !== undefined) {
            choice.combatEnemiesJson =
                Array.isArray(incomingEnemies) && incomingEnemies.length > 0 ? incomingEnemies : null;
        }
        const incomingChoiceBackdrop = arenaBackdropUrl !== undefined ? arenaBackdropUrl : arena_backdrop_url;
        if (incomingChoiceBackdrop !== undefined) {
            choice.arenaBackdropUrl = incomingChoiceBackdrop || null;
        }
        await choice.save();
        return res.status(200).json(choice);
    }
    catch (error) {
        console.error("Erro ao atualizar escolha:", error);
        return res.status(500).json({ error: "Erro interno no servidor" });
    }
};
exports.updateChoice = updateChoice;
const deleteChoice = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.userId;
        const isLeadMaster = userId === "37339df8-b042-458d-8d9c-d15cf18adbd8" || req.userRole === "ADMIN";
        const choice = await models_1.DefinitionStoryChoice.findByPk(id);
        if (!choice) {
            return res.status(404).json({ error: "Escolha não encontrada" });
        }
        const node = await models_1.DefinitionStoryNode.findByPk(choice.nodeId);
        if (!node) {
            return res.status(404).json({ error: "Nó pai não encontrado" });
        }
        const adventure = isLeadMaster
            ? await models_1.DefinitionStoryAdventure.findByPk(node.adventureId)
            : await models_1.DefinitionStoryAdventure.findOne({ where: { id: node.adventureId, [sequelize_1.Op.or]: [{ userId }, { userId: null }] } });
        if (!adventure) {
            return res.status(403).json({ error: "Permissão negada para excluir esta escolha" });
        }
        await choice.destroy();
        return res.status(200).json({ message: "Escolha excluída com sucesso" });
    }
    catch (error) {
        console.error("Erro ao excluir escolha:", error);
        return res.status(500).json({ error: "Erro interno no servidor" });
    }
};
exports.deleteChoice = deleteChoice;
// ==================== DASHBOARD OVERVIEW & COMPÊNDIO ====================
const getGmOverview = async (req, res) => {
    try {
        const userId = req.userId;
        const isLeadMaster = userId === "37339df8-b042-458d-8d9c-d15cf18adbd8" || req.userRole === "ADMIN";
        let adventuresCount = 0;
        let nodesCount = 0;
        let missionsCount = 0;
        let npcsCount = 0;
        const populationBreakdown = {
            vampires: 0,
            humans: 0,
            hunters: 0,
            werewolves: 0,
            mages: 0
        };
        let playersCount = 0;
        let locationsCount = 0;
        let equipmentsCount = 0;
        try {
            adventuresCount = await models_1.DefinitionStoryAdventure.count();
        }
        catch (e) { }
        try {
            nodesCount = await models_1.DefinitionStoryNode.count();
        }
        catch (e) { }
        try {
            missionsCount = await models_1.DefinitionMissionIdle.count();
        }
        catch (e) { }
        try {
            populationBreakdown.vampires = await models_1.CharacterVampire.count({ where: { isNpc: true } });
        }
        catch (e) { }
        try {
            populationBreakdown.humans = await models_1.CharacterHuman.count({ where: { isNpc: true } });
        }
        catch (e) { }
        try {
            populationBreakdown.hunters = await models_1.CharacterHunter.count({ where: { isNpc: true } });
        }
        catch (e) { }
        try {
            populationBreakdown.werewolves = await models_1.CharacterWerewolf.count({ where: { isNpc: true } });
        }
        catch (e) { }
        try {
            populationBreakdown.mages = await models_1.CharacterMage.count({ where: { isNpc: true } });
        }
        catch (e) { }
        npcsCount =
            populationBreakdown.vampires +
                populationBreakdown.humans +
                populationBreakdown.hunters +
                populationBreakdown.werewolves +
                populationBreakdown.mages;
        try {
            playersCount = await models_1.CharacterVampire.count({ where: { isNpc: false } });
        }
        catch (e) { }
        try {
            locationsCount = await models_1.DefinitionLocation.count();
        }
        catch (e) { }
        try {
            equipmentsCount = await models_1.DefinitionEquipment.count();
        }
        catch (e) { }
        let recentLogs = [];
        try {
            recentLogs = await models_1.CharacterActivityLog.findAll({
                limit: 10,
                order: [["createdAt", "DESC"]],
                include: [
                    {
                        model: models_1.CharacterVampire,
                        as: "character",
                        attributes: ["id", "name", "concept", "avatarUrl", "isNpc"]
                    }
                ]
            });
        }
        catch (logErr) {
            console.warn("Aviso ao buscar logs recentes:", logErr);
        }
        return res.status(200).json({
            isLeadMaster,
            stats: {
                adventuresCount,
                nodesCount,
                missionsCount,
                npcsCount,
                populationBreakdown,
                playersCount,
                locationsCount,
                equipmentsCount
            },
            recentLogs
        });
    }
    catch (error) {
        console.error("Erro ao carregar overview do GM:", error);
        return res.status(500).json({ error: "Erro interno no servidor" });
    }
};
exports.getGmOverview = getGmOverview;
const getCompendiumNpcs = async (req, res) => {
    try {
        const npcs = await models_1.CharacterVampire.findAll({
            where: { isNpc: true },
            include: [
                {
                    model: models_1.DefinitionClan,
                    attributes: ["id", "name", "disciplines", "weakness"]
                }
            ],
            order: [["name", "ASC"]]
        });
        return res.status(200).json(npcs);
    }
    catch (error) {
        console.error("Erro ao buscar NPCs do compêndio:", error);
        return res.status(500).json({ error: "Erro interno no servidor" });
    }
};
exports.getCompendiumNpcs = getCompendiumNpcs;
const getCompendiumLocations = async (req, res) => {
    try {
        const locations = await models_1.DefinitionLocation.findAll({
            order: [["level", "ASC"], ["name", "ASC"]]
        });
        return res.status(200).json(locations);
    }
    catch (error) {
        console.error("Erro ao buscar locais do compêndio:", error);
        return res.status(500).json({ error: "Erro interno no servidor" });
    }
};
exports.getCompendiumLocations = getCompendiumLocations;
const updateCompendiumLocation = async (req, res) => {
    try {
        const { id } = req.params;
        const { arenaBackdropUrl, arena_backdrop_url, description } = req.body;
        const location = await models_1.DefinitionLocation.findByPk(id);
        if (!location) {
            return res.status(404).json({ error: "Local/Bairro não encontrado" });
        }
        const incomingBackdrop = arenaBackdropUrl !== undefined ? arenaBackdropUrl : arena_backdrop_url;
        if (incomingBackdrop !== undefined) {
            location.arenaBackdropUrl = incomingBackdrop || null;
        }
        if (description !== undefined) {
            location.description = description;
        }
        await location.save();
        return res.status(200).json(location);
    }
    catch (error) {
        console.error("Erro ao atualizar local do compêndio:", error);
        return res.status(500).json({ error: "Erro interno no servidor" });
    }
};
exports.updateCompendiumLocation = updateCompendiumLocation;
const getCompendiumEquipments = async (req, res) => {
    try {
        const equipments = await models_1.DefinitionEquipment.findAll({
            order: [["type", "ASC"], ["name", "ASC"]]
        });
        return res.status(200).json(equipments);
    }
    catch (error) {
        console.error("Erro ao buscar equipamentos do compêndio:", error);
        return res.status(500).json({ error: "Erro interno no servidor" });
    }
};
exports.getCompendiumEquipments = getCompendiumEquipments;
const getPlayersOverview = async (req, res) => {
    try {
        const players = await models_1.CharacterVampire.findAll({
            where: { isNpc: false },
            include: [
                {
                    model: models_1.DefinitionClan,
                    attributes: ["id", "name"]
                },
                {
                    model: models_1.User,
                    attributes: ["id", "name", "email"]
                },
                {
                    model: models_1.CharacterKnownLocation,
                    include: [
                        {
                            model: models_1.DefinitionLocation,
                            attributes: ["id", "name", "level", "parentId", "attributes"]
                        }
                    ]
                }
            ],
            order: [["updatedAt", "DESC"]]
        });
        return res.status(200).json(players);
    }
    catch (error) {
        console.error("Erro ao buscar jogadores para o GM:", error);
        return res.status(500).json({ error: "Erro interno no servidor" });
    }
};
exports.getPlayersOverview = getPlayersOverview;
const grantPlayerLocation = async (req, res) => {
    try {
        const { characterId } = req.params;
        const { locationId, status } = req.body;
        if (!characterId || !locationId) {
            return res.status(400).json({ error: "characterId e locationId são obrigatórios" });
        }
        const location = await models_1.DefinitionLocation.findByPk(locationId);
        if (!location) {
            return res.status(404).json({ error: "Localização não encontrada" });
        }
        const newStatus = status === 'DISCOVERED' ? 'DISCOVERED' : 'RUMOR';
        let known = await models_1.CharacterKnownLocation.findOne({
            where: { characterId, locationId }
        });
        if (known) {
            known.status = newStatus;
            await known.save();
        }
        else {
            known = await models_1.CharacterKnownLocation.create({
                characterId,
                locationId,
                status: newStatus
            });
        }
        return res.status(200).json({
            success: true,
            message: `Distrito '${location.name}' agora está registrado como ${newStatus} para o jogador!`,
            known
        });
    }
    catch (error) {
        console.error("Erro ao conceder local para o jogador:", error);
        return res.status(500).json({ error: "Erro interno no servidor" });
    }
};
exports.grantPlayerLocation = grantPlayerLocation;
// ==================== TEMAS DE CENA / AÇÃO ====================
const listThemes = async (_req, res) => {
    try {
        const themes = await models_1.DefinitionStoryTheme.findAll({
            order: [["name", "ASC"]],
        });
        return res.status(200).json(themes);
    }
    catch (error) {
        console.error("Erro ao listar temas de crônica:", error);
        return res.status(500).json({ error: "Erro interno no servidor" });
    }
};
exports.listThemes = listThemes;
const createTheme = async (req, res) => {
    try {
        const { slug, name, actionType, backdropType, atmosphereType, defaultRightActor, description, } = req.body;
        if (!slug || !name) {
            return res.status(400).json({ error: "slug e name são obrigatórios" });
        }
        const theme = await models_1.DefinitionStoryTheme.create({
            slug: String(slug).trim().toLowerCase(),
            name: String(name).trim(),
            actionType: actionType || "dialogue",
            backdropType: backdropType || "alley",
            atmosphereType: atmosphereType || "rain",
            defaultRightActor: defaultRightActor || "none",
            description: description || null,
        });
        return res.status(201).json(theme);
    }
    catch (error) {
        console.error("Erro ao criar tema de crônica:", error);
        return res.status(500).json({ error: "Erro interno no servidor" });
    }
};
exports.createTheme = createTheme;
const updateTheme = async (req, res) => {
    try {
        const { id } = req.params;
        const { slug, name, actionType, backdropType, atmosphereType, defaultRightActor, description, } = req.body;
        const theme = await models_1.DefinitionStoryTheme.findByPk(id);
        if (!theme) {
            return res.status(404).json({ error: "Tema não encontrado" });
        }
        theme.slug = slug !== undefined ? String(slug).trim().toLowerCase() : theme.slug;
        theme.name = name !== undefined ? String(name).trim() : theme.name;
        theme.actionType = actionType ?? theme.actionType;
        theme.backdropType = backdropType ?? theme.backdropType;
        theme.atmosphereType = atmosphereType ?? theme.atmosphereType;
        theme.defaultRightActor = defaultRightActor ?? theme.defaultRightActor;
        theme.description = description !== undefined ? (description || null) : theme.description;
        await theme.save();
        return res.status(200).json(theme);
    }
    catch (error) {
        console.error("Erro ao atualizar tema de crônica:", error);
        return res.status(500).json({ error: "Erro interno no servidor" });
    }
};
exports.updateTheme = updateTheme;
const deleteTheme = async (req, res) => {
    try {
        const { id } = req.params;
        const theme = await models_1.DefinitionStoryTheme.findByPk(id);
        if (!theme) {
            return res.status(404).json({ error: "Tema não encontrado" });
        }
        // Desvincula referências antes de excluir para não quebrar nós/escolhas existentes
        await models_1.DefinitionStoryNode.update({ themeId: null }, { where: { themeId: id } });
        await models_1.DefinitionStoryChoice.update({ themeId: null }, { where: { themeId: id } });
        await theme.destroy();
        return res.status(200).json({ message: "Tema excluído com sucesso" });
    }
    catch (error) {
        console.error("Erro ao excluir tema de crônica:", error);
        return res.status(500).json({ error: "Erro interno no servidor" });
    }
};
exports.deleteTheme = deleteTheme;
