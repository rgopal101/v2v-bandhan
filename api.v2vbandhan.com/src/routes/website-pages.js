import { Router } from 'express';
import * as controller from '../controllers/website-pages.js';
import { asyncHandler, fail } from '../utils/http.js';
import multer from 'multer';
import { pageImageMaxBytes } from '../utils/website-page-images.js';

const router = Router();
router.get('/', asyncHandler(controller.list));
const uploader=multer({storage:multer.memoryStorage(),limits:{fileSize:pageImageMaxBytes,files:1,fields:0}}).single('image');
router.post('/images',(req,res,next)=>uploader(req,res,error=>error ? fail(res,400,error.code==='LIMIT_FILE_SIZE' ? 'Image must be 5 MB or smaller' : 'Choose one JPG, PNG or WebP image') : next()),asyncHandler(controller.uploadImage));
router.param('id',(req,res,next,id)=>/^[1-9]\d*$/.test(id) ? next() : fail(res,400,'Invalid page ID'));
router.get('/:id', asyncHandler(controller.view));
router.post('/', asyncHandler(controller.create));
router.put('/:id', asyncHandler(controller.update));
router.delete('/:id', asyncHandler(controller.remove));
router.use((error,req,res,next)=>{
 if(error.code==='ER_BAD_FIELD_ERROR') return fail(res,503,'Website page fields are not installed. Run npm run setup:pages in Plesk, then retry.');
 if(error.status===400) return fail(res,400,error.message);
 next(error);
});
export default router;
