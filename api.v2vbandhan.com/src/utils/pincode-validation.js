// Use trusted database rows, never client-provided hierarchy, for PIN-backed addresses.
export async function applyPinLocations(details,lookup){
 if(Number(details.address_version)<2||details.residence_type!=='india')return null;
 if(!Array.isArray(details.addresses))return 'Family addresses are required';
 for(const a of details.addresses.filter(a=>a.kind!=='working')){
  if(!/^[1-9]\d{5}$/.test(String(a.postal_code||''))||!/^\d+$/.test(String(a.pin_location_id||'')))return `${a.kind} address: select a post office for the PIN code`;
  const row=await lookup(a.pin_location_id,String(a.postal_code));
  if(!row)return `${a.kind} address: selected post office does not match the PIN code`;
  if(!row.state_id)return `${a.kind} address: directory state has not been matched to an existing state`;
  if(String(a.state)!==String(row.state_id))return `${a.kind} address: state does not match selected PIN location`;
  if(row.city_id&&String(a.city)!==String(row.city_id))return `${a.kind} address: city does not match selected PIN location`;
  Object.assign(a,{office_name:row.office_name,village:row.village_name||String(a.village||''),district:row.district_name,block:row.block_name||String(a.block||''),sub_district:row.sub_district_name||String(a.sub_district||'')});
 }
 if(details.same_address){const p=details.addresses.find(a=>a.kind==='permanent'),w=details.addresses.find(a=>a.kind==='working');if(p&&w)Object.assign(w,{...p,id:w.id,kind:'working'});}
 return null;
}
