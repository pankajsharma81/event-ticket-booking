import { Router } from 'express';
import { sendSuccess } from '../shared/utils/apiResponse';
import authRoutes from '../modules/auth/auth.routes';
import eventsRoutes from '../modules/events/events.routes';

const router = Router();

router.get('/health', (_req, res) => {
    sendSuccess(res, { timestamp: new Date().toISOString() }, 'OK');
});

router.use('/auth', authRoutes);
router.use('/events', eventsRoutes);

export default router;