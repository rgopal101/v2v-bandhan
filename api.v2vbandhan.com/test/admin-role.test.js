import {test} from 'node:test';
import assert from 'node:assert/strict';
import {roleFromTags} from '../src/utils/admin-role.js';
test('roles use active position tags, not old education IDs',()=>{
 assert.equal(roleFromTags([{name:'Master Admin',idtp:1,del:0}]),'master_admin');
 assert.equal(roleFromTags([{name:'Admin',idtp:1,del:0}]),'admin');
 assert.equal(roleFromTags([{id:115,name:'M Sc',idtp:8,del:0}]),'staff');
 assert.equal(roleFromTags([{name:'Master Admin',idtp:1,del:1}]),'staff');
});
