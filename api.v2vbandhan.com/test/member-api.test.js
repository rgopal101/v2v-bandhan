import {after,before,mock,test} from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import jwt from 'jsonwebtoken';
import {pool} from '../src/db.js';
import admin from '../src/routes/admin.js';
let server,base,headers,previous;
const events=[],calls=[];
const tags=[{id:8,name:'Hindu',idc:0,tag_type:'Religion'},{id:9,name:'Muslim',idc:0,tag_type:'Religion'},{id:101,name:'Graduate',idc:0,tag_type:'EDUCATION_LEVEL'},{id:102,name:'10th',idc:0,tag_type:'EDUCATION_LEVEL'},{id:601,name:'Private Job',idc:0,tag_type:'OCCUPATION_TYPE'},{id:602,name:'Farming',idc:0,tag_type:'OCCUPATION_TYPE'}];
const execute=async(sql,args=[])=>{
 calls.push({sql,args});
 if(sql.startsWith('SELECT id,full_name'))return[[{id:7,full_name:'Admin'}]];
 if(sql.includes('FROM tbl_perm'))return[[{name:'Master Admin',idtp:1,del:0}]];
 if(sql.includes('AS tag_type'))return[tags];
 if(sql.includes('FROM tbl_india_pincode'))return[[{id:101,pincode:args[1],office_name:'Office A',district_name:'New Delhi',state_id:3,city_id:null}]];
 if(sql.startsWith('SELECT c.id'))return[[{id:5}]];
 if(sql.startsWith('SELECT id FROM tbl_member WHERE'))return[[{id:12}]];
 if(sql.startsWith('SELECT `id`')&&sql.includes('FROM tbl_member'))return[[{id:12,id_user:1,first_name:'Test',religion:8}]];
 if(sql.startsWith('SELECT'))return[[]];
 if(sql.startsWith('INSERT INTO tbl_member ('))return[{insertId:12}];
 return[{affectedRows:1,insertId:20}];
};
mock.method(pool,'execute',execute);
mock.method(pool,'getConnection',async()=>({execute,beginTransaction:async()=>events.push('begin'),commit:async()=>events.push('commit'),rollback:async()=>events.push('rollback'),release:()=>events.push('release')}));
before(async()=>{previous=process.env.JWT_SECRET;process.env.JWT_SECRET='isolated-member-api-test';const app=express();app.use(express.json());app.use('/api/admin',admin);app.use((e,req,res,next)=>res.status(e.status||500).json({success:false,message:e.message}));server=app.listen(0,'127.0.0.1');await new Promise(r=>server.once('listening',r));base=`http://127.0.0.1:${server.address().port}/api/admin`;headers={Authorization:`Bearer ${jwt.sign({id:7,role:'master_admin'},process.env.JWT_SECRET)}`,'Content-Type':'application/json'};});
after(async()=>{server.closeAllConnections();await new Promise(r=>server.close(r));if(previous===undefined)delete process.env.JWT_SECRET;else process.env.JWT_SECRET=previous;});
function input(religion=8){return {id_user:1,first_name:'Test',religion,details:{same_address:true,addresses:[{kind:'permanent',line1:'Home',country:1,state:3,city:5,postal_code:'12345'},{kind:'working',line1:'Conflicting'}],education:[{level:101,course:'Custom course',university:'Custom University',total_marks:500,obtained_marks:400},{level:102}],occupations:[{type:601,designation:'Engineer'},{type:602,land_details:'Farm'}]}};}
test('member options return dynamic, separate education and religion sources',async()=>{const r=await fetch(`${base}/members/options`,{headers});const b=await r.json();assert.equal(r.status,200);assert.equal(b.data.education_level[0].name,'Graduate');assert.equal(b.data.religion[0].name,'Hindu');tags.push({id:103,name:'New Level',idc:0,tag_type:'EDUCATION_LEVEL'});const next=await(await fetch(`${base}/members/options`,{headers})).json();assert.ok(next.data.education_level.some(t=>t.id===103));});
test('Hindu and Muslim member create save all related records in one transaction',async()=>{for(const religion of [8,9]){calls.length=0;events.length=0;const r=await fetch(`${base}/members`,{method:'POST',headers,body:JSON.stringify(input(religion))});assert.equal(r.status,200);assert.equal((await r.json()).data.id,12);assert.deepEqual(events,['begin','commit','release']);assert.equal(calls.filter(c=>c.sql.startsWith('INSERT INTO tbl_member_education')).length,2);assert.equal(calls.filter(c=>c.sql.startsWith('INSERT INTO tbl_member_occupations')).length,2);const addr=calls.filter(c=>c.sql.startsWith('INSERT INTO tbl_member_addresses'));assert.equal(addr[1].args[2],'Home');}});
test('create rejects missing religion and incomplete addresses before writing',async()=>{for(const data of [{...input(),religion:''},{...input(),details:{}}]){const r=await fetch(`${base}/members`,{method:'POST',headers,body:JSON.stringify(data)});assert.equal(r.status,400);}});
test('member details and related routes require authorization and reject absent accounts',async()=>{const r=await fetch(`${base}/member-education/12`);assert.equal(r.status,401);const valid=await fetch(`${base}/members/12`,{headers});assert.equal(valid.status,200);assert.deepEqual((await valid.json()).data.details.education,[]);});
test('ordinary member updates cannot overwrite gallery paths',async()=>{calls.length=0;const r=await fetch(`${base}/members/12`,{method:'PUT',headers,body:JSON.stringify({first_name:'Updated',profile_photo:'bad.png',gallery_photos:''})});assert.equal(r.status,200);const update=calls.find(c=>c.sql.startsWith('UPDATE tbl_member'));assert.ok(update);assert.ok(!update.sql.includes('profile_photo'));assert.ok(!update.sql.includes('gallery_photos'));});
test('new admin members use tbl_member generated IDs and always store account link zero',async()=>{
 for(const supplied of [undefined,0,999]) {
  calls.length=0;
  const data=input();delete data.id_user;if(supplied!==undefined)data.id_user=supplied;
  const response=await fetch(`${base}/members`,{method:'POST',headers,body:JSON.stringify(data)});
  assert.equal(response.status,200);assert.equal((await response.json()).data.id,12);
  const insert=calls.find(call=>call.sql.startsWith('INSERT INTO tbl_member ('));
  assert.ok(insert);
  const columns=insert.sql.match(/\(([^)]+)\)/)[1].split(',').map(field=>field.replaceAll('`',''));
  assert.equal(insert.args[columns.indexOf('id_user')],0);
  assert.ok(!columns.includes('id'));
  assert.ok(!calls.some(call=>/\btbl_profiles\b/.test(call.sql)));
 }
});
test('member edits preserve account links even if a caller sends zero',async()=>{
 calls.length=0;
 const response=await fetch(`${base}/members/12`,{method:'PUT',headers,body:JSON.stringify({first_name:'Updated',id_user:0})});
 assert.equal(response.status,200);
 const update=calls.find(call=>call.sql.startsWith('UPDATE tbl_member SET'));
 assert.ok(update);assert.ok(!update.sql.includes('id_user'));
 assert.ok(calls.some(call=>call.sql.startsWith('SELECT id FROM tbl_member')&&call.sql.includes('FOR UPDATE')));
});

test('PIN-backed member create persists office metadata in the member transaction',async()=>{
 calls.length=0;events.length=0;const data=input();Object.assign(data.details,{address_version:2,residence_type:'india',locality_type:'village',ancestral_same:1});Object.assign(data.details.addresses[0],{postal_code:'110001',pin_location_id:'101',office_name:'Wrong client office',district:'Wrong client district',privacy:'interest'});
 const r=await fetch(`${base}/members`,{method:'POST',headers,body:JSON.stringify(data)});assert.equal(r.status,200);assert.deepEqual(events,['begin','commit','release']);
 const insert=calls.find(c=>c.sql.startsWith('INSERT INTO tbl_member_addresses'));assert.ok(insert.sql.includes('pin_location_id'));assert.ok(insert.args.includes('Office A'));assert.ok(insert.args.includes('New Delhi'));assert.ok(!insert.args.includes('Wrong client district'));
});
test('new members store an empty gallery list instead of NULL',async()=>{
 calls.length=0;
 const response=await fetch(`${base}/members`,{method:'POST',headers,body:JSON.stringify(input())});
 assert.equal(response.status,200);
 const insert=calls.find(call=>call.sql.startsWith('INSERT INTO tbl_member ('));
 const columns=insert.sql.match(/\(([^)]*)\)/)[1].split(',');
 assert.equal(insert.args[columns.indexOf('`gallery_photos`')],'');
});
