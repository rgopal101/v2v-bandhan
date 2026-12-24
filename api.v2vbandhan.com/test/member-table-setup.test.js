import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bindMemberTables } from '../src/utils/member-table-setup.js';
const columns=['id','id_user','first_name','last_name','email','mobile_no','date_of_birth'].map(Field=>({Field,Extra:Field==='id'?'auto_increment':''}));
function fixture({table='tbl_member_education',parent='tbl_profiles',missing=0,conflicts=0,unboundRows=0,extraKeys=[]}={}) {
 const calls=[];
 const conn={execute:async(sql)=>{
  calls.push(sql);
  if(sql.startsWith('SHOW COLUMNS'))return [columns];
  if(sql==='SHOW TABLES')return [[{Tables_in_db:table}]];
  if(sql.includes('information_schema'))return [[...(parent?[{TABLE_NAME:table,COLUMN_NAME:table==='tbl_member_gallery'?'member_id':'profile_id',CONSTRAINT_NAME:'old_fk',REFERENCED_TABLE_NAME:parent,REFERENCED_COLUMN_NAME:'id'}]:[]),...extraKeys]];
  if(sql.includes('WHERE m.id IS NULL'))return [[{total:missing}]];
  if(sql.includes('WHERE NOT'))return [[{total:conflicts}]];
  if(sql.startsWith('SELECT COUNT'))return [[{total:unboundRows}]];
  if(sql.startsWith('ALTER'))return [{}];
  throw Error('Unexpected SQL: '+sql);
 }};
 return {conn,calls};
}
test('setup rebinds verified historical ownership without changing rows',async()=>{
 const {conn,calls}=fixture();assert.equal(await bindMemberTables(conn),1);
 const alter=calls.find(sql=>sql.startsWith('ALTER'));
 assert.match(alter,/DROP FOREIGN KEY `old_fk`, ADD CONSTRAINT/);assert.match(alter,/REFERENCES tbl_member\(id\)/);
 assert.ok(calls.some(sql=>sql.includes('BINARY p.`id_user` <=> BINARY m.`id_user`')));
 assert.ok(!calls.some(sql=>/^(INSERT|UPDATE|DELETE)/.test(sql)));
});
test('setup rejects missing or conflicting member owners before any DDL',async()=>{
 for(const settings of [{missing:1},{conflicts:1},{parent:null,unboundRows:1},{parent:'unrelated_table'}]) {
  const {conn,calls}=fixture(settings);
  await assert.rejects(()=>bindMemberTables(conn),/No tables changed|no tables changed/);
  assert.ok(!calls.some(sql=>sql.startsWith('ALTER')));
 }
});
test('setup is repeatable and verifies gallery member_id separately',async()=>{
 const current=fixture({parent:'tbl_member'});assert.equal(await bindMemberTables(current.conn),0);
 const gallery=fixture({table:'tbl_member_gallery'});assert.equal(await bindMemberTables(gallery.conn),1);
 assert.ok(gallery.calls.some(sql=>sql.includes('FOREIGN KEY (`member_id`) REFERENCES tbl_member(id)')));
});