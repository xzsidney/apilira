import { Response } from "express";
import { Op } from "sequelize";
import { AuthenticatedRequest } from "../middlewares/authMiddleware";
import { 
  DefinitionStoryAdventure, 
  DefinitionStoryNode, 
  DefinitionStoryChoice,
  DefinitionStoryTheme,
  DefinitionMissionIdle,
  CharacterVampire,
  DefinitionLocation,
  DefinitionEquipment,
  CharacterActivityLog,
  CharacterKnownLocation,
  DefinitionClan,
  CharacterHuman,
  CharacterHunter,
  CharacterWerewolf,
  CharacterMage,
  User
} from "../models";

// ==================== AVENTURAS ====================

function normalizeExclusiveGroup(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed.slice(0, 100) : null;
}

export const listAdventures = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.userId;
    const whereCondition: any = userId ? { [Op.or]: [{ userId }, { userId: null }] } : {};
    const adventures = await DefinitionStoryAdventure.findAll({
      where: whereCondition,
      include: [
        {
          model: DefinitionStoryNode,
          as: "nodes",
          attributes: ["id", "narrativeText", "isEnding"]
        }
      ],
      order: [["createdAt", "DESC"]]
    });
    return res.status(200).json(adventures);
  } catch (error) {
    console.error("Erro ao listar aventuras do GM:", error);
    return res.status(500).json({ error: "Erro interno no servidor" });
  }
};

export const getAdventureDetail = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const userId = req.userId;
    const whereCondition: any = userId ? { id, [Op.or]: [{ userId }, { userId: null }] } : { id };

    const adventure = await DefinitionStoryAdventure.findOne({
      where: whereCondition,
      include: [
        {
          model: DefinitionStoryNode,
          as: "nodes",
          include: [
            {
              model: DefinitionStoryTheme,
              as: "theme"
            },
            {
              model: DefinitionStoryChoice,
              as: "choices",
              include: [
                {
                  model: DefinitionStoryTheme,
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
  } catch (error) {
    console.error("Erro ao buscar detalhes da aventura:", error);
    return res.status(500).json({ error: "Erro interno no servidor" });
  }
};

export const createAdventure = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { title, description, maxCompletions, exclusiveGroup } = req.body;
    const userId = req.userId;

    if (!title) {
      return res.status(400).json({ error: "Título da crônica é obrigatório" });
    }

    const adventure = await DefinitionStoryAdventure.create({
      title,
      description: description || "",
      maxCompletions: maxCompletions !== undefined && maxCompletions !== "" && maxCompletions !== null ? parseInt(maxCompletions, 10) : null,
      exclusiveGroup: normalizeExclusiveGroup(exclusiveGroup),
      userId
    });

    return res.status(201).json(adventure);
  } catch (error) {
    console.error("Erro ao criar aventura:", error);
    return res.status(500).json({ error: "Erro interno no servidor" });
  }
};

export const updateAdventure = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { title, description, firstNodeId, maxCompletions, exclusiveGroup } = req.body;
    const userId = req.userId;
    const isLeadMaster = userId === "37339df8-b042-458d-8d9c-d15cf18adbd8" || req.userRole === "ADMIN";

    const adventure = isLeadMaster
      ? await DefinitionStoryAdventure.findByPk(id)
      : await DefinitionStoryAdventure.findOne({ where: { id, [Op.or]: [{ userId }, { userId: null }] } as any });

    if (!adventure) {
      return res.status(404).json({ error: "Aventura não encontrada" });
    }

    adventure.title = title ?? adventure.title;
    adventure.description = description ?? adventure.description;
    adventure.firstNodeId = firstNodeId !== undefined ? firstNodeId : adventure.firstNodeId;
    adventure.maxCompletions = maxCompletions !== undefined ? (maxCompletions !== "" && maxCompletions !== null ? parseInt(maxCompletions, 10) : null) : adventure.maxCompletions;
    if (exclusiveGroup !== undefined) {
      adventure.exclusiveGroup = normalizeExclusiveGroup(exclusiveGroup);
    }

    await adventure.save();
    return res.status(200).json(adventure);
  } catch (error) {
    console.error("Erro ao atualizar aventura:", error);
    return res.status(500).json({ error: "Erro interno no servidor" });
  }
};

export const deleteAdventure = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const userId = req.userId;
    const isLeadMaster = userId === "37339df8-b042-458d-8d9c-d15cf18adbd8" || req.userRole === "ADMIN";

    const adventure = isLeadMaster
      ? await DefinitionStoryAdventure.findByPk(id)
      : await DefinitionStoryAdventure.findOne({ where: { id, [Op.or]: [{ userId }, { userId: null }] } as any });

    if (!adventure) {
      return res.status(404).json({ error: "Aventura não encontrada" });
    }

    // Busca todos os nós desta aventura
    const nodes = await DefinitionStoryNode.findAll({ where: { adventureId: id } });
    const nodeIds = nodes.map(n => n.id);

    if (nodeIds.length > 0) {
      // Deleta todas as escolhas ligadas a esses nós
      await DefinitionStoryChoice.destroy({ where: { nodeId: nodeIds } });
      // Deleta todos os nós
      await DefinitionStoryNode.destroy({ where: { id: nodeIds } });
    }

    await adventure.destroy();
    return res.status(200).json({ message: "Aventura excluída com sucesso" });
  } catch (error) {
    console.error("Erro ao excluir aventura:", error);
    return res.status(500).json({ error: "Erro interno no servidor" });
  }
};

// ==================== NÓS / CENAS ====================

export const createNode = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { 
      adventureId, 
      narrativeText, 
      speakerName, 
      backgroundImageUrl, 
      leftCharacterImageUrl, 
      rightCharacterImageUrl, 
      isEnding,
      themeId,
      requiredNpcSpecies,
      requiredNpcId,
      fallbackDeadNodeId
    } = req.body;
    const userId = req.userId;
    const isLeadMaster = userId === "37339df8-b042-458d-8d9c-d15cf18adbd8" || req.userRole === "ADMIN";

    if (!adventureId || !narrativeText) {
      return res.status(400).json({ error: "ID da aventura e texto narrativo são obrigatórios" });
    }

    const adventure = isLeadMaster
      ? await DefinitionStoryAdventure.findByPk(adventureId)
      : await DefinitionStoryAdventure.findOne({ where: { id: adventureId, [Op.or]: [{ userId }, { userId: null }] } as any });

    if (!adventure) {
      return res.status(403).json({ error: "Permissão negada para esta aventura" });
    }

    const node = await DefinitionStoryNode.create({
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
  } catch (error) {
    console.error("Erro ao criar nó da história:", error);
    return res.status(500).json({ error: "Erro interno no servidor" });
  }
};

export const updateNode = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { 
      narrativeText, 
      speakerName, 
      backgroundImageUrl, 
      leftCharacterImageUrl, 
      rightCharacterImageUrl, 
      isEnding,
      themeId,
      requiredNpcSpecies,
      requiredNpcId,
      fallbackDeadNodeId
    } = req.body;
    const userId = req.userId;
    const isLeadMaster = userId === "37339df8-b042-458d-8d9c-d15cf18adbd8" || req.userRole === "ADMIN";

    const node = await DefinitionStoryNode.findByPk(id);
    if (!node) {
      return res.status(404).json({ error: "Cena/Nó não encontrado" });
    }

    const adventure = isLeadMaster
      ? await DefinitionStoryAdventure.findByPk(node.adventureId)
      : await DefinitionStoryAdventure.findOne({ where: { id: node.adventureId, [Op.or]: [{ userId }, { userId: null }] } as any });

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
  } catch (error) {
    console.error("Erro ao atualizar nó da história:", error);
    return res.status(500).json({ error: "Erro interno no servidor" });
  }
};

export const deleteNode = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const userId = req.userId;
    const isLeadMaster = userId === "37339df8-b042-458d-8d9c-d15cf18adbd8" || req.userRole === "ADMIN";

    const node = await DefinitionStoryNode.findByPk(id);
    if (!node) {
      return res.status(404).json({ error: "Cena/Nó não encontrado" });
    }

    const adventure = isLeadMaster
      ? await DefinitionStoryAdventure.findByPk(node.adventureId)
      : await DefinitionStoryAdventure.findOne({ where: { id: node.adventureId, [Op.or]: [{ userId }, { userId: null }] } as any });

    if (!adventure) {
      return res.status(403).json({ error: "Permissão negada para excluir esta cena" });
    }

    // Remove as escolhas associadas ao nó
    await DefinitionStoryChoice.destroy({ where: { nodeId: id } });

    // Se era o nó inicial, limpa o firstNodeId da aventura
    if (adventure.firstNodeId === id) {
      adventure.firstNodeId = undefined;
      await adventure.save();
    }

    await node.destroy();
    return res.status(200).json({ message: "Cena excluída com sucesso" });
  } catch (error) {
    console.error("Erro ao excluir nó da história:", error);
    return res.status(500).json({ error: "Erro interno no servidor" });
  }
};

// ==================== ESCOLHAS / RAMIFICAÇÕES ====================

export const createChoice = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { 
      nodeId, 
      choiceText, 
      attributeReq, 
      skillReq, 
      difficulty, 
      successNodeId, 
      failureNodeId, 
      customStyle,
      themeId,
      requiredMoney,
      requiredEquipmentId,
      directorOutcomeTag,
      triggerCombatOn,
      trigger_combat_on,
      combatEnemiesJson,
      combat_enemies_json,
      arenaBackdropUrl,
      arena_backdrop_url,
    } = req.body;
    const userId = req.userId;
    const isLeadMaster = userId === "37339df8-b042-458d-8d9c-d15cf18adbd8" || req.userRole === "ADMIN";

    if (!nodeId || !choiceText) {
      return res.status(400).json({ error: "ID do nó e texto da escolha são obrigatórios" });
    }

    const node = await DefinitionStoryNode.findByPk(nodeId);
    if (!node) {
      return res.status(404).json({ error: "Cena/Nó pai não encontrado" });
    }

    const adventure = isLeadMaster
      ? await DefinitionStoryAdventure.findByPk(node.adventureId)
      : await DefinitionStoryAdventure.findOne({ where: { id: node.adventureId, [Op.or]: [{ userId }, { userId: null }] } as any });

    if (!adventure) {
      return res.status(403).json({ error: "Permissão negada para adicionar escolhas nesta cena" });
    }

    const rawTrigger = triggerCombatOn ?? trigger_combat_on;
    const validTrigger = ['NONE', 'ALWAYS', 'ON_FAILURE'].includes(String(rawTrigger))
      ? (String(rawTrigger) as 'NONE' | 'ALWAYS' | 'ON_FAILURE')
      : 'NONE';
    const rawEnemies = combatEnemiesJson ?? combat_enemies_json;
    const normalizedEnemies = Array.isArray(rawEnemies) && rawEnemies.length > 0 ? rawEnemies : null;

    const choice = await DefinitionStoryChoice.create({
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
  } catch (error) {
    console.error("Erro ao criar escolha:", error);
    return res.status(500).json({ error: "Erro interno no servidor" });
  }
};

export const updateChoice = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { 
      choiceText, 
      attributeReq, 
      skillReq, 
      difficulty, 
      successNodeId, 
      failureNodeId, 
      customStyle,
      themeId,
      requiredMoney,
      requiredEquipmentId,
      directorOutcomeTag,
      triggerCombatOn,
      trigger_combat_on,
      combatEnemiesJson,
      combat_enemies_json,
      arenaBackdropUrl,
      arena_backdrop_url,
    } = req.body;
    const userId = req.userId;
    const isLeadMaster = userId === "37339df8-b042-458d-8d9c-d15cf18adbd8" || req.userRole === "ADMIN";

    const choice = await DefinitionStoryChoice.findByPk(id);
    if (!choice) {
      return res.status(404).json({ error: "Escolha não encontrada" });
    }

    const node = await DefinitionStoryNode.findByPk(choice.nodeId);
    if (!node) {
      return res.status(404).json({ error: "Nó pai não encontrado" });
    }

    const adventure = isLeadMaster
      ? await DefinitionStoryAdventure.findByPk(node.adventureId)
      : await DefinitionStoryAdventure.findOne({ where: { id: node.adventureId, [Op.or]: [{ userId }, { userId: null }] } as any });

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
        ? (String(incomingTrigger) as 'NONE' | 'ALWAYS' | 'ON_FAILURE')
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
  } catch (error) {
    console.error("Erro ao atualizar escolha:", error);
    return res.status(500).json({ error: "Erro interno no servidor" });
  }
};

export const deleteChoice = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const userId = req.userId;
    const isLeadMaster = userId === "37339df8-b042-458d-8d9c-d15cf18adbd8" || req.userRole === "ADMIN";

    const choice = await DefinitionStoryChoice.findByPk(id);
    if (!choice) {
      return res.status(404).json({ error: "Escolha não encontrada" });
    }

    const node = await DefinitionStoryNode.findByPk(choice.nodeId);
    if (!node) {
      return res.status(404).json({ error: "Nó pai não encontrado" });
    }

    const adventure = isLeadMaster
      ? await DefinitionStoryAdventure.findByPk(node.adventureId)
      : await DefinitionStoryAdventure.findOne({ where: { id: node.adventureId, [Op.or]: [{ userId }, { userId: null }] } as any });

    if (!adventure) {
      return res.status(403).json({ error: "Permissão negada para excluir esta escolha" });
    }

    await choice.destroy();
    return res.status(200).json({ message: "Escolha excluída com sucesso" });
  } catch (error) {
    console.error("Erro ao excluir escolha:", error);
    return res.status(500).json({ error: "Erro interno no servidor" });
  }
};

// ==================== DASHBOARD OVERVIEW & COMPÊNDIO ====================

export const getGmOverview = async (req: AuthenticatedRequest, res: Response) => {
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

    try { adventuresCount = await DefinitionStoryAdventure.count(); } catch (e) {}
    try { nodesCount = await DefinitionStoryNode.count(); } catch (e) {}
    try { missionsCount = await DefinitionMissionIdle.count(); } catch (e) {}
    try { populationBreakdown.vampires = await CharacterVampire.count({ where: { isNpc: true } }); } catch (e) {}
    try { populationBreakdown.humans = await CharacterHuman.count({ where: { isNpc: true } }); } catch (e) {}
    try { populationBreakdown.hunters = await CharacterHunter.count({ where: { isNpc: true } }); } catch (e) {}
    try { populationBreakdown.werewolves = await CharacterWerewolf.count({ where: { isNpc: true } }); } catch (e) {}
    try { populationBreakdown.mages = await CharacterMage.count({ where: { isNpc: true } }); } catch (e) {}
    npcsCount =
      populationBreakdown.vampires +
      populationBreakdown.humans +
      populationBreakdown.hunters +
      populationBreakdown.werewolves +
      populationBreakdown.mages;
    try { playersCount = await CharacterVampire.count({ where: { isNpc: false } }); } catch (e) {}
    try { locationsCount = await DefinitionLocation.count(); } catch (e) {}
    try { equipmentsCount = await DefinitionEquipment.count(); } catch (e) {}

    let recentLogs: any[] = [];
    try {
      recentLogs = await CharacterActivityLog.findAll({
        limit: 10,
        order: [["createdAt", "DESC"]],
        include: [
          {
            model: CharacterVampire,
            as: "character",
            attributes: ["id", "name", "concept", "avatarUrl", "isNpc"]
          }
        ]
      });
    } catch (logErr) {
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
  } catch (error) {
    console.error("Erro ao carregar overview do GM:", error);
    return res.status(500).json({ error: "Erro interno no servidor" });
  }
};

export const getCompendiumNpcs = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const npcs = await CharacterVampire.findAll({
      where: { isNpc: true },
      include: [
        {
          model: DefinitionClan,
          attributes: ["id", "name", "disciplines", "weakness"]
        }
      ],
      order: [["name", "ASC"]]
    });
    return res.status(200).json(npcs);
  } catch (error) {
    console.error("Erro ao buscar NPCs do compêndio:", error);
    return res.status(500).json({ error: "Erro interno no servidor" });
  }
};

export const getCompendiumLocations = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const locations = await DefinitionLocation.findAll({
      order: [["level", "ASC"], ["name", "ASC"]]
    });
    return res.status(200).json(locations);
  } catch (error) {
    console.error("Erro ao buscar locais do compêndio:", error);
    return res.status(500).json({ error: "Erro interno no servidor" });
  }
};

export const updateCompendiumLocation = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { arenaBackdropUrl, arena_backdrop_url, description } = req.body;

    const location = await DefinitionLocation.findByPk(id);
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
  } catch (error) {
    console.error("Erro ao atualizar local do compêndio:", error);
    return res.status(500).json({ error: "Erro interno no servidor" });
  }
};

export const getCompendiumEquipments = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const equipments = await DefinitionEquipment.findAll({
      order: [["type", "ASC"], ["name", "ASC"]]
    });
    return res.status(200).json(equipments);
  } catch (error) {
    console.error("Erro ao buscar equipamentos do compêndio:", error);
    return res.status(500).json({ error: "Erro interno no servidor" });
  }
};

export const getPlayersOverview = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const players = await CharacterVampire.findAll({
      where: { isNpc: false },
      include: [
        {
          model: DefinitionClan,
          attributes: ["id", "name"]
        },
        {
          model: User,
          attributes: ["id", "name", "email"]
        },
        {
          model: CharacterKnownLocation,
          include: [
            {
              model: DefinitionLocation,
              attributes: ["id", "name", "level", "parentId", "attributes"]
            }
          ]
        }
      ],
      order: [["updatedAt", "DESC"]]
    });
    return res.status(200).json(players);
  } catch (error) {
    console.error("Erro ao buscar jogadores para o GM:", error);
    return res.status(500).json({ error: "Erro interno no servidor" });
  }
};

export const grantPlayerLocation = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { characterId } = req.params;
    const { locationId, status } = req.body;

    if (!characterId || !locationId) {
      return res.status(400).json({ error: "characterId e locationId são obrigatórios" });
    }

    const location = await DefinitionLocation.findByPk(locationId);
    if (!location) {
      return res.status(404).json({ error: "Localização não encontrada" });
    }

    const newStatus = status === 'DISCOVERED' ? 'DISCOVERED' : 'RUMOR';

    let known = await CharacterKnownLocation.findOne({
      where: { characterId, locationId }
    });

    if (known) {
      known.status = newStatus;
      await known.save();
    } else {
      known = await CharacterKnownLocation.create({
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
  } catch (error) {
    console.error("Erro ao conceder local para o jogador:", error);
    return res.status(500).json({ error: "Erro interno no servidor" });
  }
};

// ==================== TEMAS DE CENA / AÇÃO ====================

export const listThemes = async (_req: AuthenticatedRequest, res: Response) => {
  try {
    const themes = await DefinitionStoryTheme.findAll({
      order: [["name", "ASC"]],
    });
    return res.status(200).json(themes);
  } catch (error) {
    console.error("Erro ao listar temas de crônica:", error);
    return res.status(500).json({ error: "Erro interno no servidor" });
  }
};

export const createTheme = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const {
      slug,
      name,
      actionType,
      backdropType,
      atmosphereType,
      defaultRightActor,
      description,
    } = req.body;

    if (!slug || !name) {
      return res.status(400).json({ error: "slug e name são obrigatórios" });
    }

    const theme = await DefinitionStoryTheme.create({
      slug: String(slug).trim().toLowerCase(),
      name: String(name).trim(),
      actionType: actionType || "dialogue",
      backdropType: backdropType || "alley",
      atmosphereType: atmosphereType || "rain",
      defaultRightActor: defaultRightActor || "none",
      description: description || null,
    });

    return res.status(201).json(theme);
  } catch (error) {
    console.error("Erro ao criar tema de crônica:", error);
    return res.status(500).json({ error: "Erro interno no servidor" });
  }
};

export const updateTheme = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const {
      slug,
      name,
      actionType,
      backdropType,
      atmosphereType,
      defaultRightActor,
      description,
    } = req.body;

    const theme = await DefinitionStoryTheme.findByPk(id);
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
  } catch (error) {
    console.error("Erro ao atualizar tema de crônica:", error);
    return res.status(500).json({ error: "Erro interno no servidor" });
  }
};

export const deleteTheme = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const theme = await DefinitionStoryTheme.findByPk(id);
    if (!theme) {
      return res.status(404).json({ error: "Tema não encontrado" });
    }

    // Desvincula referências antes de excluir para não quebrar nós/escolhas existentes
    await DefinitionStoryNode.update({ themeId: null }, { where: { themeId: id } });
    await DefinitionStoryChoice.update({ themeId: null }, { where: { themeId: id } });

    await theme.destroy();
    return res.status(200).json({ message: "Tema excluído com sucesso" });
  } catch (error) {
    console.error("Erro ao excluir tema de crônica:", error);
    return res.status(500).json({ error: "Erro interno no servidor" });
  }
};
