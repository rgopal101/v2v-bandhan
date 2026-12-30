import { familyAddressErrors, syncFamilyAddresses } from './member-address';
export type DetailRow = Record<string, string>;
export type MemberDetails = { address_version: number; residence_type: string; locality_type: string; ancestral_same: boolean; varna: string; sect: string; caste_text: string; sub_caste_text: string; gotra: string; shakha: string; kundli_required: boolean; same_address: boolean; addresses: DetailRow[]; education: DetailRow[]; occupations: DetailRow[] };
export const blankAddress = (kind: string): DetailRow => ({ kind, line1: '', line2: '', country: '', state: '', city: '', postal_code: '', pin_location_id:'', office_name:'', village:'', block:'', sub_district:'', district:'', area:'', visa_status:'', privacy:'interest' });
export const emptyDetails = (): MemberDetails => ({address_version:1,residence_type:'india',locality_type:'',ancestral_same:true,varna:'',sect:'',caste_text:'',sub_caste_text:'',gotra:'',shakha:'',kundli_required:false,same_address:true,addresses:[blankAddress('permanent'),blankAddress('working')],education:[],occupations:[]});
export function restoreDetails(value: unknown): MemberDetails {
 const d=(value || {}) as Partial<MemberDetails>;
 const row=(r: Record<string,unknown>)=>Object.fromEntries(Object.entries(r).map(([k,v])=>[k,String(v??'')]));
 return {...emptyDetails(),...d,address_version:Number(d.address_version||0),ancestral_same:d.ancestral_same===undefined?true:!!Number(d.ancestral_same),kundli_required:!!Number(d.kundli_required),same_address:d.same_address===undefined?true:!!Number(d.same_address),addresses:d.addresses?.length?d.addresses.map(a=>({...blankAddress(String(a.kind)),...row(a)})):emptyDetails().addresses,education:(d.education||[]).map(row),occupations:(d.occupations||[]).map(row)};
}
export function religionKind(name='') {return ['hindu','muslim','sikh','jain','christian','buddhist','parsi'].find(k=>name.toLowerCase().includes(k)) || (name.toLowerCase().includes('zoroastrian')?'parsi':'other');}
export function clearCommunity(d: MemberDetails): MemberDetails {return {...d,varna:'',sect:'',caste_text:'',sub_caste_text:'',gotra:'',shakha:''};}
export function courseVisible(name='') {return /^(diploma|graduate|graduation|post graduate|post graduation)$/i.test(name.trim());}
export function percentage(total: string, obtained: string) {return total!==''&&obtained!==''&&Number(total)>0 ? String(Math.round(Number(obtained)/Number(total)*10000)/100) : '';}
export function synchronizedDetails(d: MemberDetails): MemberDetails {
 d=syncFamilyAddresses(d);
 if(!d.same_address) return d;
 const p=d.addresses.find(a=>a.kind==='permanent') || blankAddress('permanent');const w=d.addresses.find(a=>a.kind==='working');
 return {...d,addresses:[p,{...p,id:w?.id||'',kind:'working'},...d.addresses.filter(a=>!['permanent','working'].includes(a.kind))]};
}
export function toggleSameAddress(d: MemberDetails, checked: boolean): MemberDetails {
 return checked?synchronizedDetails({...d,same_address:true}):{...d,same_address:false,addresses:d.addresses.map(a=>a.kind==='working'?{...blankAddress('working'),id:a.id||''}:a)};
}
export function memberDetailErrors(d: MemberDetails, religion: string) {
 const errors: Record<string,string>={};if(!religion) errors.religion='Select a religion.';
 if(d.address_version) Object.assign(errors,familyAddressErrors(d));
 else for(const a of synchronizedDetails(d).addresses) for(const k of ['line1','country','state','city','postal_code']) if(!a[k]?.trim()) errors[`${a.kind}.${k}`]='This field is required.';
 d.education.forEach((e,i)=>{if(!e.level) errors[`education.${i}.level`]='Select an education level.';if(e.total_marks!==''&&e.total_marks!=null&&(!Number.isFinite(Number(e.total_marks))||Number(e.total_marks)<=0)) errors[`education.${i}.total_marks`]='Enter total marks greater than zero.';if(e.obtained_marks!==''&&e.obtained_marks!=null&&(!Number.isFinite(Number(e.obtained_marks))||Number(e.obtained_marks)<0||e.total_marks&&Number(e.obtained_marks)>Number(e.total_marks))) errors[`education.${i}.obtained_marks`]='Obtained marks must be between zero and total marks.';});
 return errors;
}
