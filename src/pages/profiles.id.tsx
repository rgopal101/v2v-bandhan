import { Link, useParams } from "react-router-dom";
import { useEffect,useState } from "react";
import { SiteLayout, PageHeader } from "@/components/site/SiteLayout";
import { useLocalList } from "@/lib/local-store";
import { Heart, BadgeCheck, Crown, MessageCircle, Phone, MapPin, Briefcase, GraduationCap, Calendar, Languages, Users, Sparkles, GitCompare } from "lucide-react";
import { cn } from "@/lib/utils";
import placeholder from '../assets/placeholder.jpg'
import { profile_detail } from "@/api/Index";
import { photoUrl } from '@/lib/member-gallery';
function ProfileDetail() {
  const { id } = useParams<{ id: string }>();

const [profile, setProfile] = useState<any>(null);
const [loading, setLoading] = useState(true);
const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const fav = useLocalList("mp_favorites");
  const compare = useLocalList("mp_compare", 4);
  const recent = useLocalList("mp_recent", 10);

  useEffect(() => { if (profile) recent.add(profile.id); }, [profile?.id]);

  useEffect(() => {
  const getProfile = async () => {
    setLoading(true);
    setProfile(null);
    try {
      const res = await fetch(`${profile_detail}?id=${id}`);
      const data = await res.json();

      console.log(data);

      if (!res.ok || !data?.profile) return;
      setProfile(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (id) {
    getProfile();
  }
}, [id]);
if (loading) {
  return (
    <SiteLayout>
      <div className="container-page py-20">
        Loading...
      </div>
    </SiteLayout>
  );
}
  if (!profile) {
    return (
      <SiteLayout>
        <div className="container-page py-32 text-center">
          <h1 className="font-display text-4xl font-bold">Profile not found</h1>
          <Link to="/search" className="mt-4 inline-block text-primary hover:underline">← Back to search</Link>
        </div>
      </SiteLayout>
    );
  }


  return (
    <SiteLayout>
      <PageHeader title={profile.profile.name} subtitle={`Age · ${profile.profile.age} yrs · ${profile.profile.height}`} breadcrumb={[{ label: "Home", to: "/" }, { label: "Browse", to: "/browse" }, { label: profile.profile.name }]} />

      <section className="container-page py-10 grid lg:grid-cols-[1.1fr_2fr] gap-10">
        <div>
          <div className="rounded-3xl cursor-pointer overflow-hidden border border-border shadow-elegant aspect-[4/5] bg-muted relative">
           {profile.profile.photo_privacy === "private" ? (
  <div className="h-full w-full flex flex-col items-center justify-center bg-gradient-to-br from-muted to-background text-muted-foreground">
    <div className="h-24 w-24 rounded-full bg-background/80 flex items-center justify-center shadow">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        className="h-12 w-12"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.5}
          d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2h-1V7a5 5 0 00-10 0v4H6a2 2 0 00-2 2v6a2 2 0 002 2z"
        />
      </svg>
    </div>

    <p className="mt-5 text-lg font-semibold">
      Photo Private
    </p>

    <p className="mt-1 text-sm opacity-70">
      This user's photo is hidden
    </p>
  </div>
) : (
  <img
    onClick={() => setSelectedImage(photoUrl(profile.profile.profile_photo)||placeholder)}
    src={photoUrl(profile.profile.profile_photo)||placeholder}
    onError={event=>{event.currentTarget.onerror=null;event.currentTarget.src=placeholder;}}
    alt={profile.profile.name}
    className="h-full w-full object-cover cursor-pointer"
  />
)}
            {/* <div className="absolute top-4 left-4 flex gap-2">
              {profile.verified && <span className="inline-flex items-center gap-1 rounded-full bg-background/90 backdrop-blur px-2.5 py-1 text-xs font-semibold text-primary"><BadgeCheck className="h-3.5 w-3.5" /> Verified</span>}
              {profile.premium && <span className="inline-flex items-center gap-1 rounded-full gradient-gold px-2.5 py-1 text-xs font-bold text-gold-foreground"><Crown className="h-3.5 w-3.5" /> Premium</span>}
            </div> */}
          </div>
          <div className="mt-4 grid grid-cols-4 gap-2">
          {profile?.profile?.photo_privacy !== "private" && (
  <div className="mt-4 grid grid-cols-4 gap-2">
    {profile?.profile?.gallery_photos?.map((g: string, i: number) => (
      <div
        onClick={() => setSelectedImage(photoUrl(g)||placeholder)}
        key={i}
        className="aspect-square overflow-hidden cursor-pointer rounded-xl bg-muted border border-border"
      >
        <img
          src={photoUrl(g)||placeholder}
          onError={event=>{event.currentTarget.onerror=null;event.currentTarget.src=placeholder;}}
          alt=""
          className="h-full w-full object-cover hover:scale-105 transition"
        />
      </div>
    ))}
  </div>
)}
          </div>

          <div className="mt-6 grid grid-cols-1 gap-2">
            <button className="inline-flex items-center justify-center gap-2 rounded-full gradient-rose px-5 py-3 text-sm font-bold text-primary-foreground shadow-card-soft" onClick={() => alert("Demo: contact request sent!")}>
              <MessageCircle className="h-4 w-4" /> Send Proposal
            </button>
            <div className="grid grid-cols-3 gap-2">
              <button onClick={() => fav.toggle(profile.id)} className={cn("inline-flex items-center justify-center gap-1.5 rounded-full border px-3 py-2.5 text-xs font-semibold", fav.has(profile.id) ? "gradient-rose text-primary-foreground border-transparent" : "border-border hover:bg-accent")}>
                <Heart className={cn("h-3.5 w-3.5", fav.has(profile.id) && "fill-current")} /> {fav.has(profile.id) ? "Saved" : "Save"}
              </button>
              <button onClick={() => compare.toggle(profile.id)} className={cn("inline-flex items-center justify-center gap-1.5 rounded-full border px-3 py-2.5 text-xs font-semibold", compare.has(profile.id) ? "bg-primary text-primary-foreground border-transparent" : "border-border hover:bg-accent")}>
                <GitCompare className="h-3.5 w-3.5" /> Compare
              </button>
              <button onClick={() => alert("Demo: contact unlocked!")} className="inline-flex items-center justify-center gap-1.5 rounded-full border border-border px-3 py-2.5 text-xs font-semibold hover:bg-accent">
                <Phone className="h-3.5 w-3.5" /> Contact
              </button>
            </div>
          </div>
        </div>

        <div className="space-y-8">
          <Card title="About">
<p className="text-foreground/90 leading-relaxed">
  {profile?.profile?.about
    ? profile.profile.about
    : `${profile.profile.name} is a ${profile.profile.age}-year-old ${
        profile.profile.occupation || "professional"
      } based in ${
        // profile.profile.location ||
        profile.profile.city ||
        profile.profile.state ||
        profile.profile.country
      }. ${
        profile.profile.education
          ? `Completed ${profile.profile.education}. `
          : ""
      }Belongs to a ${
        profile.profile.religion
      } ${profile.profile.caste} family. ${
        profile.profile.marital_status
          ? `Currently ${profile.profile.marital_status.toLowerCase()}. `
          : ""
      }Speaks ${profile.profile.mother_tongue}. ${
        profile.profile.diet
          ? `Prefers a ${profile.profile.diet.toLowerCase()} diet. `
          : ""
      }Values honesty, kindness, family values, and is looking for a compatible life partner to build a happy and successful future together.`}
</p>
          </Card>

          <Card title="Personal Information">
            <Grid>
              <Detail icon={Calendar} label="Date of Birth" value={profile.profile.dob?profile.profile.dob:"N/A"} />
              <Detail icon={Calendar} label="Age" value={`${profile.profile.age} years `} />
              <Detail icon={Sparkles} label="Height / Weight" value={`${profile.profile.height} · ${profile.profile.weight}`||"N/A"} />
              <Detail icon={Users} label="Marital Status" value={profile.profile.marital_status ||"N/A"

               } />
              <Detail icon={Languages} label="Mother Tongue"     value={profile?.profile?.mother_tongue || "N/A"} />
              <Detail icon={Sparkles} label="Religion / Caste" value={`${profile.profile.religion?profile.profile.religion:"N/A"} · ${profile.profile.caste?profile.profile.caste:"N/A"} `} />
            </Grid>
          </Card>

          <Card title="Education & Career">
            <Grid>
              <Detail icon={GraduationCap} label="Education" value={profile.profile.education?profile.profile.education:"__"} />
              <Detail icon={Briefcase} label="Occupation" value={profile.profile.occupation?profile.profile.occupation:"__"} />
              <Detail icon={Sparkles} label="Annual Income" value={profile?.profile?.annual_income?profile?.profile?.annual_income:"__"} />
              <Detail icon={MapPin} label="Location" value={profile.profile.location?profile.profile.location:"__"} />
            </Grid>
          </Card>

          <Card title="Family Details"><p className="text-foreground/90 leading-relaxed">
    {`From a respected ${profile.profile.religion} family settled in ${
      profile.profile.state === null
        ? profile.profile.country
        : profile.profile.state
    }. Father is a ${profile.family_details.father_occupation?profile.family_details.father_occupation:"N/A"}, mother is a ${profile.family_details.mother_occupation?profile.family_details.mother_occupation:"N/A"}.`}          </p></Card>
          <Card title="Partner Preferences"><p className="text-foreground/90 leading-relaxed">
          {`Looking for a well-educated, caring partner between ${profile.partner_preferences.age_range?profile.partner_preferences.age_range:"N/A"}, settled in ${profile.partner_preferences.country?profile.partner_preferences.country:"N/A"}, with similar values and life goals.`}
          </p></Card>
        </div>
      </section>
      {selectedImage && (
  <div
    className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
    onClick={() => setSelectedImage(null)}
  >

    <button
      aria-label="Close photo preview"
      className="absolute top-5 right-5 text-white text-3xl"
      onClick={() => setSelectedImage(null)}
    >
      ×
    </button>

    <img
      src={selectedImage}
      alt="Photo preview"
      className="max-h-[90vh] max-w-[95vw] object-contain rounded-xl"
      onClick={(e) => e.stopPropagation()}
    />

  </div>
)}
    </SiteLayout>
  );
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl bg-card border border-border p-6 md:p-8 shadow-card-soft">
      <h2 className="font-display text-xl font-bold mb-4">{title}</h2>
      {children}
    </div>
  );
}
function Grid({ children }: { children: React.ReactNode }) { return <div className="grid sm:grid-cols-2 gap-4">{children}</div>; }
function Detail({ icon: Icon, label, value }: { icon: any; label: string; value: string }) {
  return (
    <div className="flex items-start gap-3">
      <div className="grid h-9 w-9 place-items-center rounded-lg bg-accent text-primary shrink-0"><Icon className="h-4 w-4" /></div>
      <div className="min-w-0">
        <div className="text-[11px] uppercase tracking-wider text-muted-foreground font-semibold">{label}</div>
        <div className="text-sm font-medium truncate">{value}</div>
      </div>
    </div>
  );
}

export default ProfileDetail;
