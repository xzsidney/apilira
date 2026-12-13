import { Router } from 'express';
import {
  createDefinitionArchetype,
  getAllDefinitionArchetypes,
  getDefinitionArchetypeById,
  updateDefinitionArchetype,
  deleteDefinitionArchetype
} from '../controllers/definitionArchetypeController';
import { authMiddleware, requireRole } from '../middlewares/authMiddleware';

const router = Router();

// Todas as rotas de definição de arquétipos exigem autenticação
router.use(authMiddleware);

router.post('/', requireRole('MESTRE', 'ADMIN'), createDefinitionArchetype);
router.get('/', getAllDefinitionArchetypes);
router.get('/:id', getDefinitionArchetypeById);
router.put('/:id', requireRole('MESTRE', 'ADMIN'), updateDefinitionArchetype);
router.delete('/:id', requireRole('MESTRE', 'ADMIN'), deleteDefinitionArchetype);

export default router;
