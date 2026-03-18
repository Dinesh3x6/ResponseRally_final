import { Router } from 'express';
import healthRoutes from './health';
import compareRoutes from './compare';

const router = Router();

router.use('/health', healthRoutes);
router.use('/api', compareRoutes);

export default router;
