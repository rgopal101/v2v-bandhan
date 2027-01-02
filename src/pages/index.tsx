import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";
import { ArrowRight, BadgeCheck, Heart, ShieldCheck, Sparkles, Star, UserCheck, MessageCircleHeart, ChevronRight } from "lucide-react";
import { SiteLayout } from "@/components/site/SiteLayout";
import { ProfileCard } from "@/components/site/ProfileCard";
import { ProfileCardSkeleton } from "@/components/site/profileCardSkeleton";
import { SuccessStrorySkeleton } from "@/components/site/SuccessStorySkeleton";
import { TestimonialCardSkeleton } from "@/components/site/TestimonialCardSkeleton";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Navigation, Pagination } from "swiper/modules";


import { register,get_tags,country as country_Api, latest_profile, featured_profile,filter_Api,testimonial,memebership } from "@/api/Index";
import { MembershipSkeleton } from "@/components/site/MembershipSkeleton";
import Swal from "sweetalert2";
const HERO_SLIDES = [
  "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1920&q=80",
  "https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&w=1920&q=80",
  "https://images.unsplash.com/photo-1604017011826-d3b4c23f8914?auto=format&fit=crop&w=1920&q=80",
  "https://images.unsplash.com/photo-1597157639073-69284dc0fdaf?auto=format&fit=crop&w=1920&q=80",
];


function Home() {
  const [featured, setFeatured] = useState<any[]>([]);
const [latest, setLatest] = useState<any[]>([]);
const [TestimonialData, setTestimonial] = useState<any[]>([]);
const [testimonialPage, setTestimonialPage] = useState(1);
const [testimonialLastPage, setTestimonialLastPage] = useState(1);
const [featuredPrfofilePage, setFeaturedPrfofilePage] = useState(1);
const [featuredLastPage, setFeaturedLastPage] = useState(1);
const [loading, setLoading] = useState(true);
const [latestPrfofilePage, setLatestPrfofilePage] = useState(1);
const [latestLastPage, setLatestLastPage] = useState(1);
const [Membership, setMembership] = useState<any[]>([]);
useEffect(() => {
  const getProfiles = async () => {
          setLoading(true);
    try {
      const [
        featuredRes,
        latestRes,
        testimonialRes,
        membershipRes
      ] = await Promise.all([
        fetch(`${featured_profile}?page=${featuredPrfofilePage}&limit=8`),
        fetch(`${latest_profile}?page=${latestPrfofilePage}&limit=8`),
        fetch(`${testimonial}?page=${testimonialPage}&limit=6`),
        fetch(`${memebership}`),
      ]);

      const featuredData = await featuredRes.json();
      const latestData = await latestRes.json();
      const testimonialData = await testimonialRes.json();
      const MembershipData = await membershipRes.json();

      console.log(testimonialData);

      setFeatured(featuredData.profiles || []);
      console.log(featuredData.profiles)
      setLatest(latestData.profiles || []);
      setFeaturedLastPage(featuredData.last_page || 1);
setLatestLastPage(latestData.last_page || 1);
      setTestimonial(testimonialData.data || []);
      setMembership(MembershipData.plans || [])
    } catch (err) {
      console.error("API Error:", err);
    }
    finally {
    setLoading(false);
  }
  };

  getProfiles();
}, [ featuredPrfofilePage,
  latestPrfofilePage,
  testimonialPage,]);
  return (
    <SiteLayout>
      <>
      {/* HERO with background slider + register form */}
      <HeroSection />

      {/* HOW IT WORKS */}
      <Section eyebrow="How it works" title="A journey designed for forever" subtitle="From your first profile to your first dance — beautifully guided.">
        <div className="grid md:grid-cols-3 gap-6">
          {[
            { icon: UserCheck, title: "Create your profile", text: "A guided, private profile your family will love." },
            { icon: Heart, title: "Discover matches", text: "Smart filters and curated proposals tailored to you." },
            { icon: MessageCircleHeart, title: "Connect & marry", text: "Private chats, family introductions, forever love." },
          ].map((s, i) => (
            <motion.div key={s.title} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }} className="rounded-2xl border border-border bg-card p-6 shadow-card-soft">
              <div className="grid h-12 w-12 place-items-center rounded-2xl gradient-rose text-primary-foreground"><s.icon className="h-5 w-5" /></div>
              <h3 className="mt-4 font-display text-xl font-bold">{s.title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{s.text}</p>
            </motion.div>
          ))}
        </div>
      </Section>

      {/* FEATURED PROFILES */}
      <Section eyebrow="Featured" title="Today's curated profiles" subtitle="Hand-picked verified members ready to connect." action={{ label: "View all", to: "/search" }}>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {loading
    ? Array.from({ length: 8 }).map((_, i) => (
        <ProfileCardSkeleton key={i} />
      ))
    : featured.map((p) => (
        <ProfileCard key={p.id} profile={p} />
      ))}
        </div>
        {featuredLastPage > 1 && (
  <div className="flex justify-center items-center gap-3 mt-8">
    <button
      disabled={featuredPrfofilePage === 1}
      onClick={() => setFeaturedPrfofilePage((p) => p - 1)}
      className="px-4 py-2 border rounded disabled:opacity-50"
    >
      Previous
    </button>

    <span>
      Page {featuredPrfofilePage} of {featuredLastPage}
    </span>

    <button
      disabled={featuredPrfofilePage === featuredLastPage}
      onClick={() => setFeaturedPrfofilePage((p) => p + 1)}
      className="px-4 py-2 border rounded disabled:opacity-50"
    >
      Next
    </button>
  </div>
)}
      </Section>

      {/* MEMBERSHIP TEASER */}
      <Section eyebrow="Membership" title="Choose the experience that suits you" subtitle="Free to start, premium to soar.">
         {loading ? (
    <div className="grid md:grid-cols-3 gap-6">
      {Array.from({ length: 3 }).map((_, i) => (
        <MembershipSkeleton key={i} />
      ))}
    </div>
  ) : (
    <Swiper
      modules={[Autoplay, Navigation, Pagination]}
      spaceBetween={24}
      autoplay={{
        delay: 4000,
        disableOnInteraction: false,
      }}
 loop={false}
  watchOverflow={true}
  navigation
      pagination={{ clickable: true }}
      breakpoints={{
        320: {
          slidesPerView: 1,
        },
        
        768: {
          slidesPerView: 3,
        },
          1023: {
          slidesPerView: 4,
        },
        1024: {
          slidesPerView: 3,
        },
      }}
    >
          {Membership.map((p) => (
               <SwiperSlide key={p.plan_type_name}>
          <div
  className={`relative rounded-2xl border bg-card p-6 ${
    p.hi
      ? "border-primary shadow-elegant"
      : "border-border shadow-card-soft"
  }`}
>
  <h3 className="text-2xl font-bold">
    {p.plan_type_name}
  </h3>

  <p className="mt-1 text-sm text-muted-foreground">
    {p.plan_duration}
  </p>

  <div className="mt-5">
    <div className="text-3xl font-display font-bold text-primary">
      {p.registration_fee}
    </div>

    <div className="mt-1 text-sm">
      <span className="font-semibold">Success Fee:</span>{" "}
      {p.success_fee}
    </div>
  </div>

  {/* Features */}
  <div className="mt-5">
    <h4 className="font-semibold mb-2">Package Includes</h4>
    <div
      className="space-y-2 text-sm text-muted-foreground"
      dangerouslySetInnerHTML={{ __html: p.package_note }}
    />
  </div>

  {/* Extra note */}
  {/* {p.features && (
    <div className="mt-4 rounded-lg bg-primary/5 p-3 text-sm">
      <BadgeCheck className="inline h-4 w-4 text-primary mr-2" />
      {p.features}
    </div>
  )} */}

  <Link
    to={`/membership/${p.plan_type_name}`}
    className="mt-6 block text-center rounded-full px-4 py-2.5 text-sm font-semibold border border-border hover:bg-accent"
  >
    View Plan
  </Link>
</div>
            </SwiperSlide>
          ))}
        </Swiper>
  )}
   </Section>

      {/* SUCCESS STORIES */}
    <Section
  eyebrow="Success stories"
  title="Real couples. Real forevers."
  subtitle="Their journeys started here."
  action={{ label: "Read all stories", to: "/success-stories" }}
>
  {loading ? (
    <div className="grid md:grid-cols-3 gap-6">
      {Array.from({ length: 3 }).map((_, i) => (
        <SuccessStrorySkeleton key={i} />
      ))}
    </div>
  ) : (
    <Swiper
      modules={[Autoplay, Navigation, Pagination]}
      spaceBetween={24}
      autoplay={{
        delay: 4000,
        disableOnInteraction: false,
      }}
      loop={false}
  watchOverflow={true}
  navigation
      pagination={{ clickable: true }}
      breakpoints={{
        320: {
          slidesPerView: 1,
        },
        768: {
          slidesPerView: 2,
        },
        1024: {
          slidesPerView: 3,
        },
      }}
    >
      {TestimonialData.map((s) => (
        <SwiperSlide key={s.id}>
          <div className="group h-full overflow-hidden rounded-2xl bg-card border border-border shadow-card-soft hover:shadow-elegant transition">
            <div className="aspect-[5/4] overflow-hidden bg-muted">
              <img
                src={s.featured_image}
                alt={s.title}
                className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                loading="lazy"
              />
            </div>

            <div className="p-5">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Heart className="h-3.5 w-3.5 text-primary" />
                Married in {s.year} · {s.location}
              </div>

              <h3 className="mt-2 font-display text-xl font-bold">
                {s.title}
              </h3>

              <div
                className="mt-2 text-sm text-muted-foreground italic"
                dangerouslySetInnerHTML={{ __html: s.message }}
              />
            </div>
          </div>
        </SwiperSlide>
      ))}
    </Swiper>
  )}
</Section>


      {/* LATEST */}
      <Section eyebrow="Latest" title="Newly joined members" action={{ label: "Browse all", to: "/search" }}>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
             {loading
    ? Array.from({ length: 8 }).map((_, i) => (
        <ProfileCardSkeleton key={i} />
      ))
    : latest.map((p) => (
        <ProfileCard key={p.id} profile={p} />
      ))}
        </div>
        {latestLastPage > 1 && (
  <div className="flex justify-center items-center gap-3 mt-8">
    <button
      disabled={latestPrfofilePage === 1}
      onClick={() => setLatestPrfofilePage((p) => p - 1)}
      className="px-4 py-2 border rounded disabled:opacity-50"
    >
      Previous
    </button>

    <span>
      Page {latestPrfofilePage} of {latestLastPage}
    </span>

    <button
      disabled={latestPrfofilePage === latestLastPage}
      onClick={() => setLatestPrfofilePage((p) => p + 1)}
      className="px-4 py-2 border rounded disabled:opacity-50"
    >
      Next
    </button>
  </div>
)}
      </Section>

      {/* TESTIMONIALS */}
     <Section eyebrow="Testimonials" title="Loved by members & families">
  {loading ? (
    <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-5">
      {Array.from({ length: 4 }).map((_, i) => (
        <TestimonialCardSkeleton key={i} />
      ))}
    </div>
  ) : (
    <Swiper
      modules={[Autoplay, Navigation, Pagination]}
      spaceBetween={20}
      autoplay={{
        delay: 3500,
        disableOnInteraction: false,
      }}
       loop={false}
  watchOverflow={true}
  navigation
      pagination={{ clickable: true }}
      breakpoints={{
        320: {
          slidesPerView: 1,
        },
        640: {
          slidesPerView: 2,
        },
        1024: {
          slidesPerView: 3,
        },
        1280: {
          slidesPerView: 4,
        },
      }}
    >
      {TestimonialData.map((t) => (
        <SwiperSlide key={t.id}>
          <div className="rounded-2xl bg-card border border-border p-6 shadow-card-soft h-full">
            <div className="flex gap-0.5 text-gold mb-3">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  className={`h-4 w-4 ${
                    i < Number(t.rating)
                      ? "fill-current text-yellow-500"
                      : "text-gray-300"
                  }`}
                />
              ))}
            </div>

            <div
              className="text-sm text-foreground/90 leading-relaxed"
              dangerouslySetInnerHTML={{ __html: t.message }}
            />

            <div className="mt-4 pt-4 border-t border-border">
              <div className="font-semibold text-sm">
                {t.title} ({t.location})
              </div>
              <div className="text-xs text-muted-foreground">
                {t.year}
              </div>
            </div>
          </div>
        </SwiperSlide>
      ))}
    </Swiper>
  )}
</Section>

      {/* CTA */}
      <section className="container-page py-16 md:py-24">
        <div className="relative overflow-hidden rounded-3xl gradient-hero p-10 md:p-16 text-white shadow-elegant">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.2),transparent_50%)]" />
          <div className="relative max-w-2xl">
            <Sparkles className="h-7 w-7 text-gold mb-4" />
            <h2 className="font-display text-3xl md:text-5xl font-bold leading-tight">Your forever begins with one yes.</h2>
            <p className="mt-3 text-white/85">Join over 2 million members and meet the one who feels like home.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link to="/browse" className="rounded-full bg-white text-primary px-6 py-3 text-sm font-bold hover:scale-105 transition inline-flex items-center gap-2">Get started <ArrowRight className="h-4 w-4" /></Link>
              <Link to="/membership" className="rounded-full border border-white/40 px-6 py-3 text-sm font-bold hover:bg-white/10 transition">See plans</Link>
            </div>
          </div>
        </div>
      </section>
      </>
    </SiteLayout>
  );
}

function Section({ eyebrow, title, subtitle, action, children }: { eyebrow: string; title: string; subtitle?: string; action?: { label: string; to: string }; children: React.ReactNode }) {
  return (
    <section className="container-page py-16 md:py-24">
      <div className="mb-10 flex items-end justify-between gap-4 flex-wrap">
        <div className="max-w-2xl">
          <div className="text-xs font-bold uppercase tracking-[0.2em] text-primary">{eyebrow}</div>
          <h2 className="mt-2 font-display text-3xl md:text-4xl font-bold">{title}</h2>
          {subtitle && <p className="mt-2 text-muted-foreground">{subtitle}</p>}
        </div>
        {action && <Link to={action.to} className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:gap-2 transition-all">{action.label} <ChevronRight className="h-4 w-4" /></Link>}
      </div>
      {children}
    </section>
  );
}

function SelectField({ label, options }: { label: string; options: string[] }) {
  return (
    <label className="block">
      <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">{label}</span>
      <select className="mt-1 w-full rounded-xl border border-input bg-background px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring">
        {options.map((o) => <option key={o}>{o}</option>)}
      </select>
    </label>
  );
}

function Crown({ className }: { className?: string }) {
  return <Sparkles className={className} />;
}

function HeroSection() {
  const [idx, setIdx] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setIdx((i) => (i + 1) % HERO_SLIDES.length), 5000);
    return () => clearInterval(t);
  }, []);

  return (
    <section className="relative overflow-hidden min-h-[760px] lg:min-h-[720px]">
      {/* Background slider */}
      <div className="absolute inset-0">
        <AnimatePresence mode="sync">
          <motion.img
            key={idx}
            src={HERO_SLIDES[idx]}
            alt=""
            initial={{ opacity: 0, scale: 1.08 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.4, ease: "easeInOut" }}
            className="absolute inset-0 h-full w-full object-cover"
          />
        </AnimatePresence>
        <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/40 to-black/60" />
        <div className="absolute inset-0 gradient-hero opacity-40 mix-blend-multiply" />
      </div>

      <div className="container-page relative py-16 md:py-20 grid lg:grid-cols-[1.2fr_1fr] gap-10 items-center">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }} className="text-white">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/15 backdrop-blur px-3 py-1 text-xs font-semibold ring-1 ring-white/25">
            <Sparkles className="h-3.5 w-3.5" /> India's most trusted matrimony
          </span>
          <h1 className="mt-5 font-display text-4xl md:text-6xl lg:text-7xl font-bold leading-[1.05]">
            Where two hearts<br />begin <span className="italic text-gradient-gold">forever</span>.
          </h1>
          <p className="mt-5 max-w-xl text-white/90 md:text-lg">
            Curated proposals, verified profiles, and a premium experience for families who believe in lifelong love.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/search" className="inline-flex items-center gap-2 rounded-full bg-white text-primary px-6 py-3 text-sm font-bold shadow-elegant hover:scale-105 transition">
              Browse Profiles <ArrowRight className="h-4 w-4" />
            </Link>
            <Link to="/membership" className="inline-flex items-center gap-2 rounded-full gradient-gold px-6 py-3 text-sm font-bold text-gold-foreground hover:scale-105 transition">
              <Sparkles className="h-4 w-4" /> Go Premium
            </Link>
          </div>
          {/* Slider dots */}
          <div className="mt-8 flex gap-2">
            {HERO_SLIDES.map((_, i) => (
              <button key={i} onClick={() => setIdx(i)} aria-label={`Slide ${i + 1}`}
                className={`h-1.5 rounded-full transition-all ${i === idx ? "w-8 bg-white" : "w-4 bg-white/40"}`} />
            ))}
          </div>
        </motion.div>

        <RegisterForm />
      </div>
    </section>
  );
}

function RegisterForm() {
 const [religions, setReligions] = useState<any[]>([]);
const [gender, setGender] = useState<any[]>([]);
const [communities, setCommunities] = useState<any[]>([]);
const [country, setCountry] = useState<any[]>([]);
const [motherTounge, setMotherToungue] = useState<any[]>([]);
const [profileCreate, setProfileCreate] = useState<any[]>([]);
const [formData, setFormData] = useState({
  profile_created_by: "",
  gender: "",
  first_name: "",
  last_name: "",
  day: "",
  month: "",
  year: "",
  religion_id: "",
  community_id: "",
  mother_tongue_id: "",
  country_id: "",
  mobile: "",
  email: "",
  password: "",
  country_code:""
});
// const handleChange = (
//   e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
// ) => {
//   setFormData({
//     ...formData,
//     [e.target.name]: e.target.value,
//   });
// };

const handleChange = (
  e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
) => {
  const { name, value } = e.target;

  setFormData((prev) => ({
    ...prev,
    [name]: value,
  }));
};

useEffect(() => {
  const getData = async () => {
    try {
      const [filterRes, countryRes,profileRes,motherTongue] = await Promise.all([
        fetch(filter_Api),
        fetch(country_Api),
        fetch(`${get_tags}?idtp=562`),
        fetch(`${get_tags}?idtp=558`),
      ]);

      const filterData = await filterRes.json();
      const countryData = await countryRes.json();
      const profileData = await profileRes.json();
      const motherToungueData = await motherTongue.json();

      // Registration form
      setProfileCreate(profileData.data || []);
      setGender(filterData.data.gender || []);
      setReligions(filterData.data.religion || []);
      setCommunities(filterData.data.caste || []);
      setMotherToungue(motherToungueData.data || []);
      setCountry(countryData.data || []);   

    } catch (err) {
      console.error(err);
    }
  };

  getData();
}, []);

// const handleSubmit = async (e: React.FormEvent) => {
//   const dob =
//   formData.day && formData.month && formData.year
//     ? `${formData.year}-${formData.month.padStart(2, "0")}-${formData.day.padStart(2, "0")}`
//     : "";
//   e.preventDefault();
// const payload = {
//   ...formData,
//   dob
// };
//   try {
//     const response = await fetch(
//      register,
//       {
//         method: "POST",
//         headers: {
//           "Content-Type": "application/json",
//         },
//         body: JSON.stringify(payload),
//       }
//     );

//     const result = await response.json();


//      if (result.status === true) {
//       await Swal.fire({
//         icon: "success",
//         title: "Registration Successful!",
//         text: "Your account has been created successfully.",
//         confirmButtonText: "OK",
//       });
//       setFormData({
//   profile_created_by: "",
//   gender: "",
//   first_name: "",
//   last_name: "",
//   day: "",
//   month: "",
//   year: "",
//   religion_id: "",
//   community_id: "",
//   mother_tongue_id: "",
//   country_id: "",
//   mobile: "",
//   email: "",
//   password: "",
//   country_code:""
// })
//     }
//   } catch (error) {
//     console.error(error);

//     Swal.fire({
//       icon: "error",
//       title: "Something went wrong",
//       text: "Please try again later.",
//       confirmButtonText: "OK",
//     });
//   }
// };
const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
  e.preventDefault();

  const dob =
    formData.day && formData.month && formData.year
      ? `${formData.year}-${formData.month.padStart(2, "0")}-${formData.day.padStart(2, "0")}`
      : "";

  if (
    !formData.first_name.trim() ||
    !formData.mobile.trim() ||
    !formData.email.trim() ||
    !formData.password.trim()
  ) {
    Swal.fire({
      icon: "warning",
      title: "Required fields",
      text: "Please enter your first name, mobile, email and password.",
    });
    return;
  }

  const payload = {
    ...formData,
    first_name: formData.first_name.trim(),
    mobile: formData.mobile.trim(),
    email: formData.email.trim(),
    dob,
  };

  try {
    const response = await fetch(register, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    const result = await response.json();

    if (!response.ok || result.status !== true) {
      Swal.fire({
        icon: "error",
        title: "Registration Failed",
        text: result.message || "Unable to register. Please try again.",
      });
      return;
    }

    await Swal.fire({
      icon: "success",
      title: "Registration Successful!",
      text: "Your account has been created successfully.",
      confirmButtonText: "OK",
    });

    setFormData({
      profile_created_by: "",
      gender: "",
      first_name: "",
      last_name: "",
      day: "",
      month: "",
      year: "",
      religion_id: "",
      community_id: "",
      mother_tongue_id: "",
      country_id: "",
      mobile: "",
      email: "",
      password: "",
      country_code: "",
    });
  } catch (error) {
    console.error("Registration error:", error);

    Swal.fire({
      icon: "error",
      title: "Something went wrong",
      text: "Please try again later.",
    });
  }
};
const months = [
  { value: "01", label: "Jan" },
  { value: "02", label: "Feb" },
  { value: "03", label: "Mar" },
  { value: "04", label: "Apr" },
  { value: "05", label: "May" },
  { value: "06", label: "Jun" },
  { value: "07", label: "Jul" },
  { value: "08", label: "Aug" },
  { value: "09", label: "Sep" },
  { value: "10", label: "Oct" },
  { value: "11", label: "Nov" },
  { value: "12", label: "Dec" },
];  const days = Array.from({ length: 31 }, (_, i) => String(i + 1).padStart(2, "0"));
  const years = Array.from({ length: 50 }, (_, i) => String(2007 - i));
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: 0.2, duration: 0.6 }}
      className="rounded-3xl bg-card/95 backdrop-blur p-6 md:p-7 shadow-elegant border border-white/30"
    >
      <h3 className="text-center font-display text-2xl font-extrabold text-gold tracking-wide uppercase">Register Now</h3>
      <form className="mt-5 grid gap-3"   onSubmit={handleSubmit}>
        <div className="grid grid-cols-2 gap-3">
          <FSelect name="profile_created_by"
  value={formData.profile_created_by}
  onChange={handleChange}   options={[
    { value: "", label: "Profile Created By" },
    ...profileCreate.map((item: any) => ({
      value: item.id,
      label: item.name,
    })),
  ]} />
          <FSelect   name="gender"
  value={formData.gender}
  onChange={handleChange}   options={[
    { value: "", label: "Select Gender" },
    ...gender.map((item: any) => ({
      value: item.id,
      label: item.name,
    })),
  ]}/>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <FInput placeholder="Enter First Name"   name="first_name" value={formData.first_name} onChange={handleChange}/>
          <FInput placeholder="Enter Last Name"   name="last_name"value={formData.last_name} onChange={handleChange}/>
        </div>
        <div className="grid grid-cols-3 gap-3">
          <FSelect   name="day"
  value={formData.day}
  onChange={handleChange}  options={[
    { value: "", label: "Day" },
    ...days.map((day) => ({
      value: day,
      label: day,
    })),
  ]} />
          <FSelect   name="month"
  value={formData.month}
  onChange={handleChange}    options={[
    { value: "", label: "Month" },
    ...months,
  ]} />
          <FSelect   name="year"
  value={formData.year}
  onChange={handleChange} options={[
    { value: "", label: "Year" },
    ...years.map((year) => ({
      value: year,
      label: year,
    })),
  ]} />
        </div>
<FSelect   name="community_id"
  value={formData.community_id}
  onChange={handleChange}
  options={[
    { value: "", label: "Select Community" },
    ...communities.map((item: any) => ({
      value: item.id,
      label: item.name,
    })),
  ]}
/>
<FSelect   name="religion_id"
  value={formData.religion_id}
  onChange={handleChange}
  options={[
    { value: "", label: "Select Religion" },
    ...religions.map((item: any) => ({
      value: item.id,
      label: item.name,
    })),
  ]}
/>  
     <div className="grid grid-cols-2 gap-3">
          <FSelect   name="mother_tongue_id"
  value={formData.mother_tongue_id}
  onChange={handleChange} options={[ { value: "", label: "Mother Toungue" },
    ...motherTounge.map((item: any) => ({
      value: item.id,
      label: item.name,
    })),]} />
<FSelect    name="country_id"
  value={formData.country_id}
  onChange={handleChange}
  options={[
    { value: "", label: "Select Country" },
    ...country.map((item: any) => ({
      value: item.id,
      label: item.name,
    })),
  ]}
/>
</div>
        <div className="grid grid-cols-[110px_1fr] gap-3">
          <FSelect   name="country_code"
  value={formData.country_code}
  onChange={handleChange} options={["+91", "+1", "+44", "+61", "+971"]} />
          <FInput placeholder="Enter Your 10 Digit No" type="tel"   name="mobile" value={formData.mobile} onChange={handleChange}/>
        </div>
        <FInput placeholder="Enter Your Email Id" type="email"   name="email" value={formData.email} onChange={handleChange}/>
        <FInput
  placeholder="Create Password"
  type="password"
  name="password"
  value={formData.password}
  onChange={handleChange}
  required
  minLength={6}
/>
        <label className="mt-1 flex items-start gap-2 text-xs text-foreground">
          <input type="checkbox" defaultChecked className="mt-0.5 h-4 w-4 accent-primary" />
          <span>I accept <a className="font-semibold underline" href="/terms">terms &amp; conditions</a> and <a className="font-semibold underline" href="/privacy">privacy policy</a>.</span>
        </label>
        <button type="submit" className="mx-auto mt-2 inline-flex items-center gap-2 rounded-full bg-primary px-8 py-3 text-sm font-bold text-primary-foreground shadow-card-soft hover:opacity-95 transition">
          Register Now
        </button>
      </form>
    </motion.div>
  );
}

function FInput(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className="w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
    />
  );
}

type Option =
  | string
  | {
      value: string | number;
      label: string;
    };

type FSelectProps = {
  name: string;
  value: string;
  options: Option[];
  onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
};

function FSelect({
  name,
  value,
  options,
  onChange,
}: FSelectProps) {
  return (
    <select
      name={name}
      value={value}
      onChange={onChange}
      className="w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm"
    >
      {options.map((option) =>
        typeof option === "string" ? (
          <option key={option} value={option}>
            {option}
          </option>
        ) : (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        )
      )}
    </select>
  );
}

export default Home;
