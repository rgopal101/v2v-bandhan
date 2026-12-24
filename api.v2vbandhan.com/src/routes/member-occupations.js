import {Router} from 'express';
import {list} from '../controllers/member-occupations.js';
import {asyncHandler} from '../utils/http.js';
const router=Router();router.get('/:profileId',asyncHandler(list));export default router;
