import {describe,it,expect} from 'vitest';
import {clearCommunity,courseVisible,emptyDetails,memberDetailErrors,percentage,restoreDetails,synchronizedDetails,toggleSameAddress} from '@/lib/member-details';
describe('complete member rules',()=>{
 it('clears optional community fields on religion change',()=>{expect(clearCommunity({...emptyDetails(),sect:'Sunni',gotra:'Old',caste_text:'Clan'})).toMatchObject({sect:'',gotra:'',caste_text:''});});
 it('keeps working address synchronized and clears it on unchecking',()=>{const d=emptyDetails();d.addresses[0].line1='New address';expect(synchronizedDetails(d).addresses[1].line1).toBe('New address');expect(toggleSameAddress(d,false).addresses[1].line1).toBe('');});
 it('requires religion and address fields but not optional community or line 2',()=>{const d=emptyDetails();d.address_version=0;d.addresses[0]={kind:'permanent',line1:'Home',line2:'',country:'1',state:'2',city:'3',postal_code:'12345'};expect(memberDetailErrors(d,'8')).toEqual({});expect(memberDetailErrors(d,'').religion).toBeDefined();});
 it('shows courses only for the three specified education levels',()=>{for(const n of ['Diploma','Graduate','Post Graduate'])expect(courseVisible(n)).toBe(true);for(const n of ['5th','10th','12th','Ph.D. / Higher','Uneducated'])expect(courseVisible(n)).toBe(false);});
 it('calculates percentage and rejects excessive marks',()=>{expect(percentage('500','400')).toBe('80');const d=emptyDetails();d.education=[{level:'1',total_marks:'500',obtained_marks:'600'}];expect(memberDetailErrors(d,'8')['education.0.obtained_marks']).toBeDefined();});
 it('restores independent education and occupation records',()=>{const d=restoreDetails({same_address:0,education:[{id:1,level:10},{id:2,level:11}],occupations:[{type:3},{type:4}]});expect(d.education.map(r=>r.id)).toEqual(['1','2']);expect(d.occupations).toHaveLength(2);expect(d.same_address).toBe(false);});
});
