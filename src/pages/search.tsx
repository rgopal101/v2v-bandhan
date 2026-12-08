
import { useState,useEffect } from "react";
import { SiteLayout, PageHeader } from "@/components/site/SiteLayout";
import { ProfileCard, EmptyState } from "@/components/site/ProfileCard";
import { Search } from "lucide-react";
import type { Profile } from "@/data/profiles";
import { browse_profile,country as country_Api,state_city,filter_Api } from "@/api/Index";
function SearchPage() {
   const [gender, setGender] = useState("All"); // selected value
  const [religion, setReligion] = useState("All"); // selected value
  const [community, setCommunities] = useState("All"); // selected value
  const [country, setCountry] = useState("All"); // selected value
  const [education, setEducation] = useState("All"); // selected value
  const [marital, setMarital] = useState("All"); // selected value
  const [occupation, setOccupation] = useState("All"); // selected value
  const [religionOptions, setReligionOptions] = useState<any[]>([]);
  const [stateOptions, setStateOptions] = useState<any[]>([]);
const [cityOptions, setCityOptions] = useState<any[]>([]);
  const [profileData, setProfileData] = useState<Profile[]>([]);
  const [genderOptions, setGenderOptions] = useState<any[]>([]);
  const [page, setPage] = useState(1);
const [lastPage, setLastPage] = useState(1);
const [total, setTotal] = useState(0);
const [communitiesOptions, setCommunitiesOptions] = useState<any[]>([]);
const [countryOptions, setCountryOptions] = useState<any[]>([]);
const [maritalOptions, setMaritalOptions] = useState<any[]>([]);
const [educationOptions, setEduOptions] = useState<any[]>([]);
const [occupationOption, setOccuptionOptions] = useState<any[]>([]);
const [ageOptions, setAgeOptions] = useState<any>(null);;
  const [f, setF] = useState({
    gender: "All", minAge: 21, maxAge: 45, religion: "All", caste: "All",
    country: "All", state: "All", city: "", marital: "All", education: "All", occupation: "All",
  });
const fetchProfiles = async () => {
  try {
    const params = new URLSearchParams();
console.log(country)
    if (gender !== "All") params.append("gender", gender);
    if (religion !== "All") params.append("religion", religion);
    if (community !== "All") params.append("community", community);
if (country !== "All") params.append("country", country);
if (marital !== "All") params.append("marital_status", marital);
if (education !== "All") params.append("education", education);
if (occupation !== "All") params.append("occupation", occupation);

params.append("age_from", String(f.minAge));
params.append("age_to", String(f.maxAge));

if (f.state !== "All") params.append("state", f.state);
if (f.city.trim()) params.append("city", f.city);
console.log(genderOptions)
    const res = await fetch(`${browse_profile}?${params.toString()}&page=${page}&limit=12`);
    const data = await res.json();
    setProfileData(data.profiles || []);
      setPage(data.pagination?.current_page || 1);
    setLastPage(data.pagination?.total_pages || 1);
    setTotal(data.pagination?.total_records || 0);
  } catch (err) {
    console.error(err);
  }
};
useEffect(() => {
  fetchProfiles();
}, [
  gender,
  religion,
  community,
  country,
  marital,
  education,
  occupation,
  f.minAge,
  f.maxAge,
  f.state,
  f.city,
  page,
]);
useEffect(() => {
  const getData = async () => {
    try {
      const [
        filterRes,
       countryRes,

      ] = await Promise.all([
        fetch(`${filter_Api}`),
        fetch(country_Api),
      ]);
 
      const filterData = await filterRes.json();
      const countryData = await countryRes.json();

      setGenderOptions(filterData.data?.gender || []);
      setReligionOptions(filterData.data?.religion || []);
      setMaritalOptions(filterData.data?.marital_status || []);
      setCommunitiesOptions(filterData.data?.caste || []);
      setOccuptionOptions(filterData.data?.profession || []);
      setAgeOptions(filterData.data?.age_range || null);
      setCountryOptions(countryData.data || []);
      setEduOptions(filterData.data?.education || []);
 
    } catch (err) {
      console.error("API Error:", err);
    }
  };
  getData();
}, []); 
useEffect(() => {
  const getStates = async () => {
    if (country === "All") {
      setStateOptions([]);
      set("state", "All");
      set("city", "");
      return;
    }

    try {
      const res = await fetch(
        `${state_city}?type=state&country_id=${country}`
      );

      const data = await res.json();

      setStateOptions(data.data || []);
      set("state", "All");
      set("city", "");
    } catch (err) {
      console.log(err);
    }
  };

  getStates();
}, [country]);

useEffect(() => {
  const getCities = async () => {
    if (f.state === "All") {
      setCityOptions([]);
      set("city", "");
      return;
    }

    try {
      const res = await fetch(
        `${state_city}?type=city&state_id=${f.state}`
      );

      const data = await res.json();

      setCityOptions(data.data || []);
      set("city", "");
    } catch (err) {
      console.log(err);
    }
  };

  getCities();
}, [f.state]);
  useEffect(() => {
  if (ageOptions && !Array.isArray(ageOptions) && Number.isFinite(Number(ageOptions.min_age)) && Number.isFinite(Number(ageOptions.max_age))) {
    setF((prev) => ({
      ...prev,
      minAge: Number(ageOptions.min_age),
      maxAge: Number(ageOptions.max_age),
    }));
  }
}, [ageOptions]);

  const set = (k: string, v: any) => setF((s) => ({ ...s, [k]: v }));

  return (
    <SiteLayout>
      <PageHeader title="Advanced Search" subtitle="Refine your search with precise filters." breadcrumb={[{ label: "Home", to: "/" }, { label: "Search" }]} />
      <section className="container-page py-10 grid lg:grid-cols-[320px_1fr] gap-8">
        <aside className="rounded-2xl border border-border bg-card p-6 shadow-card-soft h-fit sticky top-20">
          <h3 className="font-display text-lg font-bold mb-5 flex items-center gap-2"><Search className="h-4 w-4 text-primary" /> Filters</h3>
          <div className="space-y-4">
            <Field label="Gender"><Sel value={gender}  onChange={(value) => {setGender(value); setPage(1); }}  options={genderOptions}  /></Field>
            <div className="grid grid-cols-2 gap-2">
            <Field label="Min Age">
  <input
    type="number"
    value={f.minAge}
    onChange={(e) => set("minAge", Number(e.target.value))}
    className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
  />
</Field>

<Field label="Max Age">
  <input
    type="number"
    value={f.maxAge}
    onChange={(e) => set("maxAge", Number(e.target.value))}
    className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
  />
</Field>
            </div>
            <Field label="Religion"><Sel  value={religion}  onChange={(value) => {setReligion(value); setPage(1); }}  options={religionOptions} /></Field>
            <Field label="Caste"><Sel value={community}  onChange={(value) => {setCommunities(value); setPage(1); }}  options={communitiesOptions} /></Field>
            <Field label="Country"><Sel value={country}  onChange={(value) => {setCountry(value); setPage(1); }}  options={countryOptions} /></Field>
            <Field label="State"><Sel value={f.state} onChange={(v) => {set("state", v); setPage(1);}} options={stateOptions} /></Field>
            <Field label="City"><Sel value={f.city} onChange={(v) => {set("city", v); setPage(1);}}options={cityOptions}/></Field>
            <Field label="Marital Status"><Sel value={marital}  onChange={(value) => {setMarital(value); setPage(1); }}  options={maritalOptions} /></Field>
            <Field label="Education"><Sel value={education}  onChange={(value) => {setEducation(value); setPage(1); }}  options={educationOptions} /></Field>
            <Field label="Profession"><Sel value={occupation}  onChange={(value) => {setOccupation(value); setPage(1); }}  options={occupationOption} /></Field>
          </div>
        </aside>
        <div>
          <div className="mb-5 flex items-center justify-between">
            <p className="text-sm text-muted-foreground"><span className="font-bold text-foreground">{total}</span> profiles match your search</p>
          </div>
          {profileData.length === 0 ? (
            <EmptyState title="No matches found" message="Try widening your filters to see more results." />
          ) : (
            <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5">
              {profileData.map((p) => <ProfileCard key={p.id} profile={p} />)}
            </div>
          )}
     

             {lastPage > 1 && (
  <div className="flex justify-center items-center gap-3 mt-8">
    <button
      disabled={page === 1}
      onClick={() => setPage((prev) => prev - 1)}
      className="px-4 py-2 border rounded disabled:opacity-50"
    >
      Previous
    </button>

    <span>
      Page {page} of {lastPage}
    </span>

    <button
      disabled={page === lastPage}
      onClick={() => setPage((prev) => prev + 1)}
      className="px-4 py-2 border rounded disabled:opacity-50"
    >
      Next
    </button>
  </div>
)}
   </div>
      </section>
    </SiteLayout>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <label className="block"><span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">{label}</span><div className="mt-1">{children}</div></label>;
}
type Option =
  | string
  | {
      id: string;
      name: string;
    };

function Sel({
  value,
  onChange,
  options,
}: {
  value: string;
  onChange: (v: string) => void;
  options: Option[];
}) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
    >
      <option value="All">All</option>

      {options.map((o) =>
        typeof o === "string" ? (
          <option key={o} value={o}>
            {o}
          </option>
        ) : (
          <option key={o.id} value={o.id}>
            {o.name}
          </option>
        )
      )}
    </select>
  );
}

export default SearchPage;
