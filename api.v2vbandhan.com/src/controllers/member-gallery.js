import { mkdir, writeFile, unlink } from 'node:fs/promises';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import * as model from '../models/member-gallery.js';
import { imageRoot, imageLimits, validatedImage, imageError } from '../utils/member-images.js';
import { ok } from '../utils/http.js';
export async function requireMember(req,res,next) {
 try {if(!/^\d+$/.test(req.params.id)||!await model.member(req.params.id)) throw imageError('Member not found',404);next();} catch(e){next(e);}
}
export async function list(req,res) {ok(res,{images:await model.list(req.params.id),limits:imageLimits},'Gallery loaded');}
async function storedFiles(id,files) {
 const validated=await Promise.all(files.map(validatedImage));
 const dir=path.join(imageRoot,String(id));await mkdir(dir,{recursive:true});
 const result=[];
 try {
  for(const [i,buffer] of validated.entries()) {
   const filename=`${randomUUID()}.webp`; await writeFile(path.join(dir,filename),buffer,{flag:'wx'});
   result.push({filename,name:path.basename(files[i].originalname).slice(0,255)});
  }
  return result;
 } catch(e){await clean(id,result);throw e;}
}
async function clean(id,files) {await Promise.all(files.map(f=>f.storage_kind==='legacy'?Promise.resolve():unlink(path.join(imageRoot,String(id),path.basename(f.filename))).catch(()=>{})));}
export async function upload(req,res) {
 if(!req.files?.length) throw imageError('Choose images to upload');
 const index=req.body.featuredIndex===undefined?null:Number(req.body.featuredIndex);
 if(index!==null&&(!Number.isInteger(index)||index<0||index>=req.files.length)) throw imageError('Invalid featured image');
 const files=await storedFiles(req.params.id,req.files);
 try{await model.add(req.params.id,files,index);}catch(e){await clean(req.params.id,files);throw e;}
 return list(req,res);
}
export async function edit(req,res) {
 const files=await storedFiles(req.params.id,[req.file]);let old;
 try{old=await model.edit(req.params.id,req.params.imageId,files[0]);}catch(e){await clean(req.params.id,files);throw e;}
 await clean(req.params.id,[old]);return list(req,res);
}
export async function feature(req,res){await model.feature(req.params.id,req.params.imageId);return list(req,res);}
export async function remove(req,res){const old=await model.remove(req.params.id,req.params.imageId);await clean(req.params.id,[old]);return list(req,res);}
export async function reorder(req,res){await model.reorder(req.params.id,req.body.ids);return list(req,res);}
export async function content(req,res) {
 if(!/^\d+$/.test(req.params.id)) throw imageError('Image not found',404);
 if(!/^[\w-]+\.webp$/.test(req.params.filename)) throw imageError('Image not found',404);
 const record=await model.managedFile(req.params.id,req.params.filename);
 if(!record) throw imageError('Image not found',404);
 res.set('Cache-Control','private, no-store');res.type('webp');
 await new Promise((resolve,reject)=>res.sendFile(path.join(imageRoot,String(req.params.id),record.filename),e=>e?reject(imageError('Image not found',404)):resolve()));
}
export async function publicContent(req,res) {
 if(!/^\d+$/.test(req.params.id)) throw imageError('Image not found',404);
 const owner=await model.member(req.params.id);
 // Never serve private, inactive or deleted member images from a public endpoint.
 if(!owner||owner.photo_privacy!=='public'||owner.status!=='Active') throw imageError('Image not found',404);
 return content(req,res);
}
