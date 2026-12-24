import {test,mock} from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import jwt from 'jsonwebtoken';
import {pool} from '../src/db.js';
import admin from '../src/routes/admin.js';
let role='Admin',calls=[];
mock.method(pool,'execute',async(sql,args)=>{
 calls.push({sql,args});
 if(sql.includes('FROM tbl_user')) return [[{id:7,full_name:'Test Admin'}]];
 if(sql.includes('FROM tbl_perm')) return [[{name:role,idtp:1,del:0}]];
 if(sql.includes('FROM tbl_menu WHERE')) return [[
  {id:5,name:'Manage Members',link:'#',idmenu:0,ord:1,icon:'stroke-user',del:0},
  {id:29,name:'Members List',link:'members_list.php',idmenu:5,ord:1,icon:'',del:0},
  {id:30,name:'Add Member',link:'add_member.php',idmenu:5,ord:2,icon:'',del:0}
 ]];
 if(sql.includes('FROM tbl_menuperm')) {
  assert.deepEqual(args,[7]);
  assert.match(sql,/p\.id_for=m\.utype AND p\.uf=1/);
  assert.match(sql,/t\.idtp=1 AND t\.del=0/);
  return [[{idpmenu:5,idmenu:29,uf:2}]];
 }
 throw new Error('Unexpected query');
});
test('authenticated menu endpoint returns only assigned children and rechecks revoked roles',async()=>{
 const previous=process.env.JWT_SECRET;
 process.env.JWT_SECRET='test-only-menu-signing-fixture';
 const app=express();app.use('/api/admin',admin);
 const server=app.listen(0,'127.0.0.1');
 await new Promise(resolve=>server.once('listening',resolve));
 const url=`http://127.0.0.1:${server.address().port}/api/admin/menu`;
 try {
  calls=[];
  const unauth=await fetch(url);assert.equal(unauth.status,401);assert.equal(calls.length,0);
  const token=jwt.sign({id:7,role:'admin'},process.env.JWT_SECRET,{algorithm:'HS256'});
  const headers={Authorization:`Bearer ${token}`};
  const response=await fetch(url,{headers});assert.equal(response.status,200);
  const body=await response.json();assert.equal(body.status,true);
  assert.equal(body.data[0].label,'Manage Members');assert.equal(body.data[0].to,null);
  assert.deepEqual(body.data[0].children.map(c=>c.id),[29]);
  assert.equal(body.data[0].children[0].to,'/admin/data?table=tbl_profiles&view=members');
  role='Employee';calls=[];
  const revoked=await fetch(url,{headers});assert.equal(revoked.status,403);
  assert.equal(calls.some(c=>c.sql.includes('FROM tbl_menu WHERE')),false);
 } finally {
  role='Admin';server.closeAllConnections();await new Promise(resolve=>server.close(resolve));
  if(previous===undefined) delete process.env.JWT_SECRET;else process.env.JWT_SECRET=previous;
 }
});
