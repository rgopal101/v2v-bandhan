import { blankAddress } from './member-details';
import type { MemberDetails, DetailRow } from './member-details';
export const privacyChoices = [
 {value:'interest',label:'Show only when I accept Interest'},
 {value:'private',label:'Keep Completely Private – Show only with my permission'},
 {value:'premium',label:'Show to Verified / Premium Members Only'},
];
export const visaChoices = [
 {value:'citizen',label:'Citizen'}, {value:'pr',label:'Permanent Resident (PR)'},
 {value:'work',label:'Work Visa (H1B etc.)'}, {value:'student',label:'Student Visa'},
 {value:'dependent',label:'Dependent Visa'}, {value:'other',label:'Other'},
];
export function familyAddress(d:MemberDetails,kind:string):DetailRow {return d.addresses.find(a=>a.kind===kind)||blankAddress(kind);}
export function syncFamilyAddresses(d:MemberDetails):MemberDetails {
 if(!d.address_version) return d;
 const old=d.addresses.find(a=>a.kind==='ancestral');
 // Store only a reference when same: no duplicate ancestral row; preserve unrelated working address.
 return {...d,addresses:d.ancestral_same?d.addresses.filter(a=>a.kind!=='ancestral'):[...d.addresses.filter(a=>a.kind!=='ancestral'),old||blankAddress('ancestral')]};
}
export function familyAddressErrors(d:MemberDetails):Record<string,string> {
 const errors:Record<string,string>={};
 if(!['india','nri'].includes(d.residence_type))errors.residence_type='Select family residence type.';
 if(d.residence_type==='india'&&!['village','town','city'].includes(d.locality_type)) errors.locality_type='Select locality type.';
 const kinds=d.ancestral_same?['permanent']:['permanent','ancestral'];
 for(const kind of kinds){
  const a=familyAddress(d,kind);
  const required=d.residence_type==='india'?['line1','postal_code','country','state','city','district',...(d.address_version>=2?['pin_location_id','office_name']:['block','sub_district',...(d.locality_type==='village'?['village']:[])])]:['country','state','city','visa_status'];
  for(const key of required)if(!a[key]?.trim())errors[`${kind}.${key}`]='This field is required.';
  if(d.residence_type==='india'&&a.postal_code&&!/^[1-9]\d{5}$/.test(a.postal_code))errors[`${kind}.postal_code`]='Enter a valid six-digit Indian PIN code.';
  if(!privacyChoices.some(c=>c.value===a.privacy))errors[`${kind}.privacy`]='Select an address privacy condition.';
  if(d.residence_type==='nri'&&!visaChoices.some(c=>c.value===a.visa_status))errors[`${kind}.visa_status`]='Select residency / visa status.';
 }
 if(!d.same_address){const a=familyAddress(d,'working');for(const key of ['line1','country','state','city','postal_code'])if(!a[key]?.trim())errors[`working.${key}`]='This field is required.';}
 return errors;
}

export function changeAddressPin(a:DetailRow,value:string):DetailRow {return {...a,postal_code:value.replace(/\D/g,'').slice(0,6),pin_location_id:'',office_name:'',village:'',block:'',sub_district:'',district:'',state:'',city:''};}
export function selectAddressPin(a:DetailRow,row:import('@/services/members').PinLocation):DetailRow {return {...a,postal_code:row.pincode,pin_location_id:String(row.id),office_name:row.office_name,village:row.village_name||'',block:row.block_name||'',sub_district:row.sub_district_name||'',district:row.district_name,state:row.state_id?String(row.state_id):'',city:row.city_id?String(row.city_id):''};}
