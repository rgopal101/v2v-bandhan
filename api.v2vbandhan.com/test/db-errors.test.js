import {test} from 'node:test';
import assert from 'node:assert/strict';
import {requiredFieldMessage} from '../src/utils/db-errors.js';
test('a blank required column becomes a named, fixable message',()=>{
 assert.equal(requiredFieldMessage({errno:1048,code:'ER_BAD_NULL_ERROR',sqlMessage:"Column 'id_gender' cannot be null"}),'Gender is required');
 assert.equal(requiredFieldMessage({errno:1048,sqlMessage:"Column 'first_name' cannot be null"}),'First name is required');
 assert.equal(requiredFieldMessage({code:'ER_BAD_NULL_ERROR',sqlMessage:"Column 'country_id' cannot be null"}),'Country is required');
});
test('other failures are not disguised as missing fields',()=>{
 assert.equal(requiredFieldMessage({errno:1062,code:'ER_DUP_ENTRY',sqlMessage:'Duplicate entry'}),null);
 assert.equal(requiredFieldMessage(new Error('boom')),null);
});
