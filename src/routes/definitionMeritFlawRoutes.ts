import { Router } from 'express';
import {
  createDefinitionMeritFlaw,
  getAllDefinitionMeritFlaws,
  getDefinitionMeritFlawById,
  updateDefinitionMeritFlaw,
  deleteDefinitionMeritFlaw
} from '../controllers/definitionMeritFlawController';
import { authMiddleware, requireRole } from '../middlewares/authMiddleware';

const router = Router();

// Todas as rotas exigem autenticação
router.use(authMiddleware);

router.post('/', requireRole('MESTRE', 'ADMIN'), createDefinitionMeritFlaw);
router.get('/', getAllDefinitionMeritFlaws);
router.get('/:id', getDefinitionMeritFlawById);
router.put('/:id', requireRole('MESTRE', 'ADMIN'), updateDefinitionMeritFlaw);
router.delete('/:id', requireRole('MESTRE', 'ADMIN'), deleteDefinitionMeritFlaw);

export default router;
