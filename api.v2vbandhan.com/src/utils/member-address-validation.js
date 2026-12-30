const privacy=['interest','private','premium'];
const visas=['citizen','pr','work','student','dependent','other'];
export function normalizeFamilyAddresses(d){
 if(!d.address_version)return d;
 d.address_version=Number(d.address_version)>=2?2:1;
 d.ancestral_same=[true,1,'1'].includes(d.ancestral_same)?1:0;
 if(d.ancestral_same&&Array.isArray(d.addresses))d.addresses=d.addresses.filter(a=>a.kind!=='ancestral');
 return d;
}
export function familyAddressError(d){
 if(!['india','nri'].includes(d.residence_type))return 'Select family residence type';
 if(d.residence_type==='india'&&!['village','town','city'].includes(d.locality_type))return 'Select locality type';
 if(!Array.isArray(d.addresses))return 'Family addresses are required';
 const kinds=d.ancestral_same?['permanent','working']:['permanent','working','ancestral'];
 if(d.addresses.length!==kinds.length||new Set(d.addresses.map(a=>a.kind)).size!==kinds.length||!d.addresses.every(a=>kinds.includes(a.kind)))return 'Invalid family address kinds';
 for(const a of d.addresses){
  if(a.kind==='working'){if(!d.same_address)for(const f of ['line1','country','state','city','postal_code'])if(!String(a[f]??'').trim())return `working address: ${f} is required`;continue;}
  const fields=d.residence_type==='india'?['line1','country','state','city','postal_code','district',...(d.address_version>=2?['pin_location_id','office_name']:['block','sub_district',...(d.locality_type==='village'?['village']:[])])]:['country','state','city','visa_status'];
  for(const f of fields)if(!String(a[f]??'').trim())return `${a.kind} address: ${f.replaceAll('_',' ')} is required`;
  if(!privacy.includes(a.privacy))return 'Invalid address privacy condition';
  if(d.residence_type==='india'&&!/^[1-9]\d{5}$/.test(String(a.postal_code)))return 'Enter a valid six-digit Indian PIN code';
  if(d.residence_type==='nri'&&!visas.includes(a.visa_status))return 'Invalid residency / visa status';
 }
 return null;
}
