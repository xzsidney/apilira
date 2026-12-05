"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const definitionActionController_1 = require("../controllers/definitionActionController");
const authMiddleware_1 = require("../middlewares/authMiddleware");
const router = (0, express_1.Router)();
// Leitura e busca por verbo/sinônimo: qualquer usuário autenticado
router.use(authMiddleware_1.authMiddleware);
router.get('/', definitionActionController_1.getAllDefinitionActions);
router.get('/:idOrSlug', definitionActionController_1.getDefinitionActionByIdOrSlug);
// Escrita (CRUD administrativo): apenas MESTRE ou ADMIN
router.post('/', (0, authMiddleware_1.requireRole)('MESTRE', 'ADMIN'), definitionActionController_1.createDefinitionAction);
router.put('/:idOrSlug', (0, authMiddleware_1.requireRole)('MESTRE', 'ADMIN'), definitionActionController_1.updateDefinitionAction);
router.patch('/:idOrSlug', (0, authMiddleware_1.requireRole)('MESTRE', 'ADMIN'), definitionActionController_1.updateDefinitionAction);
router.delete('/:idOrSlug', (0, authMiddleware_1.requireRole)('MESTRE', 'ADMIN'), definitionActionController_1.deleteDefinitionAction);
exports.default = router;
