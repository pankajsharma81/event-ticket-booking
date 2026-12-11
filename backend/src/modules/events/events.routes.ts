import { Router } from 'express';
import { authenticate, requireRole } from '../../middleware/authMiddleware';
import { EventsController } from './events.controller';

const router = Router();

router.use(authenticate);

router.get('/', EventsController.list);
router.get('/search', EventsController.search);

router.post('/', requireRole('ADMIN'), EventsController.create);
router.put('/:id', requireRole('ADMIN'), EventsController.update);
router.delete('/:id', requireRole('ADMIN'), EventsController.remove);

export default router;