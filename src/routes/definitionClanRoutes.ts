import { Router } from 'express';
import {
  createDefinitionClan,
  getAllDefinitionClans,
  getDefinitionClanById,
  updateDefinitionClan,
  deleteDefinitionClan
} from '../controllers/definitionClanController';
import { authMiddleware, requireRole } from '../middlewares/authMiddleware';

const router = Router();

// Todas as rotas exigem autenticação
router.use(authMiddleware);

router.post('/', requireRole('MESTRE', 'ADMIN'), createDefinitionClan);
router.get('/', getAllDefinitionClans);
router.get('/:id', getDefinitionClanById);
router.put('/:id', requireRole('MESTRE', 'ADMIN'), updateDefinitionClan);
router.delete('/:id', requireRole('MESTRE', 'ADMIN'), deleteDefinitionClan);

export default router;
