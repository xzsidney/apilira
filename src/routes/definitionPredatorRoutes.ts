import { Router } from 'express';
import {
  createDefinitionPredator,
  getAllDefinitionPredators,
  getDefinitionPredatorById,
  updateDefinitionPredator,
  deleteDefinitionPredator
} from '../controllers/definitionPredatorController';
import { authMiddleware, requireRole } from '../middlewares/authMiddleware';

const router = Router();

// Todas as rotas exigem autenticação
router.use(authMiddleware);

router.post('/', requireRole('MESTRE', 'ADMIN'), createDefinitionPredator);
router.get('/', getAllDefinitionPredators);
router.get('/:id', getDefinitionPredatorById);
router.put('/:id', requireRole('MESTRE', 'ADMIN'), updateDefinitionPredator);
router.delete('/:id', requireRole('MESTRE', 'ADMIN'), deleteDefinitionPredator);

export default router;
