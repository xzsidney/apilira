import { Router } from 'express';
import {
  createDefinitionBackground,
  getAllDefinitionBackgrounds,
  getDefinitionBackgroundById,
  updateDefinitionBackground,
  deleteDefinitionBackground
} from '../controllers/definitionBackgroundController';
import { authMiddleware, requireRole } from '../middlewares/authMiddleware';

const router = Router();

// Todas as rotas exigem autenticação
router.use(authMiddleware);

router.post('/', requireRole('MESTRE', 'ADMIN'), createDefinitionBackground);
router.get('/', getAllDefinitionBackgrounds);
router.get('/:id', getDefinitionBackgroundById);
router.put('/:id', requireRole('MESTRE', 'ADMIN'), updateDefinitionBackground);
router.delete('/:id', requireRole('MESTRE', 'ADMIN'), deleteDefinitionBackground);

export default router;
