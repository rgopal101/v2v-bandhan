import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { MemberGallery, MemberMainPhoto } from "@/components/admin/member-gallery";
import type { GalleryHandle } from "@/components/admin/member-gallery";
import { MemberGalleryView } from "@/components/admin/member-gallery-view";
import type { FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Swal from "sweetalert2";
import { AdminField, AdminForm } from "@/components/admin/form-controls";
import { AdminRecordList, DEFAULT_ADMIN_PAGE_SIZE } from "@/components/admin/record-list";
import type { AdminColumn, AdminRecord } from "@/components/admin/record-list";
import { AdminRecordView } from "@/components/admin/record-view";
import { listMembers, createMember, updateMember, deleteMember, memberDropdowns, memberLocations, memberOptions, getMember } from "@/services/members";
import { clearCommunity, emptyDetails, memberDetailErrors, restoreDetails, synchronizedDetails } from '@/lib/member-details';
import { CommunityFields, EducationSection, MemberSection, OccupationSection, WorkingAddress, preparedDetails } from '@/components/admin/member-detail-sections';
import { MemberAddressSection } from "@/components/admin/member-address-section";
import type { MemberChoice } from "@/services/members";

type Mode = "list" | "add";
type FormState = Record<string, string>;

const emptyForm: FormState = {"highest_education": "", "employed_in": "", "occupation": "", "annual_income": "", "first_name": "", "last_name": "", "date_of_birth": "", "gender": "", "profile_created_by": "", "email": "", "mobile_no": "", "marital_status": "", "mother_tongue": "", "religion": "", "caste": "", "country_living_in": "", "state_living_in": "", "city_living_in": "", "address": "", "about_profile": "", "profile_photo": "", "status": "Active", "featured": "0"};
const columns: AdminColumn[] = [{key:"main_image",label:"Photo",render:row=><MemberMainPhoto row={row}/>}, {"key": "first_name", "label": "First name"}, {"key": "last_name", "label": "Last name"}, {"key": "email", "label": "Email"}, {"key": "mobile_no", "label": "Mobile"}, {"key": "status", "label": "Status"}, {"key": "featured", "label": "Featured"},{ key: "added_by_name", label: "Added by" },];
const detailFields: AdminColumn[] = [
  ...columns,
  { key: "id", label: "Member ID" },
  { key: "id_user", label: "User ID" },
  { key: "date_of_birth", label: "Date of birth" },
  { key: "gender", label: "Gender" },
  { key: "profile_created_by", label: "Profile created by" },

  // Religion & Community
  { key: "marital_status", label: "Marital status" },
  { key: "mother_tongue", label: "Mother tongue" },
  { key: "religion", label: "Religion" },
  { key: "caste", label: "Caste" },
  { key: "sub_caste", label: "Sub caste" },
  { key: "willing_to_marry_other_caste", label: "Willing to marry other caste" },

  // Education
  { key: "highest_education", label: "Highest education" },
  { key: "additional_degree", label: "Additional degree" },

  // Occupation & Income
  { key: "employed_in", label: "Employed in" },
  { key: "occupation", label: "Occupation" },
  { key: "annual_income", label: "Annual income" },
  { key: "family_income", label: "Family income" },

  // Family Details
  { key: "father_name", label: "Father name" },
  { key: "mother_name", label: "Mother name" },
  { key: "fathers_occupation", label: "Father's occupation" },
  { key: "mothers_occupation", label: "Mother's occupation" },
  { key: "no_of_brothers", label: "Number of brothers" },
  { key: "no_of_married_brothers", label: "Married brothers" },
  { key: "no_of_sisters", label: "Number of sisters" },
  { key: "no_of_married_sisters", label: "Married sisters" },
  { key: "family_status", label: "Family status" },

  // Address
  { key: "address", label: "Address" },
{ key: "country_living_in_name", label: "Country Living In" },
{ key: "state_living_in_name", label: "State Living In" },
{ key: "city_living_in_name", label: "City Living In" },

  // Lifestyle
  { key: "diet", label: "Diet" },
  { key: "smoking_habits", label: "Smoking habits" },
  { key: "drinking_habits", label: "Drinking habits" },

  // Physical Details
  { key: "height", label: "Height" },
  { key: "weight", label: "Weight" },
  { key: "body_type", label: "Body type" },
  { key: "complexion", label: "Complexion" },
  { key: "physical_status", label: "Physical status" },

  // Birth & Horoscope
  { key: "birth_time", label: "Birth time" },
  { key: "birth_place", label: "Birth place" },
  { key: "dosh_type", label: "Dosh type" },

  // Profile
  { key: "about_profile", label: "About profile" },
  { key: "profile_photo", label: "Profile photo" },
  { key: "gallery_photos", label: "Gallery photos" },
  { key: "photo_privacy", label: "Photo privacy" },

  // Account
  { key: "del", label: "Deleted" },
  { key: "created_at", label: "Created at" },
  { key: "updated_at", label: "Updated at" },
];
export default function AdminMembersPage({ mode = "list" }: { mode?: Mode }) {
  const queryClient = useQueryClient();
  const galleryRef = useRef<GalleryHandle>(null);
  const [galleryBusy, setGalleryBusy] = useState(false);
  const [params, setParams] = useSearchParams();
  const tabs = ["Personal Information", "Religion & Community", "Address", "Education", "Occupation", "Photos & Gallery"];
  const activeTab = Math.max(0, Math.min(5, Number(params.get("tab")) || 0));
  function selectTab(index: number) { setParams(previous => { const next = new URLSearchParams(previous); next.set("tab", String(index)); return next; }, {replace:true}); }

  const variant = 'members';
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [editorOpen, setEditorOpen] = useState(mode === "add");
  const [editing, setEditing] = useState<AdminRecord | null>(null);
  const [viewing, setViewing] = useState<AdminRecord | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [formError, setFormError] = useState("");
  const [details, setDetails] = useState(emptyDetails);
  const [fieldErrors, setFieldErrors] = useState<Record<string,string>>({});
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailsReady, setDetailsReady] = useState(true);
  const options = useQuery({queryKey:['admin-member-options'],queryFn:memberOptions,enabled:editorOpen,retry:false});
  const dropdowns = useQuery({ queryKey: ["admin-member-dropdowns"], queryFn: memberDropdowns, enabled: editorOpen, staleTime: 300000, retry: false });
  const states = useQuery({ queryKey: ["admin-member-states", form.country_living_in], queryFn: () => memberLocations("state", form.country_living_in), enabled: editorOpen && !!form.country_living_in, staleTime: 300000, retry: false });
  const cities = useQuery({ queryKey: ["admin-member-cities", form.state_living_in], queryFn: () => memberLocations("city", form.state_living_in), enabled: editorOpen && !!form.state_living_in, staleTime: 300000, retry: false });
  const choices = (rows?: MemberChoice[]) => (rows ?? []).map(row => ({ value: String(row.id), label: row.name }));

  const religionName = (options.data?.religion || dropdownsReligion()).find(r=>String(r.id)===form.religion)?.name || '';
  function dropdownsReligion() {return dropdowns.data?.religion || [];}
  const permanent = details.addresses.find(a=>a.kind==='permanent')!;
  const detailProps = {details,setDetails:(next:typeof details)=>{
    if(next.caste_text!==details.caste_text) setField('caste',options.data?.caste?.some(c=>String(c.id)===next.caste_text)?next.caste_text:'');
    setDetails(next);
  },options:options.data||{},religionName,errors:fieldErrors,countries:dropdownsCountries(),loading:options.isFetching};
  function dropdownsCountries() {return dropdowns.data?.countries||[];}


  useEffect(() => {
    setPage(1); setSearch(""); setAppliedSearch(""); setEditing(null); setDetailsReady(true);
    setForm(emptyForm); setDetails(emptyDetails()); setFieldErrors({}); setFormError(""); setEditorOpen(mode === "add");
  }, [mode]);


  const records = useQuery({
    queryKey: ["admin-members", variant, page, appliedSearch],
    queryFn: () => listMembers({ search: appliedSearch, page, limit: DEFAULT_ADMIN_PAGE_SIZE }),
  });

  const save = useMutation({
    mutationFn: async () => {
      if(detailLoading || !detailsReady) throw new Error('Wait for member details to load');
      if(options.isError || !options.data) throw new Error('Load member choices before saving. Deploy the updated member API if unavailable.');
      const addresses = details.addresses;
      const prepared = preparedDetails({...details,addresses});
      const errors = memberDetailErrors(prepared,form.religion);
      if(!form.first_name.trim()) errors.first_name="First name is required.";
      if(form.email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errors.email="Enter a valid email address.";
      setFieldErrors(errors);
      if(Object.keys(errors).length) {
        const key=Object.keys(errors)[0];
        selectTab(key.startsWith('permanent.')||key.startsWith('working.')||key.startsWith('ancestral.')||key==='locality_type'||key==='residence_type'?2:key.startsWith('education')?3:key.startsWith('occupation')?4:key==='religion'?1:0);
        throw new Error('Please complete the highlighted fields.');
      }
      const {profile_photo: _legacyPhoto, ...fields} = form;
      const payload = {...fields, ...(!editing ? {id_user: 0} : {}), address:permanent.line1, country_living_in:permanent.country,state_living_in:permanent.state,city_living_in:permanent.city, details:prepared};
      if (!form.first_name.trim()) throw new Error('First name is required');
      if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) throw new Error('Enter a valid email address');
      const result = editing ? await updateMember(editing.id, payload) : await createMember(payload);
      const id = editing?.id || (result.data as {id:number}).id;
      try { await galleryRef.current?.flush(id); }
      catch(error) { setEditing({id}); selectTab(5); throw new Error(`Member saved, but some images did not upload. Retry Save record to upload the remaining images. ${error instanceof Error?error.message:''}`); }
      return result;
    },
    onSuccess: async () => {
      setEditorOpen(false); setEditing(null); setForm(emptyForm); setDetails(emptyDetails()); setFieldErrors({}); setFormError("");
      await queryClient.invalidateQueries({ queryKey: ["admin-members"] });
      await Swal.fire({ icon: "success", title: "Record saved", timer: 1000, showConfirmButton: false });
    },
    onError: error => setFormError(error instanceof Error ? error.message : "Save failed"),
  });

  const remove = useMutation({
    mutationFn: async (id: string | number) => deleteMember(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin-members"] }),
    onError: error => Swal.fire({ icon: "error", title: "Delete failed", text: error instanceof Error ? error.message : "Request failed" }),
  });

  function setField(field: string, value: string) { setForm(current => ({ ...current, [field]: value })); }
  function openAdd() { setDetailsReady(true); setDetails(emptyDetails()); setFieldErrors({}); setEditing(null); setForm(emptyForm); setFormError(""); selectTab(0); setEditorOpen(true); }
  async function openEdit(row: AdminRecord) {
    selectTab(0); setEditing(row); setFormError(""); setFieldErrors({}); setEditorOpen(true); setDetailLoading(true); setDetailsReady(false);
    try {
      const loaded = await queryClient.fetchQuery({queryKey:['admin-member-detail',row.id],queryFn:()=>getMember(row.id),staleTime:0});
      const record=loaded.data;
      setForm(Object.fromEntries(Object.keys(emptyForm).map(key => [key, String(record[key] ?? "")])));
      const restored=restoreDetails(record.details);
      if(!restored.addresses.find(a=>a.kind==='permanent')?.line1) restored.addresses=restored.addresses.map(a=>a.kind==='permanent'?{...a,line1:String(record.address||'')}:a);
      restored.addresses=restored.addresses.map(a=>a.kind==='permanent'?{...a,country:a.country||String(record.country_living_in||''),state:a.state||String(record.state_living_in||''),city:a.city||String(record.city_living_in||'')}:a);
      if(!restored.caste_text&&record.caste) restored.caste_text=String(record.caste);
      setDetails(restored); setDetailsReady(true);
    } catch(error) {setFormError(error instanceof Error?error.message:'Could not load member details');}
    finally {setDetailLoading(false);}
  }
  async function confirmDelete(row: AdminRecord) {
    const answer = await Swal.fire({ icon: "warning", title: "Delete this record?", showCancelButton: true, confirmButtonText: "Delete" });
    if (answer.isConfirmed) remove.mutate(row.id);
  }

  const editor = editorOpen ? <AdminForm noValidate title={editing ? "Edit record" : mode === 'add' ? 'Add Member' : 'Members List'} saving={save.isPending||detailLoading||galleryBusy} error={formError} onCancel={() => { setEditorOpen(false); setEditing(null); }} onSubmit={(event: FormEvent) => { event.preventDefault(); save.mutate(); }}>
      <div role="tablist" aria-label="Member form sections" className="col-span-full flex flex-wrap gap-1 border-b border-border pb-3">
        {tabs.map((tab,index)=><button key={tab} type="button" role="tab" id={`member-tab-${index}`} aria-selected={activeTab===index} aria-controls={`member-panel-${index}`} tabIndex={activeTab===index?0:-1} onKeyDown={event=>{if(['ArrowRight','ArrowLeft','Home','End'].includes(event.key)){event.preventDefault();const next=event.key==='Home'?0:event.key==='End'?5:(index+(event.key==='ArrowRight'?1:5))%6;selectTab(next);document.getElementById(`member-tab-${next}`)?.focus();}}} onClick={()=>selectTab(index)} className={`rounded-sm px-3 py-2 text-xs font-semibold transition-colors ${activeTab===index?'bg-primary text-primary-foreground':'text-muted-foreground hover:bg-muted'}`}>{tab}</button>)}
      </div>
      {detailLoading && <p role="status" className="col-span-full text-sm">Loading member details…</p>}
      {options.isError && <p role="alert" className="col-span-full text-sm text-destructive">Could not load member options. Upload the updated API and complete member setup. <button type="button" className="underline" onClick={()=>void options.refetch()}>Retry member options</button></p>}
            <div role="tabpanel" id="member-panel-0" aria-labelledby="member-tab-0" hidden={activeTab!==0} className="col-span-full space-y-3">
<MemberSection title="Personal Information" description="Member identity and contact information.">
      <AdminField label="First name" value={form.first_name} onChange={value => setField("first_name", value)} required error={fieldErrors.first_name}/>
      <AdminField label="Last name" value={form.last_name} onChange={value => setField("last_name", value)}/>
      <AdminField label="Date of birth" value={form.date_of_birth} onChange={value => setField("date_of_birth", value)} type="date"/>
      {(dropdowns.isError || states.isError || cities.isError) && <div role="alert" className="md:col-span-2 text-sm text-destructive">Could not load dropdown choices. Existing values are preserved. <button type="button" className="underline" onClick={() => { void dropdowns.refetch(); if (form.country_living_in) void states.refetch(); if (form.state_living_in) void cities.refetch(); }}>Retry choices</button></div>}
      <AdminField label="Gender" value={form.gender} onChange={value => setField("gender", value)} options={choices(dropdowns.data?.gender)} disabled={dropdowns.isFetching} placeholder={dropdowns.isFetching ? "Loading choices…" : undefined}/>
      <AdminField label="Profile created by" value={form.profile_created_by} onChange={value => setField("profile_created_by", value)} options={choices(dropdowns.data?.profile_created_by)} disabled={dropdowns.isFetching}/>
      
      <AdminField label="Email" value={form.email} onChange={value => setField("email", value)} type="email" error={fieldErrors.email}/>
      <AdminField label="Mobile number" value={form.mobile_no} onChange={value => setField("mobile_no", value)}/>
      </MemberSection>
<MemberSection title="Profile & Account Visibility" description="Preserve profile information and visibility settings.">
      <AdminField label="About profile" value={form.about_profile} onChange={value => setField("about_profile", value)} type="textarea"/>
      

      <AdminField label="Status" value={form.status} onChange={value => setField("status", value)} options={["Active", "Inactive", "Blocked"]}/>
      <div className="text-xs font-semibold text-foreground">
        <span id="member-featured-label">Featured</span>
        <div className="mt-1 flex h-9 items-center gap-3">
          <button type="button" role="switch" aria-labelledby="member-featured-label" aria-checked={form.featured === "1"} onClick={() => setField("featured", form.featured === "1" ? "0" : "1")} className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border border-transparent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ${form.featured === "1" ? "bg-primary" : "bg-muted-foreground/30"}`}>
            <span aria-hidden="true" className={`h-5 w-5 rounded-full bg-white shadow-sm transition-transform ${form.featured === "1" ? "translate-x-5" : "translate-x-0"}`}/>
          </button>
          <span className="font-normal text-muted-foreground">{form.featured === "1" ? "On" : "Off"}</span>
        </div>
      </div>
      </MemberSection>

      </div>
      <div role="tabpanel" id="member-panel-1" aria-labelledby="member-tab-1" hidden={activeTab!==1} className="col-span-full space-y-3">
<MemberSection title="Religion & Community Details" description="Religion is required. All community details are optional / अन्य विवरण वैकल्पिक हैं.">
      <AdminField label="Marital status" value={form.marital_status} onChange={value => setField("marital_status", value)} options={choices(dropdowns.data?.marital_status)} disabled={dropdowns.isFetching}/>
      <AdminField label="Mother tongue" value={form.mother_tongue} onChange={value => setField("mother_tongue", value)} options={choices(dropdowns.data?.mother_tongue)} disabled={dropdowns.isFetching}/>
      <AdminField label="Religion" value={form.religion} onChange={value => {setForm(current=>({...current,religion:value,caste:'',sub_caste:''}));setDetails(clearCommunity(details));}} options={choices(options.data?.religion||dropdowns.data?.religion)} disabled={options.isFetching} required error={fieldErrors.religion}/>
      <CommunityFields {...detailProps}/>
      </MemberSection>
      <MemberSection title="Horoscope Details" description="Keep registration simple. Detailed astrology integration is planned for Phase 2.">
      <AdminField label="क्या कुंडली मिलान आवश्यक है? / Is Kundli Milan Required?" value={details.kundli_required?'1':'0'} onChange={v=>setDetails({...details,kundli_required:v==='1'})} options={[{value:'1',label:'हाँ / Yes'},{value:'0',label:'नहीं / No'}]} info="Technical horoscope details are not required / तकनीकी कुंडली जानकारी आवश्यक नहीं है."/>
      {details.kundli_required&&<p className="col-span-full border-l-2 border-primary bg-muted/40 p-3 text-xs">Kundli matching requested. No technical horoscope information is needed now / अभी तकनीकी जानकारी भरना आवश्यक नहीं है.</p>}
      </MemberSection>
      
      </div>
      <div role="tabpanel" id="member-panel-2" aria-labelledby="member-tab-2" hidden={activeTab!==2} className="col-span-full space-y-3">
<MemberAddressSection {...detailProps} loading={dropdowns.isFetching}/>
      <WorkingAddress {...detailProps}/>
      
      </div>
      <div role="tabpanel" id="member-panel-3" aria-labelledby="member-tab-3" hidden={activeTab!==3} className="col-span-full space-y-3">
<MemberSection title="Education Overview" description="Education levels use their own tag group, separate from Religion and course choices.">
      <AdminField label="Highest Education" value={form.highest_education} onChange={v=>setField('highest_education',v)} options={choices([...(options.data?.education_level||[]),...(options.data?.course_degree?.filter(c=>String(c.id)===form.highest_education)||[])])} disabled={options.isFetching}/>
      </MemberSection>
      <EducationSection {...detailProps}/>

      </div>
      <div role="tabpanel" id="member-panel-4" aria-labelledby="member-tab-4" hidden={activeTab!==4} className="col-span-full space-y-3">
      <OccupationSection {...detailProps}/>
      <MemberSection title="Existing Employment Information" description="Existing occupation and income values remain available without changing their original mappings.">
      <AdminField label="Existing occupation" value={form.occupation} onChange={v=>setField('occupation',v)} options={choices(dropdowns.data?.profession)}/>
      <AdminField label="Employed in" value={form.employed_in} onChange={v=>setField('employed_in',v)} options={choices(options.data?.employed_in)}/>
      <AdminField label="Annual income" value={form.annual_income} onChange={v=>setField('annual_income',v)}/>
      </MemberSection>
      
      </div>
      <div role="tabpanel" id="member-panel-5" aria-labelledby="member-tab-5" hidden={activeTab!==5} className="col-span-full">
        <MemberGallery ref={galleryRef} memberId={editing?.id} disabled={save.isPending||detailLoading} onBusy={setGalleryBusy}/>
      </div>
  </AdminForm> : undefined;

  return <>
    <AdminRecordList
      title={mode === 'add' ? 'Add Member' : 'Members List'} description={'Manage member identity, contact, location, and profile visibility.'} columns={columns}
      rows={records.data?.data ?? []} loading={records.isFetching} error={records.error instanceof Error ? records.error.message : ""}
      search={search} onSearchChange={setSearch} onSearch={(event: FormEvent) => { event.preventDefault(); setPage(1); setAppliedSearch(search); }}
      onRefresh={() => { void records.refetch(); }} pagination={records.data?.pagination ?? { page, limit: DEFAULT_ADMIN_PAGE_SIZE, total: 0, pages: 1 }}
      onPageChange={setPage} onView={setViewing} onEdit={openEdit}
      onDelete={confirmDelete}
      onAdd={openAdd}
      editor={editor}
    />
    {viewing && <AdminRecordView title={mode === 'add' ? 'Add Member' : 'Members List'} record={viewing} fields={detailFields} onClose={() => setViewing(null)}><MemberGalleryView memberId={viewing.id}/></AdminRecordView>}
  </>;
}
