import { Router } from 'express';
import {
  getAllDefinitionActions,
  getDefinitionActionByIdOrSlug,
  createDefinitionAction,
  updateDefinitionAction,
  deleteDefinitionAction,
} from '../controllers/definitionActionController';
import { authMiddleware, requireRole } from '../middlewares/authMiddleware';

const router = Router();

// Leitura e busca por verbo/sinônimo: qualquer usuário autenticado
router.use(authMiddleware);

router.get('/', getAllDefinitionActions);
router.get('/:idOrSlug', getDefinitionActionByIdOrSlug);

// Escrita (CRUD administrativo): apenas MESTRE ou ADMIN
router.post('/', requireRole('MESTRE', 'ADMIN'), createDefinitionAction);
router.put('/:idOrSlug', requireRole('MESTRE', 'ADMIN'), updateDefinitionAction);
router.patch('/:idOrSlug', requireRole('MESTRE', 'ADMIN'), updateDefinitionAction);
router.delete('/:idOrSlug', requireRole('MESTRE', 'ADMIN'), deleteDefinitionAction);

export default router;
