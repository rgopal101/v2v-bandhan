import type { ReactNode } from 'react';
import { useQuery } from '@tanstack/react-query';
import { AdminField } from './form-controls';
import { Button } from '@/components/ui/button';
import { memberLocations } from '@/services/members';
import type { MemberOptions, MemberChoice } from '@/services/members';
import { blankAddress, courseVisible, percentage, religionKind, synchronizedDetails, toggleSameAddress } from '@/lib/member-details';
import type { MemberDetails, DetailRow } from '@/lib/member-details';
export const memberChoices=(rows?:MemberChoice[])=>(rows||[]).map(r=>({value:String(r.id),label:r.name}));
export function MemberSection({title,description,children}:{title:string;description:string;children:ReactNode}) {return <section className="col-span-full border border-border bg-card"><header className="border-b border-border bg-muted/40 px-4 py-3"><h2 className="text-sm font-semibold text-primary">{title}</h2><p className="mt-1 text-xs font-normal text-muted-foreground">{description}</p></header><div className="grid gap-x-5 gap-y-3 p-4 md:grid-cols-2">{children}</div></section>;}
type Props={details:MemberDetails;setDetails:(d:MemberDetails)=>void;options:MemberOptions;religionName:string;errors:Record<string,string>;countries:MemberChoice[];loading:boolean};
export function CommunityFields({details:d,setDetails:set,options:o,religionName}:Props) {
 const kind=religionKind(religionName);const change=(k:string,v:string)=>set({...d,[k]:v});
 const sectKey={muslim:'muslim_sect',sikh:'sikh_sect',jain:'jain_sect',christian:'christian_denomination',buddhist:'buddhist_sect'}[kind];
 return <>
 {kind==='hindu'&&<AdminField label="Varna" value={d.varna} onChange={v=>change('varna',v)} options={memberChoices(o.varna)}/>}
 {sectKey&&<AdminField label={kind==='christian'?'Denomination':'Sect'} value={d.sect} onChange={v=>change('sect',v)} options={memberChoices(o[sectKey])}/>}
 {['hindu','muslim','jain'].includes(kind)&&<AdminField label={kind==='muslim'?'Caste / Clan':kind==='jain'?'Caste / Community':'Caste / Jati'} value={d.caste_text} onChange={v=>change('caste_text',v)} options={kind==='jain'?undefined:memberChoices(o.caste)} allowCustom info="Optional / वैकल्पिक. Search or type a custom community name."/>}
 {kind==='hindu'&&<AdminField label="Sub-Caste / Upjati" value={d.sub_caste_text} onChange={v=>change('sub_caste_text',v)}/>}
 {['hindu','sikh'].includes(kind)&&<AdminField label={kind==='sikh'?'Gotra / Clan':'Gotra'} value={d.gotra} onChange={v=>change('gotra',v)} info="Optional. Leave blank if unknown / जानकारी न हो तो खाली छोड़ें."/>}
 {kind==='hindu'&&<AdminField label="Shakha / Sect" value={d.shakha} onChange={v=>change('shakha',v)}/>}
 </>;
}
export function WorkingAddress({details:d,setDetails:set,countries,errors}:Props) {
 const a=d.addresses.find(a=>a.kind==='working')||blankAddress('working');
 const states=useQuery({queryKey:['admin-working-states',a.country],queryFn:()=>memberLocations('state',a.country),enabled:!d.same_address&&!!a.country});
 const cities=useQuery({queryKey:['admin-working-cities',a.state],queryFn:()=>memberLocations('city',a.state),enabled:!d.same_address&&!!a.state});
 function change(key:string,value:string) {set({...d,addresses:d.addresses.map(row=>row.kind==='working'?{...row,[key]:value,...(key==='country'?{state:'',city:''}:key==='state'?{city:''}:{})}:row)});}
 return <MemberSection title="Working / Current Address" description="Enter a different working address only when needed.">
 <label className="col-span-full flex items-center gap-2 text-sm"><input type="checkbox" checked={d.same_address} onChange={e=>set(toggleSameAddress(d,e.target.checked))}/>Same as Permanent Address</label>
 {d.same_address?<p className="col-span-full text-xs text-muted-foreground">Working address will stay synchronized with Permanent Address.</p>:<>
 {['line1','line2','postal_code'].map(k=><AdminField key={k} label={`Working ${k==='postal_code'?'postal code':k==='line1'?'address line 1':'address line 2'}`} value={a[k]} onChange={v=>change(k,v)} required={k!=='line2'} error={errors[`working.${k}`]}/>)}
 <AdminField label="Working country" value={a.country} onChange={v=>change('country',v)} options={memberChoices(countries)} required error={errors['working.country']}/>
 <AdminField label="Working state" value={a.state} onChange={v=>change('state',v)} options={memberChoices(states.data)} disabled={!a.country||states.isFetching} required error={errors['working.state']}/>
 <AdminField label="Working city" value={a.city} onChange={v=>change('city',v)} options={memberChoices(cities.data)} disabled={!a.state||cities.isFetching} required error={errors['working.city']}/>
 {(states.isError||cities.isError)&&<p role="alert" className="col-span-full text-xs text-destructive">Could not load working locations. <button type="button" className="underline" onClick={()=>{if(a.country) void states.refetch();if(a.state) void cities.refetch();}}>Retry</button></p>}
 </>}
 </MemberSection>;
}
export function EducationSection({details:d,setDetails:set,options:o,errors,loading}:Props) {
 function change(index:number,key:string,value:string) {set({...d,education:d.education.map((r,i)=>i===index?{...r,[key]:value,...(key==='level'?{course:'',category:''}:{})}:r)});}
 return <MemberSection title="Education Details" description="Add independent qualifications. Course and university can include custom entries.">
 {d.education.map((r,i)=>{
 const level=o.education_level?.find(t=>String(t.id)===r.level)?.name||'';
 const field=(key:string,label:string,extra:Record<string,unknown>={})=><AdminField label={`${label} ${i+1}`} value={r[key]} onChange={v=>change(i,key,v)} error={errors[`education.${i}.${key}`]} {...extra}/>;
 const courses=o.course_degree?.filter(t=>!r.category||!t.idc||String(t.idc)===r.category);
 return <div key={r.id||`new-${i}`} className="col-span-full border border-border bg-muted/10 p-4"><div className="mb-3 flex items-center justify-between"><h3 className="text-sm font-semibold">Education #{i+1}</h3><Button type="button" variant="outline" size="sm" onClick={()=>set({...d,education:d.education.filter((_,j)=>i!==j)})}>Remove education {i+1}</Button></div><div className="grid gap-x-5 gap-y-3 md:grid-cols-2">
 {field('level','Education level',{options:memberChoices(o.education_level),required:true,disabled:loading})}
 {courseVisible(level)&&<>{field('category','Course category',{options:memberChoices(o.course_category)})}{field('course','Course / Degree',{options:memberChoices(courses),allowCustom:true,info:'Search for a course, or type your own if it is not listed.'})}</>}
 {field('university','Board / University',{options:[...memberChoices(o.university),{value:'__other__',label:'Other'}],allowCustom:true})}
 {r.university==='__other__'&&field('university_custom','University / board name')}
 {field('status','Education status',{options:memberChoices(o.education_status)})}
 {field('passing_year','Passing year',{options:memberChoices(o.passing_year)})}
 {field('total_marks','Total marks',{type:'number',min:0,step:'any'})}{field('obtained_marks','Obtained marks',{type:'number',min:0,step:'any'})}{field('grade','Grade')}
 <div className="text-xs font-semibold">Percentage<output aria-label={`Percentage ${i+1}`} className="mt-1 block border border-border bg-muted px-3 py-2 text-sm font-normal">{percentage(r.total_marks??'',r.obtained_marks??'')||'—'}{percentage(r.total_marks??'',r.obtained_marks??'')?'%':''}</output></div>
 </div></div>;
 })}
 <div className="col-span-full"><Button type="button" variant="outline" onClick={()=>set({...d,education:[...d.education,{level:'',course:'',category:'',university:'',status:'',passing_year:'',total_marks:'',obtained_marks:'',grade:''}]})}>Add More Education</Button></div>
 {!o.education_level?.length&&!loading&&<p className="col-span-full text-xs text-muted-foreground">No education levels configured. Add choices through Manage Tags after member setup.</p>}
 </MemberSection>;
}
export function OccupationSection({details:d,setDetails:set,options:o,loading}:Props) {
 const select=(type:string,checked:boolean)=>set({...d,occupations:checked?[...d.occupations,{type}]:d.occupations.filter(r=>r.type!==type)});
 function change(type:string,key:string,value:string) {set({...d,occupations:d.occupations.map(r=>r.type===type?{...r,[key]:value}:r)});}
 return <MemberSection title="Occupation Details" description="Select all applicable occupations. Only relevant details are shown.">
 <div className="col-span-full grid gap-2 md:grid-cols-2">{o.occupation_type?.map(t=><label key={t.id} className="flex items-center gap-2 text-sm"><input type="checkbox" disabled={loading} checked={d.occupations.some(r=>r.type===String(t.id))} onChange={e=>select(String(t.id),e.target.checked)}/>{t.name}</label>)}</div>
 {!o.occupation_type?.length&&!loading&&<p className="col-span-full text-xs text-muted-foreground">No occupation types configured. Add choices through Manage Tags after member setup.</p>}
 {d.occupations.map(r=>{const name=o.occupation_type?.find(t=>String(t.id)===r.type)?.name||`Current occupation ${r.type}`;const n=name.toLowerCase();
 const fields=n.includes('government')&&!n.includes('studying')?[['designation','Designation'],['department','Department'],['joining_date','Joining date']]:n.includes('private')?[['designation','Designation'],['joining_date','Joining date'],['organization','Company / Organization'],['income','Salary / Income']]:n.includes('business')?[['business_name','Business name'],['business_category','Business category']]:n.includes('farm')?[['land_details','Land details'],['land_ownership','Land ownership']]:[['study_details','Course / Preparation details']];
 return <div key={r.type} className="col-span-full border border-border p-4"><h3 className="mb-3 text-sm font-semibold">{name}</h3><div className="grid gap-x-5 gap-y-3 md:grid-cols-2">{fields.map(([key,label])=><AdminField key={key} label={`${label} — ${name}`} value={r[key]} onChange={v=>change(r.type,key,v)} type={key==='joining_date'?'date':'text'}/>)}<AdminField label={`Other details — ${name}`} value={r.details} onChange={v=>change(r.type,'details',v)} type="textarea"/></div></div>;
 })}
 </MemberSection>;
}
export function preparedDetails(d:MemberDetails) {const synced=synchronizedDetails(d);return {...synced,education:synced.education.map(r=>({...r,university:r.university==='__other__'?r.university_custom:r.university}))};}
