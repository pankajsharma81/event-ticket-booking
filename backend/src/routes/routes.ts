import { Router } from 'express';
import { sendSuccess } from '../shared/utils/apiResponse';

const router = Router();

router.get('/health', (_req, res) => {
    sendSuccess(res, { timestamp: new Date().toISOString() }, 'OK');
});

export default router;