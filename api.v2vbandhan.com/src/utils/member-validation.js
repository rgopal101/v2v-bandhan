import {normalizeFamilyAddresses, familyAddressError} from './member-address-validation.js';
export function religionKind(name='') {
 const n=name.toLowerCase();
 return ['hindu','muslim','sikh','jain','christian','buddhist','parsi'].find(k=>n.includes(k)) || (n.includes('zoroastrian')?'parsi':'other');
}
export function courseVisible(name='') {return /^(diploma|graduate|graduation|post graduate|post graduation)$/i.test(name.trim());}
export function normalizeDetails(data, options, religion) {
 const d=structuredClone(data);const kind=religionKind(religion);
 for(const key of ['varna','sect','caste_text','sub_caste_text','gotra','shakha']) {
  const allowed={varna:['hindu'],sect:['muslim','sikh','jain','christian','buddhist'],caste_text:['hindu','muslim','jain'],sub_caste_text:['hindu'],gotra:['hindu','sikh'],shakha:['hindu']}[key];
  if(!allowed.includes(kind)) d[key]=null;
 }
 d.same_address=d.same_address===true||d.same_address===1||d.same_address==='1'?1:0;
 d.kundli_required=d.kundli_required===true||d.kundli_required===1||d.kundli_required==='1'?1:0;
 if(d.addresses && d.same_address) {const p=d.addresses.find(a=>a.kind==='permanent');if(p){const old=d.addresses.find(a=>a.kind==='working');d.addresses=[p,{...p,id:old?.id,kind:'working'},...d.addresses.filter(a=>!['permanent','working'].includes(a.kind))];}}
 if(d.education) d.education=d.education.map(e=>{const level=options.education_level.find(o=>String(o.id)===String(e.level));const total=Number(e.total_marks),obtained=Number(e.obtained_marks);return {...e,course:courseVisible(level?.name)?e.course:null,category:courseVisible(level?.name)?e.category:null,percentage:e.total_marks!==''&&e.total_marks!=null&&e.obtained_marks!==''&&e.obtained_marks!=null&&total>0?Math.round(obtained/total*10000)/100:null};});
 if(d.occupations) d.occupations=d.occupations.map(o=>{
  const name=options.occupation_type.find(t=>String(t.id)===String(o.type))?.name.toLowerCase()||'';
  const fields=name.includes('government')&&!name.includes('studying')?['designation','department','joining_date','details']:name.includes('private')?['designation','joining_date','organization','income','details']:name.includes('business')?['business_name','business_category','details']:name.includes('farm')?['land_details','land_ownership','details']:['study_details','details'];
  return Object.fromEntries(Object.entries(o).filter(([k])=>['id','type',...fields].includes(k)));
 });
 return normalizeFamilyAddresses(d);
}
export function detailsError(d,options) {
 const valid=(key,value)=>!value||options[key]?.some(o=>String(o.id)===String(value));
 for(const [field,key] of [['varna','varna']]) if(!valid(key,d[field])) return `Invalid ${field} option`;
 if(d.address_version){const error=familyAddressError(d);if(error)return error;}
 else if(d.addresses) {
  if(!Array.isArray(d.addresses)||d.addresses.length!==2||new Set(d.addresses.map(a=>a.kind)).size!==2||!d.addresses.every(a=>['permanent','working'].includes(a.kind))) return 'Permanent and working addresses are required';
  for(const a of d.addresses) for(const f of ['line1','country','state','city','postal_code']) if(!String(a[f]??'').trim()) return `${a.kind} address: ${f.replaceAll('_',' ')} is required`;
 }
 for(const key of ['addresses','education','occupations']) {const ids=(d[key]||[]).filter(r=>r.id).map(r=>String(r.id));if(new Set(ids).size!==ids.length)return `Duplicate ${key} record ID`;}
 for(const key of ['education','occupations']) if(d[key] && (!Array.isArray(d[key])||d[key].length>50)) return `Invalid ${key} records`;
 for(const e of d.education||[]) {
  if(!e.level||!valid('education_level',e.level)) return 'Education level is required';
  for(const [field,key] of [['category','course_category'],['status','education_status'],['passing_year','passing_year']]) if(!valid(key,e[field])) return `Invalid education ${field}`;
  for(const field of ['total_marks','obtained_marks']) if(e[field]!==''&&e[field]!=null&&(!Number.isFinite(Number(e[field]))||Number(e[field])<0)) return 'Marks must be non-negative numbers';
  if(e.total_marks!==''&&e.total_marks!=null&&Number(e.total_marks)<=0) return 'Total marks must be greater than zero';
  if(e.obtained_marks!==''&&e.obtained_marks!=null&&e.total_marks!==''&&e.total_marks!=null&&Number(e.obtained_marks)>Number(e.total_marks)) return 'Obtained marks cannot exceed total marks';
 }
 const types=new Set();
 for(const o of d.occupations||[]) {if(!o.type||!valid('occupation_type',o.type)||types.has(String(o.type))) return 'Invalid or duplicate occupation type';types.add(String(o.type));if(o.joining_date&&!/^\d{4}-\d{2}-\d{2}$/.test(o.joining_date)) return 'Invalid joining date';}
 return null;
}
