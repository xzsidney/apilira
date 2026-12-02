import { Router } from 'express';
import { authMiddleware } from '../middlewares/authMiddleware';
import {
  getWerewolfCatalog,
  getHunterCatalog,
  getMageCatalog,
  getLocationPopulation,
} from '../controllers/populationController';

const router = Router();

// Catálogos canônicos WoD (leitura pública)
router.get('/catalogs/werewolf', getWerewolfCatalog);
router.get('/catalogs/hunter', getHunterCatalog);
router.get('/catalogs/mage', getMageCatalog);

// Mundo Vivo — População do Bairro (autenticado)
router.get('/locations/:locationId/population', authMiddleware, getLocationPopulation);

export default router;
