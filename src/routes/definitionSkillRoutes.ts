import { Router } from 'express';
import {
  createDefinitionSkill,
  getAllDefinitionSkills,
  getDefinitionSkillById,
  updateDefinitionSkill,
  deleteDefinitionSkill
} from '../controllers/definitionSkillController';
import { authMiddleware, requireRole } from '../middlewares/authMiddleware';

const router = Router();

// Todas as rotas de definição de habilidades exigem autenticação
router.use(authMiddleware);

router.post('/', requireRole('MESTRE', 'ADMIN'), createDefinitionSkill);
router.get('/', getAllDefinitionSkills);
router.get('/:id', getDefinitionSkillById);
router.put('/:id', requireRole('MESTRE', 'ADMIN'), updateDefinitionSkill);
router.delete('/:id', requireRole('MESTRE', 'ADMIN'), deleteDefinitionSkill);

export default router;
