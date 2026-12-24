import {Router} from 'express';
import {list} from '../controllers/member-addresses.js';
import {asyncHandler} from '../utils/http.js';
const router=Router();router.get('/:profileId',asyncHandler(list));export default router;
