import { Router } from 'express';
import {
  createDefinitionAttribute,
  getAllDefinitionAttributes,
  getDefinitionAttributeById,
  updateDefinitionAttribute,
  deleteDefinitionAttribute
} from '../controllers/definitionAttributeController';
import { authMiddleware, requireRole } from '../middlewares/authMiddleware';

const router = Router();

// Todas as rotas de definição de atributos exigem autenticação
router.use(authMiddleware);

router.post('/', requireRole('MESTRE', 'ADMIN'), createDefinitionAttribute);
router.get('/', getAllDefinitionAttributes);
router.get('/:id', getDefinitionAttributeById);
router.put('/:id', requireRole('MESTRE', 'ADMIN'), updateDefinitionAttribute);
router.delete('/:id', requireRole('MESTRE', 'ADMIN'), deleteDefinitionAttribute);

export default router;
