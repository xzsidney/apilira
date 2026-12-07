"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const authMiddleware_1 = require("../middlewares/authMiddleware");
const models_1 = require("../models");
const router = (0, express_1.Router)();
// Todas as rotas deste módulo exigem autenticação e as roles MESTRE ou ADMIN
router.use(authMiddleware_1.authMiddleware, (0, authMiddleware_1.requireRole)("MESTRE", "ADMIN"));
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
router.get("/status", async (req, res) => {
    try {
        const user = await models_1.User.findByPk(req.userId, {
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
    }
    catch (error) {
        console.error("Erro ao verificar status do GM:", error);
        return res.status(500).json({ error: "Erro interno no servidor" });
    }
});
// ==================== AVENTURAS SOLO (LIVRO-JOGO) ====================
const GmStoryController_1 = require("../controllers/GmStoryController");
// Overview & Monitor
router.get("/dashboard/overview", GmStoryController_1.getGmOverview);
router.get("/players", GmStoryController_1.getPlayersOverview);
router.post("/players/:characterId/locations", GmStoryController_1.grantPlayerLocation);
// Compêndio Canônico
router.get("/compendium/npcs", GmStoryController_1.getCompendiumNpcs);
router.get("/compendium/locations", GmStoryController_1.getCompendiumLocations);
router.put("/compendium/locations/:id", GmStoryController_1.updateCompendiumLocation);
router.get("/compendium/equipments", GmStoryController_1.getCompendiumEquipments);
router.get("/story/adventures", GmStoryController_1.listAdventures);
router.get("/story/adventures/:id", GmStoryController_1.getAdventureDetail);
router.post("/story/adventures", GmStoryController_1.createAdventure);
router.put("/story/adventures/:id", GmStoryController_1.updateAdventure);
router.delete("/story/adventures/:id", GmStoryController_1.deleteAdventure);
router.post("/story/nodes", GmStoryController_1.createNode);
router.put("/story/nodes/:id", GmStoryController_1.updateNode);
router.delete("/story/nodes/:id", GmStoryController_1.deleteNode);
router.post("/story/choices", GmStoryController_1.createChoice);
router.put("/story/choices/:id", GmStoryController_1.updateChoice);
router.delete("/story/choices/:id", GmStoryController_1.deleteChoice);
router.get("/story/themes", GmStoryController_1.listThemes);
router.post("/story/themes", GmStoryController_1.createTheme);
router.put("/story/themes/:id", GmStoryController_1.updateTheme);
router.delete("/story/themes/:id", GmStoryController_1.deleteTheme);
// ==================== INCURSÕES & CAÇADAS (AFK) ====================
const GmMissionIdleController_1 = require("../controllers/GmMissionIdleController");
router.get("/missions-idle", GmMissionIdleController_1.listMissions);
router.get("/missions-idle/:id", GmMissionIdleController_1.getMissionDetail);
router.post("/missions-idle", GmMissionIdleController_1.createMission);
router.put("/missions-idle/:id", GmMissionIdleController_1.updateMission);
router.delete("/missions-idle/:id", GmMissionIdleController_1.deleteMission);
router.post("/missions-idle/:missionId/actions", GmMissionIdleController_1.createAction);
router.put("/missions-idle/actions/:actionId", GmMissionIdleController_1.updateAction);
router.delete("/missions-idle/actions/:actionId", GmMissionIdleController_1.deleteAction);
// ==================== POPULAÇÃO VIVA MULTI-ESPÉCIE ====================
const populationController_1 = require("../controllers/populationController");
router.get("/population", populationController_1.listPopulation);
router.get("/population/:species/:id", populationController_1.getPopulationDetail);
router.post("/population/:species", populationController_1.createPopulationEntity);
router.put("/population/:species/:id", populationController_1.updatePopulationEntity);
router.delete("/population/:species/:id", populationController_1.deletePopulationEntity);
router.post("/population/relationships", populationController_1.createWorldRelationship);
router.delete("/population/relationships/:id", populationController_1.deleteWorldRelationship);
// ==================== WORLD DIRECTOR (GM) ====================
const WorldDirectorController_1 = require("../controllers/WorldDirectorController");
router.post("/world-director/news", WorldDirectorController_1.gmPublishManualNews);
router.delete("/world-director/news/:id", WorldDirectorController_1.gmDeleteNews);
router.get("/world-director/rules", WorldDirectorController_1.gmListRules);
router.post("/world-director/rules", WorldDirectorController_1.gmCreateRule);
router.put("/world-director/rules/:id", WorldDirectorController_1.gmUpdateRule);
router.delete("/world-director/rules/:id", WorldDirectorController_1.gmDeleteRule);
router.get("/world-director/districts", WorldDirectorController_1.gmListDistrictsState);
router.put("/world-director/districts/:districtId", WorldDirectorController_1.gmUpdateDistrictState);
router.post("/world-director/maintenance", WorldDirectorController_1.gmRunMaintenance);
// ==================== ARENAS MODULARES & SPRITES (GM) ====================
const GmArenaController_1 = require("../controllers/GmArenaController");
router.get("/arenas/assets", GmArenaController_1.listArenaAssets);
router.get("/arenas", GmArenaController_1.listArenas);
router.post("/arenas", GmArenaController_1.createArena);
router.put("/arenas/:id", GmArenaController_1.updateArena);
router.delete("/arenas/:id", GmArenaController_1.deleteArena);
router.patch("/arenas/bind", GmArenaController_1.bindArenaToTarget);
router.patch("/arenas/npc/:species/:id/sprite", GmArenaController_1.updateNpcCombatSprite);
exports.default = router;
