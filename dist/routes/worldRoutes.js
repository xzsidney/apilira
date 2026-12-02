"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const authMiddleware_1 = require("../middlewares/authMiddleware");
const populationController_1 = require("../controllers/populationController");
const router = (0, express_1.Router)();
// Catálogos canônicos WoD (leitura pública)
router.get('/catalogs/werewolf', populationController_1.getWerewolfCatalog);
router.get('/catalogs/hunter', populationController_1.getHunterCatalog);
router.get('/catalogs/mage', populationController_1.getMageCatalog);
// Mundo Vivo — População do Bairro (autenticado)
router.get('/locations/:locationId/population', authMiddleware_1.authMiddleware, populationController_1.getLocationPopulation);
exports.default = router;
