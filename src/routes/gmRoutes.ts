import { Router, Response } from "express";
import { authMiddleware, requireRole, AuthenticatedRequest } from "../middlewares/authMiddleware";
import { User } from "../models";

const router = Router();

// Todas as rotas deste módulo exigem autenticação e as roles MESTRE ou ADMIN
router.use(authMiddleware, requireRole("MESTRE", "ADMIN"));

/**
 * @swagger
 * /api/gm/status:
 *   get:
 *     summary: Verifica status e permissão do Mestre
 *     tags: [GM]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Acesso autorizado ao Painel do Mestre
 *       401:
 *         description: Não autenticado
 *       403:
 *         description: Não autorizado (Apenas MESTRE)
 */
router.get("/status", async (req: AuthenticatedRequest, res: Response) => {
  try {
    const user = await User.findByPk(req.userId, {
      attributes: ["id", "name", "email", "role", "createdAt"]
    });

    if (!user) {
      return res.status(404).json({ error: "Usuário não encontrado" });
    }

    return res.status(200).json({
      status: "online",
      message: "Bem-vindo ao Painel do Mestre",
      master: user
    });
  } catch (error) {
    console.error("Erro ao verificar status do GM:", error);
    return res.status(500).json({ error: "Erro interno no servidor" });
  }
});

// ==================== AVENTURAS SOLO (LIVRO-JOGO) ====================
import {
  listAdventures,
  getAdventureDetail,
  createAdventure,
  updateAdventure,
  deleteAdventure,
  createNode,
  updateNode,
  deleteNode,
  createChoice,
  updateChoice,
  deleteChoice,
  listThemes,
  createTheme,
  updateTheme,
  deleteTheme,
  getGmOverview,
  getPlayersOverview,
  grantPlayerLocation,
  getCompendiumNpcs,
  getCompendiumLocations,
  updateCompendiumLocation,
  getCompendiumEquipments
} from "../controllers/GmStoryController";

// Overview & Monitor
router.get("/dashboard/overview", getGmOverview);
router.get("/players", getPlayersOverview);
router.post("/players/:characterId/locations", grantPlayerLocation);

// Compêndio Canônico
router.get("/compendium/npcs", getCompendiumNpcs);
router.get("/compendium/locations", getCompendiumLocations);
router.put("/compendium/locations/:id", updateCompendiumLocation);
router.get("/compendium/equipments", getCompendiumEquipments);

router.get("/story/adventures", listAdventures);
router.get("/story/adventures/:id", getAdventureDetail);
router.post("/story/adventures", createAdventure);
router.put("/story/adventures/:id", updateAdventure);
router.delete("/story/adventures/:id", deleteAdventure);

router.post("/story/nodes", createNode);
router.put("/story/nodes/:id", updateNode);
router.delete("/story/nodes/:id", deleteNode);

router.post("/story/choices", createChoice);
router.put("/story/choices/:id", updateChoice);
router.delete("/story/choices/:id", deleteChoice);

router.get("/story/themes", listThemes);
router.post("/story/themes", createTheme);
router.put("/story/themes/:id", updateTheme);
router.delete("/story/themes/:id", deleteTheme);

// ==================== INCURSÕES & CAÇADAS (AFK) ====================
import {
  listMissions,
  getMissionDetail,
  createMission,
  updateMission,
  deleteMission,
  createAction,
  updateAction,
  deleteAction
} from "../controllers/GmMissionIdleController";

router.get("/missions-idle", listMissions);
router.get("/missions-idle/:id", getMissionDetail);
router.post("/missions-idle", createMission);
router.put("/missions-idle/:id", updateMission);
router.delete("/missions-idle/:id", deleteMission);

router.post("/missions-idle/:missionId/actions", createAction);
router.put("/missions-idle/actions/:actionId", updateAction);
router.delete("/missions-idle/actions/:actionId", deleteAction);

// ==================== POPULAÇÃO VIVA MULTI-ESPÉCIE ====================
import {
  listPopulation,
  getPopulationDetail,
  createPopulationEntity,
  updatePopulationEntity,
  deletePopulationEntity,
  createWorldRelationship,
  deleteWorldRelationship,
} from "../controllers/populationController";

router.get("/population", listPopulation);
router.get("/population/:species/:id", getPopulationDetail);
router.post("/population/:species", createPopulationEntity);
router.put("/population/:species/:id", updatePopulationEntity);
router.delete("/population/:species/:id", deletePopulationEntity);
router.post("/population/relationships", createWorldRelationship);
router.delete("/population/relationships/:id", deleteWorldRelationship);

// ==================== WORLD DIRECTOR (GM) ====================
import {
  gmPublishManualNews,
  gmDeleteNews,
  gmListRules,
  gmCreateRule,
  gmUpdateRule,
  gmDeleteRule,
  gmListDistrictsState,
  gmUpdateDistrictState,
  gmRunMaintenance,
} from "../controllers/WorldDirectorController";

router.post("/world-director/news", gmPublishManualNews);
router.delete("/world-director/news/:id", gmDeleteNews);
router.get("/world-director/rules", gmListRules);
router.post("/world-director/rules", gmCreateRule);
router.put("/world-director/rules/:id", gmUpdateRule);
router.delete("/world-director/rules/:id", gmDeleteRule);
router.get("/world-director/districts", gmListDistrictsState);
router.put("/world-director/districts/:districtId", gmUpdateDistrictState);
router.post("/world-director/maintenance", gmRunMaintenance);

// ==================== ARENAS MODULARES & SPRITES (GM) ====================
import {
  listArenaAssets,
  listArenas,
  createArena,
  updateArena,
  deleteArena,
  bindArenaToTarget,
  updateNpcCombatSprite,
} from "../controllers/GmArenaController";

router.get("/arenas/assets", listArenaAssets);
router.get("/arenas", listArenas);
router.post("/arenas", createArena);
router.put("/arenas/:id", updateArena);
router.delete("/arenas/:id", deleteArena);
router.patch("/arenas/bind", bindArenaToTarget);
router.patch("/arenas/npc/:species/:id/sprite", updateNpcCombatSprite);

export default router;

