import { Router } from 'express';
import {
  createDefinitionDiscipline,
  getAllDefinitionDisciplines,
  getDefinitionDisciplineById,
  updateDefinitionDiscipline,
  deleteDefinitionDiscipline
} from '../controllers/definitionDisciplineController';
import { authMiddleware, requireRole } from '../middlewares/authMiddleware';

const router = Router();

// Todas as rotas exigem autenticação
router.use(authMiddleware);

router.post('/', requireRole('MESTRE', 'ADMIN'), createDefinitionDiscipline);
router.get('/', getAllDefinitionDisciplines);
router.get('/:id', getDefinitionDisciplineById);
router.put('/:id', requireRole('MESTRE', 'ADMIN'), updateDefinitionDiscipline);
router.delete('/:id', requireRole('MESTRE', 'ADMIN'), deleteDefinitionDiscipline);

export default router;
