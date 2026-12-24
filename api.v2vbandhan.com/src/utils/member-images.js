import sharp from 'sharp';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
export const imageRoot = path.resolve(process.env.MEMBER_IMAGE_DIR || path.join(path.dirname(fileURLToPath(import.meta.url)), '../../uploads/members'));
const integer = (value, fallback, min, max) => Math.min(max, Math.max(min, Number(value) || fallback));
export const imageLimits = {
 maxBytes: integer(process.env.MEMBER_IMAGE_MAX_MB, 5, 1, 20) * 1024 * 1024,
 minDimension: integer(process.env.MEMBER_IMAGE_MIN_DIMENSION, 200, 1, 2000),
 maxDimension: integer(process.env.MEMBER_IMAGE_MAX_DIMENSION, 6000, 2000, 10000),
 maxImages: integer(process.env.MEMBER_IMAGE_MAX_COUNT, 20, 1, 100),
};
export function imageError(message, status = 400) {return Object.assign(new Error(message), {status});}
export async function validatedImage(file) {
 if(!file || !Buffer.isBuffer(file.buffer)) throw imageError('Choose an image');
 if(!['image/jpeg','image/png','image/webp'].includes(file.mimetype) || !/\.(jpe?g|png|webp)$/i.test(file.originalname)) throw imageError('Only JPG, PNG and WEBP images are allowed');
 if(file.buffer.length > imageLimits.maxBytes) throw imageError('Image exceeds the configured file size limit');
 try {
  const input=sharp(file.buffer,{limitInputPixels:imageLimits.maxDimension ** 2,failOn:'warning'});
  const meta=await input.metadata();
  const expected={'image/jpeg':'jpeg','image/png':'png','image/webp':'webp'}[file.mimetype];
  if(meta.format !== expected || (meta.pages||1)>1) throw imageError('Image content does not match its format, or is animated');
  if(!meta.width||!meta.height||Math.min(meta.width,meta.height)<imageLimits.minDimension||Math.max(meta.width,meta.height)>imageLimits.maxDimension) throw imageError(`Image dimensions must be between ${imageLimits.minDimension} and ${imageLimits.maxDimension} pixels`);
  // Decode and re-encode; discard metadata and trailing executable/polyglot content.
  const buffer=await input.rotate().webp({quality:90}).toBuffer();
  if(buffer.length>imageLimits.maxBytes) throw imageError('Processed image exceeds the file size limit');
  return buffer;
 } catch(error) {if(error.status) throw error; throw imageError('Invalid or damaged image');}
}
export function galleryPath(memberId, filename) {return `/api/public/member-images/${memberId}/${filename}`;}
