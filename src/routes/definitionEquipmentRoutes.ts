import { Router } from 'express';
import {
  createDefinitionEquipment,
  getAllDefinitionEquipments,
  getDefinitionEquipmentById,
  updateDefinitionEquipment,
  deleteDefinitionEquipment
} from '../controllers/definitionEquipmentController';
import { authMiddleware, requireRole } from '../middlewares/authMiddleware';

const router = Router();

// Todas as rotas exigem autenticação
router.use(authMiddleware);

router.post('/', requireRole('MESTRE', 'ADMIN'), createDefinitionEquipment);
router.get('/', getAllDefinitionEquipments);
router.get('/:id', getDefinitionEquipmentById);
router.put('/:id', requireRole('MESTRE', 'ADMIN'), updateDefinitionEquipment);
router.delete('/:id', requireRole('MESTRE', 'ADMIN'), deleteDefinitionEquipment);

export default router;
