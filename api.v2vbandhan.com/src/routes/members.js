import { Router } from 'express';
import * as controller from '../controllers/members.js';
import { asyncHandler } from '../utils/http.js';

const router = Router();
router.get('/', asyncHandler(controller.list));
router.get('/options', asyncHandler(controller.options));
router.get('/:id', asyncHandler(controller.view));
router.post('/', asyncHandler(controller.create));
router.put('/:id', asyncHandler(controller.update));
router.delete('/:id', asyncHandler(controller.remove));
export default router;
