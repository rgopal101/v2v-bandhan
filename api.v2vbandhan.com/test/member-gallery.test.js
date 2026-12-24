import {test,before,after,mock} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,rm,readFile} from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import sharp from 'sharp';
import express from 'express';
import jwt from 'jsonwebtoken';
import {pool} from '../src/db.js';
process.env.MEMBER_IMAGE_DIR=await mkdtemp(path.join(os.tmpdir(),'member-gallery-test-'));
const {default:admin}=await import('../src/routes/admin.js');
const {publicContent}=await import('../src/controllers/member-gallery.js');
const {asyncHandler}=await import('../src/utils/http.js');
const {validatedImage}=await import('../src/utils/member-images.js');
let images=[],next=1,visibility='public',server,base,headers;
const events=[];
async function execute(sql,args=[]){
 if(sql.startsWith('SELECT id,full_name'))return[[{id:7,full_name:'Admin'}]];
 if(sql.includes('FROM tbl_perm'))return[[{name:'Master Admin',idtp:1,del:0}]];
 if(sql.startsWith('SELECT id,profile_photo'))return[[{id:12,photo_privacy:visibility,status:'Active',del:0}]];
 if(sql.startsWith('SELECT id FROM tbl_member WHERE'))return Number(args[0])===12?[[{id:12}]]:[[]];
 if(sql.startsWith('SELECT COUNT(*)'))return[[{total:images.length,last_order:images.length?Math.max(...images.map(i=>i.display_order)):-1,has_main:images.some(i=>i.is_featured)?1:0}]];
 if(sql.startsWith('SELECT image_path'))return[images.filter(i=>i.is_featured)];
 if(sql.startsWith('SELECT g.filename'))return[images.filter(i=>i.filename===args[1])];
 if(sql.startsWith('SELECT')&&sql.includes('tbl_member_gallery'))return[sql.includes('AND id=?')?images.filter(i=>Number(args[1])===i.id):[...images].sort((a,b)=>a.display_order-b.display_order)];
 if(sql.startsWith('INSERT INTO tbl_member_gallery')){images.push({id:next++,member_id:12,image_name:args[1],image_path:args[2],filename:args[3],storage_kind:args[4],is_featured:args[5],display_order:args[6]});return[{insertId:next-1}];}
 if(sql.startsWith('DELETE FROM tbl_member_gallery'))images=images.filter(i=>i.id!==Number(args[1]));
 if(sql.startsWith('UPDATE tbl_member_gallery SET is_featured=0'))images.forEach(i=>i.is_featured=0);
 if(sql.startsWith('UPDATE tbl_member_gallery SET is_featured=1'))images.filter(i=>i.id===Number(args[1])).forEach(i=>i.is_featured=1);
 if(sql.startsWith('UPDATE tbl_member_gallery SET display_order'))images.filter(i=>i.id===Number(args[2])).forEach(i=>i.display_order=args[0]);
 if(sql.startsWith('UPDATE tbl_member_gallery SET image_name'))images.filter(i=>i.id===Number(args[4])).forEach(i=>Object.assign(i,{image_name:args[0],image_path:args[1],filename:args[2],storage_kind:'managed'}));
 return[{affectedRows:1}];
}
mock.method(pool,'execute',execute);
mock.method(pool,'getConnection',async()=>({execute,beginTransaction:async()=>events.push('begin'),commit:async()=>events.push('commit'),rollback:async()=>events.push('rollback'),release:()=>{}}));
before(async()=>{process.env.JWT_SECRET='isolated-gallery-test';const app=express();app.use(express.json());app.use('/api/admin',admin);app.get('/api/public/member-images/:id/:filename',asyncHandler(publicContent));app.use((e,req,res,next)=>res.status(e.status||500).json({success:false,message:e.message}));server=app.listen(0,'127.0.0.1');await new Promise(r=>server.once('listening',r));base=`http://127.0.0.1:${server.address().port}/api`;headers={Authorization:`Bearer ${jwt.sign({id:7,role:'master_admin'},process.env.JWT_SECRET)}`};});
after(async()=>{server.closeAllConnections();await new Promise(r=>server.close(r));await rm(process.env.MEMBER_IMAGE_DIR,{recursive:true,force:true});});
async function png(){return sharp({create:{width:400,height:400,channels:3,background:'#4338ca'}}).png().toBuffer();}
async function upload(name='photo.png',buffer,mime='image/png',imageId){const data=new FormData();data.append(imageId?'image':'images',new Blob([buffer||await png()],{type:mime}),name);return fetch(`${base}/admin/members/12/gallery${imageId?`/${imageId}`:''}`,{method:imageId?'PUT':'POST',headers,body:data});}
test('gallery APIs require a current admin and deny member tokens',async()=>{assert.equal((await fetch(`${base}/admin/members/12/gallery`)).status,401);const member={Authorization:`Bearer ${jwt.sign({id:7,role:'member'},process.env.JWT_SECRET)}`};assert.equal((await fetch(`${base}/admin/members/12/gallery`,{headers:member})).status,403);});
test('decoded image validation rejects disguised, oversized, and undersized images',async()=>{
 await assert.rejects(validatedImage({originalname:'photo.png',mimetype:'image/png',buffer:Buffer.from('<?php echo 1;?>')}),/Invalid/);
 await assert.rejects(validatedImage({originalname:'photo.png',mimetype:'image/png',buffer:Buffer.alloc(5242881)}),/size limit/);
 const small=await sharp({create:{width:100,height:100,channels:3,background:'white'}}).png().toBuffer();
 await assert.rejects(validatedImage({originalname:'photo.png',mimetype:'image/png',buffer:small}),/dimensions/);
 const jpeg=await sharp(await png()).jpeg().toBuffer();await assert.rejects(validatedImage({originalname:'photo.png',mimetype:'image/png',buffer:jpeg}),/does not match/);
});
test('uploads append unique decoded images and feature only one; replacement preserves the record',async()=>{
 events.length=0;assert.equal((await upload('first.png')).status,200);assert.equal((await upload('second.png')).status,200);assert.equal(images.length,2);assert.equal(images.filter(i=>i.is_featured).length,1);assert.notEqual(images[0].filename,images[1].filename);assert.deepEqual(events,['begin','commit','begin','commit']);
 const file=await readFile(path.join(process.env.MEMBER_IMAGE_DIR,'12',images[0].filename));assert.equal((await sharp(file).metadata()).format,'webp');
 const change=await fetch(`${base}/admin/members/12/gallery/2/featured`,{method:'PATCH',headers});assert.equal(change.status,200);assert.equal(images[0].is_featured,0);assert.equal(images[1].is_featured,1);
 const old=images[1].filename;assert.equal((await upload('edited.png',undefined,'image/png',2)).status,200);assert.equal(images.length,2);assert.equal(images[1].is_featured,1);assert.notEqual(images[1].filename,old);
});
test('public retrieval respects photo privacy and rejects path-like member IDs',async()=>{
 const url=`${base}/public/member-images/12/${images[0].filename}`;assert.equal((await fetch(url)).status,200);visibility='private';assert.equal((await fetch(url)).status,404);visibility='public';
 assert.equal((await fetch(`${base}/public/member-images/12oops/${images[0].filename}`)).status,404);
 assert.equal((await fetch(`${base}/admin/members/12/gallery/content/${images[0].filename}`,{headers})).status,200);
});
test('invalid files and foreign gallery records cannot change existing images',async()=>{
 assert.equal((await upload('document.pdf',Buffer.from('document'),'application/pdf')).status,400);
 assert.equal((await fetch(`${base}/admin/members/12/gallery/999/featured`,{method:'PATCH',headers})).status,404);
 assert.equal(images.length,2);
});
test('reorder requires all owned images; deleting the main image assigns a remaining image',async()=>{
 let r=await fetch(`${base}/admin/members/12/gallery/order`,{method:'PUT',headers:{...headers,'Content-Type':'application/json'},body:JSON.stringify({ids:[2,1]})});assert.equal(r.status,200);assert.equal(images[1].display_order,0);
 r=await fetch(`${base}/admin/members/12/gallery/order`,{method:'PUT',headers:{...headers,'Content-Type':'application/json'},body:JSON.stringify({ids:[1,1]})});assert.equal(r.status,400);
 assert.equal((await fetch(`${base}/admin/members/12/gallery/2`,{method:'DELETE',headers})).status,200);assert.equal(images.length,1);assert.equal(images[0].is_featured,1);
});
