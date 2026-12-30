import { Router } from 'express';
import * as controller from '../controllers/members.js';
import { asyncHandler } from '../utils/http.js';
import gallery from './member-gallery.js';
import pincodes from './india-pincodes.js';
import { imageLimits } from '../utils/member-images.js';
import { ok } from '../utils/http.js';

const router = Router();
router.get('/', asyncHandler(controller.list));
router.get('/gallery-config', (req,res)=>ok(res,imageLimits));
router.use('/pincodes',pincodes);
router.get('/options', asyncHandler(controller.options));
router.use('/:id/gallery', gallery);
router.get('/:id', asyncHandler(controller.view));
router.post('/', asyncHandler(controller.create));
router.put('/:id', asyncHandler(controller.update));
router.delete('/:id', asyncHandler(controller.remove));
export default router;
