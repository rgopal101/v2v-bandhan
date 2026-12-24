import { API_BASE } from '@/lib/api-base';
export type GalleryImage = { id: number; member_id: number; image_name: string; image_path: string; filename: string; storage_kind: 'managed' | 'legacy'; is_featured: number; display_order: number };
export type GalleryLimits = { maxBytes: number; minDimension: number; maxDimension: number; maxImages: number };
export const DEFAULT_GALLERY_LIMITS: GalleryLimits = {maxBytes:5*1024*1024,minDimension:200,maxDimension:6000,maxImages:20};
export function adminPageIdentity(pathname:string,search:string) {
 const params=new URLSearchParams(search);
 if(['/admin/add_member','/admin/members_list'].includes(pathname)) params.delete('tab');
 return pathname+params.toString();
}
export function photoUrl(value: unknown) {
 const path=String(value||'');
 if(path.startsWith('/api/')) return `${API_BASE.replace(/\/api$/,'')}${path}`;
 if(/^(https?:|blob:|data:)/.test(path)) return path;
 return path.startsWith('/')?path:'';
}
export function fileError(file: Pick<File,'name'|'size'|'type'>, limits: GalleryLimits) {
 if(!['image/jpeg','image/png','image/webp'].includes(file.type)||!/\.(jpe?g|png|webp)$/i.test(file.name)) return 'Only JPG, PNG and WEBP images are allowed.';
 if(file.size>limits.maxBytes) return `Each image must be ${limits.maxBytes/1024/1024} MB or smaller.`;
 return '';
}
export function dimensionError(width:number,height:number,limits:GalleryLimits) {
 return Math.min(width,height)<limits.minDimension||Math.max(width,height)>limits.maxDimension?`Image dimensions must be between ${limits.minDimension} and ${limits.maxDimension} pixels.`:'';
}
export async function inspectImage(file:File,limits:GalleryLimits) {
 const error=fileError(file,limits);if(error) throw new Error(error);
 const url=URL.createObjectURL(file);
 try {const image=await loadImage(url);const error=dimensionError(image.naturalWidth,image.naturalHeight,limits);if(error) throw new Error(error);return url;}catch(e){URL.revokeObjectURL(url);throw e;}
}
export function loadImage(url:string):Promise<HTMLImageElement> {return new Promise((resolve,reject)=>{const i=new Image();i.crossOrigin='anonymous';i.onload=()=>resolve(i);i.onerror=()=>reject(new Error('Could not read this image.'));i.src=url;});}
export async function cropImage(url:string,area:{x:number;y:number;width:number;height:number},rotation:number,name:string) {
 const image=await loadImage(url);const radians=rotation*Math.PI/180;
 const width=Math.abs(Math.cos(radians)*image.width)+Math.abs(Math.sin(radians)*image.height);
 const height=Math.abs(Math.sin(radians)*image.width)+Math.abs(Math.cos(radians)*image.height);
 const canvas=document.createElement('canvas');canvas.width=Math.ceil(width);canvas.height=Math.ceil(height);
 const ctx=canvas.getContext('2d')!;ctx.translate(width/2,height/2);ctx.rotate(radians);ctx.drawImage(image,-image.width/2,-image.height/2);
 const output=document.createElement('canvas');output.width=Math.round(area.width);output.height=Math.round(area.height);
 output.getContext('2d')!.drawImage(canvas,area.x,area.y,area.width,area.height,0,0,output.width,output.height);
 const blob=await new Promise<Blob>((resolve,reject)=>output.toBlob(b=>b?resolve(b):reject(new Error('Image editing failed.')),'image/webp',.9));
 return new File([blob],`${name.replace(/\.[^.]+$/,'')}.webp`,{type:'image/webp'});
}
