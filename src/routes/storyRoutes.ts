import { Router } from 'express';
import { authMiddleware } from '../middlewares/authMiddleware';
import { 
  listAdventures, 
  listStoryThemes,
  getCharacterProgress, 
  resetAdventure, 
  processChoice 
} from '../controllers/StoryController';

const router = Router();

router.get('/themes', listStoryThemes);
router.get('/adventures', listAdventures);
router.get('/adventures/:adventureId/progress/:characterId', authMiddleware, getCharacterProgress);
router.post('/adventures/reset', authMiddleware, resetAdventure);
router.post('/adventures/choice', authMiddleware, processChoice);

export default router;
