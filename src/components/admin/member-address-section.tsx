import { useEffect, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { AdminField } from './form-controls';
import { MemberSection, memberChoices } from './member-detail-sections';
import { memberLocations, memberPinLocations } from '@/services/members';
import type { MemberChoice } from '@/services/members';
import type { MemberDetails } from '@/lib/member-details';
import { familyAddress, privacyChoices, visaChoices, changeAddressPin, selectAddressPin } from '@/lib/member-address';

type Props={details:MemberDetails;setDetails:(d:MemberDetails)=>void;countries:MemberChoice[];errors:Record<string,string>;loading:boolean};
function AddressFields({details:d,setDetails:set,countries,errors,kind,loading}:Props&{kind:string}){
 const a=familyAddress(d,kind);const india=countries.find(c=>c.name.trim().toLowerCase()==='india');
 const country=a.country||(d.residence_type==='india'?String(india?.id||''):'');
 const states=useQuery({queryKey:['family-states',country],queryFn:()=>memberLocations('state',country),enabled:!!country,retry:false});
 const cities=useQuery({queryKey:['family-cities',a.state],queryFn:()=>memberLocations('city',a.state),enabled:!!a.state,retry:false});
 const [pin,setPin]=useState('');
 useEffect(()=>{setPin('');if(d.residence_type!=='india'||!/^[1-9]\d{5}$/.test(a.postal_code))return;const timer=setTimeout(()=>setPin(a.postal_code),350);return()=>clearTimeout(timer);},[a.postal_code,d.residence_type]);
 const locations=useQuery({queryKey:['member-pin-locations',pin],queryFn:()=>memberPinLocations(pin),enabled:!!pin&&pin===a.postal_code&&d.residence_type==='india',retry:false});
 const rows=pin===a.postal_code?locations.data||[]:[];
 function updatePin(value:string){set({...d,address_version:2,addresses:[...d.addresses.filter(r=>r.kind!==kind),changeAddressPin(a,value)]});}
 function selectPin(value:string){const row=rows.find(r=>String(r.id)===value);if(!row)return;set({...d,address_version:2,addresses:[...d.addresses.filter(r=>r.kind!==kind),{...selectAddressPin(a,row),country:String(india?.id||'')}]});}
 function change(key:string,value:string){const next={...a,[key]:value,...(key==='country'?{state:'',city:''}:key==='state'?{city:''}:{})};set({...d,address_version:Math.max(1,d.address_version),addresses:[...d.addresses.filter(r=>r.kind!==kind),next]});}
 useEffect(()=>{if(!a.country&&india)change('country',String(india.id));},[india?.id]);
 const prefix=kind==='permanent'?'Permanent':'Ancestral';
 const field=(key:string,label:string,required=false,extra:Record<string,unknown>={})=><AdminField label={label} value={a[key]} onChange={v=>change(key,v)} required={required} error={errors[`${kind}.${key}`]} {...extra}/>;
 return <MemberSection title={kind==='permanent'?"Family's Permanent Home Address":"Family's Ancestral or Native Home Address"} description={d.residence_type==='india'?'Enter a six-digit PIN and select the correct post office. Available location details come from the directory.':'Choose the family country, state and city, then residency status.'}>
 {d.residence_type==='india'?<>
 <AdminField label={`${prefix} PIN code`} value={a.postal_code} onChange={updatePin} required error={errors[`${kind}.postal_code`]} info="Six digits. Changing the PIN clears the previous location selection."/>
 <AdminField label={`${prefix} village / post office`} value={a.pin_location_id} onChange={selectPin} options={rows.map(r=>({value:String(r.id),label:`${r.office_name} — ${r.district_name}, ${r.state_name}${r.delivery_status?` (${r.delivery_status})`:''}`}))} required disabled={!pin||pin!==a.postal_code||locations.isFetching} placeholder={locations.isFetching?'Searching post offices…':'Select a matching post office'} error={errors[`${kind}.pin_location_id`]}/>
 {locations.isFetching&&<p role="status" className="col-span-full text-xs">Searching {prefix.toLowerCase()} PIN locations…</p>}
 {pin&&pin===a.postal_code&&!locations.isFetching&&locations.isSuccess&&!rows.length&&<p role="alert" className="col-span-full text-xs text-destructive">No post offices found for this PIN. Check the PIN or installed directory; no location was selected.</p>}
 {locations.isError&&<p role="alert" className="col-span-full text-xs text-destructive">{locations.error instanceof Error?locations.error.message:'Could not load PIN locations.'} <button type="button" className="underline" onClick={()=>void locations.refetch()}>Retry {prefix.toLowerCase()} PIN search</button></p>}
 {a.pin_location_id&&!a.state&&<p role="alert" className="col-span-full text-xs text-destructive">This directory state needs matching to an existing state before this address can be saved.</p>}
 {field('line1',`${prefix} address line 1`,true)}{field('line2',`${prefix} address line 2`)}
 {d.locality_type==='village'&&field('village',`${prefix} village`,d.address_version<2,{disabled:!!rows.find(r=>String(r.id)===a.pin_location_id)?.village_name,info:'A post office is not automatically treated as a village. Enter a village only if known and absent from the source.'})}
 {field('block',`${prefix} block`,d.address_version<2,{disabled:!!rows.find(r=>String(r.id)===a.pin_location_id)?.block_name})}{field('sub_district',`${prefix} sub-district`,d.address_version<2,{disabled:!!rows.find(r=>String(r.id)===a.pin_location_id)?.sub_district_name})}{field('district',`${prefix} district`,true,{disabled:d.address_version>=2})}
 {a.pin_location_id&&<p className="col-span-full text-xs text-muted-foreground">Post office, district and matched state come from the directory. Village, block and sub-district are optional when absent from the source; postal divisions are not substituted for them.</p>}
 </>:field('area',`${prefix} area / locality`)}
 <AdminField label={`${prefix} country`} value={country} onChange={v=>change('country',v)} options={memberChoices(countries)} disabled={loading||d.residence_type==='india'} required error={errors[`${kind}.country`]}/>
 {field('state',`${prefix} state`,true,{options:memberChoices(states.data),disabled:!country||states.isFetching||(d.residence_type==='india'&&d.address_version>=2),placeholder:!country?'Select country first':states.isFetching?'Loading states…':undefined})}
 {field('city',`${prefix} city`,true,{options:memberChoices(cities.data),disabled:!a.state||cities.isFetching,placeholder:!a.state?'Select state first':cities.isFetching?'Loading cities…':undefined})}
 {(states.isFetching||cities.isFetching)&&<p role="status" className="col-span-full text-xs text-muted-foreground">Loading {prefix.toLowerCase()} locations…</p>}
 {(states.isError||cities.isError)&&<p role="alert" className="col-span-full text-xs text-destructive">Could not load locations. Existing choices are preserved. <button type="button" className="underline" onClick={()=>{if(country)void states.refetch();if(a.state)void cities.refetch();}}>Retry {prefix.toLowerCase()} locations</button></p>}
 {d.residence_type==='nri'&&field('visa_status',`${prefix} residency / visa status`,true,{options:visaChoices})}
 {field('privacy',`${prefix} Address & Contact Privacy Conditions`,true,{options:privacyChoices,info:'Full addresses stay restricted to authorized administrators. Public access is not granted without verified permission.'})}
 </MemberSection>;
}
export function MemberAddressSection(props:Props){
 const {details:d,setDetails:set,errors}=props;
 const drafts=useRef<Record<string,MemberDetails['addresses']>>({});
 function residence(value:string){drafts.current[d.residence_type]=d.addresses;const india=props.countries.find(c=>c.name.trim().toLowerCase()==='india');set({...d,address_version:Math.max(1,d.address_version),residence_type:value,addresses:drafts.current[value]||d.addresses.map(a=>value==='india'?{...a,country:String(india?.id||''),state:'',city:''}:a)});}
 return <>
 <MemberSection title="Address & Location" description="Set family residence, permanent home and ancestral roots. Switching options keeps your draft fields.">
 <fieldset className="col-span-full"><legend className="mb-2 text-xs font-semibold">Family Residence Type *</legend><div className="flex flex-wrap gap-4">{[['india','Resident in India'],['nri','NRI / Out of Country']].map(([v,label])=><label key={v} className="flex items-center gap-2 text-sm"><input type="radio" name="family-residence" checked={d.residence_type===v} onChange={()=>residence(v)}/>{label}</label>)}</div></fieldset>
 {d.residence_type==='india'&&<><fieldset className="col-span-full"><legend className="mb-2 text-xs font-semibold">Select Locality Type *</legend><div className="flex flex-wrap gap-4">{['Village','Town','City'].map(label=><label key={label} className="flex items-center gap-2 text-sm"><input type="radio" name="family-locality" checked={d.locality_type===label.toLowerCase()} onChange={()=>set({...d,address_version:Math.max(1,d.address_version),locality_type:label.toLowerCase()})}/>{label}</label>)}</div>{errors.locality_type&&<p className="mt-1 text-xs text-destructive">{errors.locality_type}</p>}</fieldset><p className="col-span-full border-l-2 border-primary bg-muted/40 p-3 text-xs">PIN search lists every matching post office. Select one explicitly; available fields fill automatically. Existing country/state/city IDs stay unchanged.</p></>}
 </MemberSection>
 <AddressFields {...props} kind="permanent"/>
 <MemberSection title="Family Ancestral or Native Roots" description="Use the permanent address as a reference, or enter a separate ancestral home.">
 <fieldset className="col-span-full"><legend className="sr-only">Family Ancestral or Native Roots</legend>{[[true,"Same as Family's Permanent Home Address"],[false,'Different Ancestral or Native Village / Hometown']].map(([v,label])=><label key={String(v)} className="mb-2 flex items-center gap-2 text-sm"><input type="radio" name="family-roots" checked={d.ancestral_same===v} onChange={()=>set({...d,address_version:Math.max(1,d.address_version),ancestral_same:v as boolean})}/>{label}</label>)}</fieldset>
 {d.ancestral_same&&<p className="col-span-full text-xs text-muted-foreground">Ancestral roots reference the permanent home and its privacy setting. No duplicate address is saved.</p>}
 </MemberSection>
 {!d.ancestral_same&&<AddressFields {...props} kind="ancestral"/>}
 </>;
}

