import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
export const pageImageRoot=path.resolve(process.env.PAGE_IMAGE_DIR || path.join(path.dirname(fileURLToPath(import.meta.url)), '../../uploads/pages'));
export const pageImageMaxBytes=5*1024*1024;
export const pageImageError=message=>Object.assign(new Error(message),{status:400});
export async function decodePageImage(file) {
 if(!file || !Buffer.isBuffer(file.buffer)) throw pageImageError('Choose an image');
 const expected={'image/jpeg':'jpeg','image/png':'png','image/webp':'webp'}[file.mimetype];
 if(!expected || !/\.(jpe?g|png|webp)$/i.test(file.originalname)) throw pageImageError('Only JPG, PNG and WebP images are allowed');
 if(file.buffer.length>pageImageMaxBytes) throw pageImageError('Image must be 5 MB or smaller');
 try {
  const input=sharp(file.buffer,{limitInputPixels:36000000,failOn:'warning'});
  const metadata=await input.metadata();
  if(metadata.format!==expected || (metadata.pages||1)>1) throw pageImageError('Image content does not match its format, or is animated');
  const result=await input.rotate().webp({quality:88}).toBuffer();
  if(result.length>pageImageMaxBytes) throw pageImageError('Processed image must be 5 MB or smaller');
  return result;
 } catch(error) {if(error.status) throw error; throw pageImageError('Invalid or damaged image');}
}
