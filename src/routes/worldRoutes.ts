import { Router } from 'express';
import { authMiddleware } from '../middlewares/authMiddleware';
import {
  getWerewolfCatalog,
  getHunterCatalog,
  getMageCatalog,
  getLocationPopulation,
} from '../controllers/populationController';
import {
  getWorldNews,
  getWorldDistrictsState,
} from '../controllers/WorldDirectorController';

const router = Router();

// Catálogos canônicos WoD (leitura pública)
router.get('/catalogs/werewolf', getWerewolfCatalog);
router.get('/catalogs/hunter', getHunterCatalog);
router.get('/catalogs/mage', getMageCatalog);

// Mundo Vivo — População do Bairro (autenticado)
router.get('/locations/:locationId/population', authMiddleware, getLocationPopulation);

// World Director — Feed de Notícias & Estado dos Distritos (autenticado)
router.get('/news', authMiddleware, getWorldNews);
router.get('/districts-state', authMiddleware, getWorldDistrictsState);

export default router;
