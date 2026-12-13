import { Router } from 'express';
import {
  createDefinitionResonance,
  getAllDefinitionResonances,
  getDefinitionResonanceById,
  updateDefinitionResonance,
  deleteDefinitionResonance
} from '../controllers/definitionResonanceController';
import { authMiddleware, requireRole } from '../middlewares/authMiddleware';

const router = Router();

// Todas as rotas exigem autenticação
router.use(authMiddleware);

router.post('/', requireRole('MESTRE', 'ADMIN'), createDefinitionResonance);
router.get('/', getAllDefinitionResonances);
router.get('/:id', getDefinitionResonanceById);
router.put('/:id', requireRole('MESTRE', 'ADMIN'), updateDefinitionResonance);
router.delete('/:id', requireRole('MESTRE', 'ADMIN'), deleteDefinitionResonance);

export default router;
