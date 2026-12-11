import { Router } from 'express';
import { authenticate } from '../../middleware/authMiddleware';
import { BookingsController } from './bookings.controller';

const router = Router();

router.use(authenticate);

router.get('/me', BookingsController.listMine);
router.post('/:id/cancel', BookingsController.cancel);

export default router;