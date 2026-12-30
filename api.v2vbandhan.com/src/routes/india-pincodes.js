import {Router} from 'express';
import {asyncHandler} from '../utils/http.js';
import * as controller from '../controllers/india-pincodes.js';
const router=Router();
router.get('/',asyncHandler(controller.search));
router.get('/locations',asyncHandler(controller.search));
router.get('/villages',asyncHandler(controller.search));
router.get('/:level',asyncHandler(controller.hierarchy));
export default router;
