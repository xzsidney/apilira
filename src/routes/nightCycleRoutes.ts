import { Router } from 'express';
import { 
  getNightStatus, 
  calculateTransit, 
  awakenNewNight, 
  takeShelter, 
  applySunDamage,
  returnToHaven,
  bookHotelRoom,
  sewerRatHunt,
  travelToDistrict,
  healCharacter
} from '../controllers/NightCycleController';
import { authMiddleware } from '../middlewares/authMiddleware';

const router = Router();

router.get('/:characterId/status', authMiddleware, getNightStatus);
router.post('/transit', calculateTransit);
router.post('/:characterId/travel', authMiddleware, travelToDistrict);
router.post('/:characterId/awaken', authMiddleware, awakenNewNight);
router.post('/:characterId/shelter', authMiddleware, takeShelter);
router.post('/:characterId/sun-damage', authMiddleware, applySunDamage);
router.post('/:characterId/return-haven', authMiddleware, returnToHaven);
router.post('/:characterId/hotel/book', authMiddleware, bookHotelRoom);
router.post('/:characterId/sewer/hunt', authMiddleware, sewerRatHunt);
router.post('/:characterId/heal', authMiddleware, healCharacter);

export default router;
