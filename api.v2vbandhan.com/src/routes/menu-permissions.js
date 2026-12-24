import { Router } from 'express';
import * as controller from '../controllers/menu-permissions.js';
import { asyncHandler } from '../utils/http.js';

const router = Router();
router.get('/', asyncHandler(controller.list));
router.get('/:id', asyncHandler(controller.view));
router.post('/', asyncHandler(controller.create));
router.put('/:id', asyncHandler(controller.update));
router.delete('/:id', asyncHandler(controller.remove));
export default router;
