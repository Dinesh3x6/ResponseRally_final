import { Router } from 'express';
import { validateCompareRequest } from '../middleware/validator';
import { compareController } from '../controllers/compareController';

const router = Router();

// POST /api/compare
router.post('/compare', validateCompareRequest, compareController);

export default router;
