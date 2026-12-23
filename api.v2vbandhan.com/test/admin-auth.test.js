import {test,mock} from 'node:test';
import assert from 'node:assert/strict';
import jwt from 'jsonwebtoken';
const db=await import('../src/db.js');
let position='Master Admin',deleted=false,queries=[];
mock.method(db.pool,'execute',async(sql,args)=>{
 queries.push(sql);
 if(sql.includes('FROM tbl_user')) return [deleted?[]:[{id:7,full_name:'Test Staff'}]];
 if(sql.includes('FROM tbl_perm')) return [[{name:position,idtp:1,del:0}]];
 throw new Error('Unexpected query');
});
const {authenticate,adminOnly}=await import('../src/middleware/auth.js');
const response=()=>({code:200,status(n){this.code=n;return this;},json(body){this.body=body;return this;}});
test('Admin permission revocation is reflected on the next request without a new token',async()=>{
 const req={user:{id:7,role:'master_admin'}},res=response();let allowed=false;
 await adminOnly(req,res,()=>{allowed=true;});assert.equal(allowed,true);
 position='Employee';allowed=false;await adminOnly({user:{id:7,role:'master_admin'}},res,()=>{allowed=true;});
 assert.equal(allowed,false);assert.equal(res.code,403);position='Master Admin';
});
test('Deleted staff cannot keep using an unexpired admin token',async()=>{
 deleted=true;const res=response();let allowed=false;
 await adminOnly({user:{id:7,role:'admin'}},res,()=>{allowed=true;});assert.equal(allowed,false);assert.equal(res.code,403);deleted=false;
});
test('Member tokens cannot collide with staff IDs',async()=>{
 queries=[];const res=response();await adminOnly({user:{id:7,role:'member'}},res,()=>assert.fail('must not authorize'));
 assert.equal(res.code,403);assert.equal(queries.length,0);
});
test('Missing bearer token is rejected',()=>{const res=response();authenticate({headers:{}},res,()=>assert.fail());assert.equal(res.code,401);});
test('Modified bearer token is rejected before DB access',()=>{
 // Test-only signing fixture, never a deployment credential.
 const previous=process.env.JWT_SECRET;process.env.JWT_SECRET='isolated-test-signing-fixture-not-for-deployment';
 const token=jwt.sign({id:7,role:'master_admin'},process.env.JWT_SECRET,{algorithm:'HS256'});
 const res=response();authenticate({headers:{authorization:'Bearer '+token.slice(0,-5)+'wrong'}},res,()=>assert.fail());assert.equal(res.code,401);
 if(previous===undefined) delete process.env.JWT_SECRET;else process.env.JWT_SECRET=previous;
});
