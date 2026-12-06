import { Router } from 'express';
import { authMiddleware } from '../middlewares/authMiddleware';
import {
  equipCombatDeck,
  finishCombatSession,
  getCharacterCombatSkills,
  startCombatSession,
  unlockCombatSkill,
} from '../controllers/CombatController';

const router = Router();

router.use(authMiddleware);

router.get('/skills/:characterId', getCharacterCombatSkills);
router.post('/skills/unlock', unlockCombatSkill);
router.post('/skills/equip', equipCombatDeck);
router.post('/start', startCombatSession);
router.post('/finish', finishCombatSession);

export default router;
