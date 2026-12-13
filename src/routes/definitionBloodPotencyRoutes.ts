import { Router } from 'express';
import {
  createDefinitionBloodPotency,
  getAllDefinitionBloodPotencies,
  getDefinitionBloodPotencyById,
  updateDefinitionBloodPotency,
  deleteDefinitionBloodPotency
} from '../controllers/definitionBloodPotencyController';
import { authMiddleware, requireRole } from '../middlewares/authMiddleware';

const router = Router();

// Todas as rotas exigem autenticação
router.use(authMiddleware);

router.post('/', requireRole('MESTRE', 'ADMIN'), createDefinitionBloodPotency);
router.get('/', getAllDefinitionBloodPotencies);
router.get('/:id', getDefinitionBloodPotencyById);
router.put('/:id', requireRole('MESTRE', 'ADMIN'), updateDefinitionBloodPotency);
router.delete('/:id', requireRole('MESTRE', 'ADMIN'), deleteDefinitionBloodPotency);

export default router;
