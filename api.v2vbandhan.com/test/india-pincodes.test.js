import {test,mock,before,after} from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import jwt from 'jsonwebtoken';
import {pool} from '../src/db.js';
import admin from '../src/routes/admin.js';
import {applyPinLocations} from '../src/utils/pincode-validation.js';
import {pinRecord,preflightPinTables,checkPinLocationLinks} from '../src/utils/pincode-import.js';
function locationConnection({countries=[{id:101}],states=[{id:2,name:'Delhi'}],bad=[],total=1,other=0}={}){
 const queries=[];
 return {queries,execute:async(sql,args)=>{
 queries.push({sql,args});
 assert.match(sql,/^SELECT /); // The diagnostic must never write or change tables.
 if(sql.includes('LOWER(TRIM(name))'))return [countries];
 if(sql.startsWith('SELECT id,name'))return [states];
 if(sql.includes('other_total'))return [[{other_total:other}]];
 if(sql.includes('LEFT JOIN'))return [bad];
 if(sql.includes('COUNT(*)'))return [[{total}]];
 throw Error(`Unexpected query: ${sql}`);
 }};
}
test('location preflight is read-only and uses the existing India ID',async()=>{
 const conn=locationConnection();assert.deepEqual(await checkPinLocationLinks(conn),{countryId:101,states:[{id:2,name:'Delhi'}],otherConflicts:0});
 assert.deepEqual(conn.queries[1].args,[101]);
 const blocking=conn.queries.find(q=>q.sql.includes('LEFT JOIN'));const sql=blocking.sql;
 assert.match(sql,/c.country_id=\? OR s.country_id=\?/);assert.deepEqual(blocking.args,[101,101]);
 assert.match(sql,/s.country_id IS NULL/);assert.match(sql,/s.country_id<>c.country_id/);
});
test('a broken city outside India is reported but does not stop the Indian PIN setup',async()=>{
 const conn=locationConnection({other:1});const result=await checkPinLocationLinks(conn);
 assert.equal(result.otherConflicts,1);assert.equal(result.countryId,101);
 const count=conn.queries.find(q=>q.sql.includes('other_total'));
 assert.match(count.sql,/c.country_id<>\?/);assert.deepEqual(count.args,[101,101]);
});
test('missing or duplicate India and missing states produce separate actionable errors',async()=>{
 for(const countries of [[],[{id:101},{id:102}]])await assert.rejects(()=>checkPinLocationLinks(locationConnection({countries})),new RegExp(`found ${countries.length}`));
 await assert.rejects(()=>checkPinLocationLinks(locationConnection({states:[]})),/No states reference India country ID 101/);
});
test('conflicting city links report exact IDs and preserve the safety stop',async()=>{
 for(const problem of ['missing state','missing country','state/city country mismatch']){
 const conn=locationConnection({bad:[{city_id:7,city_name:'Example city',state_id:99,country_id:101,state_country_id:null,problem}]});
 await assert.rejects(()=>checkPinLocationLinks(conn),error=>{
 assert.match(error.message,/city_id=7/);assert.match(error.message,/state_id=99/);
 assert.match(error.message,/city_country_id=101/);assert.match(error.message,/state_country_id=NULL/);
 assert.ok(error.message.includes(problem));assert.match(error.message,/No city or member rows changed/);return true;
 });assert.equal(conn.queries.length,3);
 }
});
test('empty cities stop import without suggesting an overwrite',async()=>{
 await assert.rejects(()=>checkPinLocationLinks(locationConnection({total:0})),/City table is empty/);
});
const office={id:5,pincode:'110001',office_name:'Office A',district_name:'New Delhi',state_name:'Delhi',state_id:2,city_id:null,village_name:null,block_name:null,sub_district_name:null};
test('PIN import keeps strings and matches existing state IDs without inventing geography',()=>{const row=pinRecord({Pincode:'110001',OfficeName:'Office A',StateName:'DELHI',District:'New Delhi'},[{id:2,name:'Delhi'}]);assert.equal(row.pincode,'110001');assert.equal(row.state_id,2);assert.equal(row.block_name,null);assert.equal(row.city_id,null);assert.equal(pinRecord({Pincode:'123',OfficeName:'Office'},[]),null);assert.equal(pinRecord({Pincode:'110001',OfficeName:'Office',StateName:'Delhi'},[{id:2,name:'Delhi'},{id:3,name:'Delhi'}]).state_id,null);});
test('equivalent PIN table blocks duplicate creation',async()=>{const conn={execute:async sql=>sql==='SHOW TABLES'?[[{table:'postal_locations'}]]:[[{Field:'pincode'}]]};await assert.rejects(()=>preflightPinTables(conn),/explicit mapping/);});
function details(){return {address_version:2,residence_type:'india',same_address:1,addresses:[{kind:'permanent',postal_code:'110001',pin_location_id:'5',state:'2',city:'3',district:'Fake district'},{kind:'working',id:10}]};}
test('server uses canonical PIN location and synchronizes working without losing its ID',async()=>{const d=details();assert.equal(await applyPinLocations(d,async()=>office),null);assert.equal(d.addresses[0].district,'New Delhi');assert.equal(d.addresses[0].block,'');assert.equal(d.addresses[1].id,10);assert.equal(d.addresses[1].office_name,'Office A');});
test('server rejects missing selections, foreign PINs and state mismatches',async()=>{for(const [changes,lookup,pattern] of [[{pin_location_id:''},async()=>office,/select/],[{},async()=>null,/does not match/],[{state:'9'},async()=>office,/state/]]){const d=details();Object.assign(d.addresses[0],changes);assert.match(await applyPinLocations(d,lookup),pattern);}});
test('NRI and legacy saved addresses do not acquire Indian PIN restrictions',async()=>{for(const d of [{...details(),residence_type:'nri'},{...details(),address_version:1}])assert.equal(await applyPinLocations(d,async()=>{throw Error('Unexpected lookup');}),null);});
let server,base,secret;
const queries=[];
mock.method(pool,'execute',async(sql,args=[])=>{queries.push({sql,args});if(sql.startsWith('SELECT id,full_name'))return[[{id:1,full_name:'Admin'}]];if(sql.includes('FROM tbl_perm'))return[[{name:'Master Admin',idtp:1,del:0}]];if(sql.includes('FROM tbl_india_pincode'))return[[office,{...office,id:6,office_name:'Office B'}]];return[[]];});
before(async()=>{secret=process.env.JWT_SECRET;process.env.JWT_SECRET='isolated-pin-tests-only';const app=express();app.use('/api/admin',admin);server=app.listen(0,'127.0.0.1');await new Promise(r=>server.once('listening',r));base=`http://127.0.0.1:${server.address().port}/api/admin/members/pincodes`;});
after(async()=>{server.closeAllConnections();await new Promise(r=>server.close(r));if(secret===undefined)delete process.env.JWT_SECRET;else process.env.JWT_SECRET=secret;});
test('PIN search is authenticated, rejects member tokens and returns every matching office',async()=>{assert.equal((await fetch(`${base}?pincode=110001`)).status,401);const bearer=role=>({Authorization:`Bearer ${jwt.sign({id:1,role},process.env.JWT_SECRET)}`});assert.equal((await fetch(`${base}?pincode=110001`,{headers:bearer('member')})).status,403);assert.equal((await fetch(`${base}?pincode=123`,{headers:bearer('master_admin')})).status,400);const r=await fetch(`${base}?pincode=110001`,{headers:bearer('master_admin')});assert.equal(r.status,200);assert.equal((await r.json()).data.length,2);assert.ok(queries.some(q=>q.args[0]==='110001'&&!/LIMIT 1/.test(q.sql)));});
