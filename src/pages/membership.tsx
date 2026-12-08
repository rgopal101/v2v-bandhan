
import { SiteLayout, PageHeader } from "@/components/site/SiteLayout";
import { Check, Crown, Sparkles, BadgeCheck } from "lucide-react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Navigation, Pagination } from "swiper/modules";
import { useState,useEffect } from "react";
import { MembershipSkeleton } from "@/components/site/MembershipSkeleton";
import { memebership } from "@/api/Index";
import { Link } from "react-router-dom";
import { EmptyState } from "@/components/site/ProfileCard";


function Membership() {
const [loading,setLoading]=useState(false)
const [plans,setPlans]=useState<any[]>([])
useEffect(() => {
  const getProfiles = async () => {
          setLoading(true);
    try {
      const [  membershipRes] = await Promise.all([
        fetch(`${memebership}`),
      ]);    
      const MembershipData = await membershipRes.json();
      setPlans(MembershipData.plans || [])
    } catch (err) {
      console.error("API Error:", err);
    }
    finally {
    setLoading(false);
  }
  };

  getProfiles();
}, [ ]);
  return (
    <SiteLayout>
      <PageHeader title="Choose your forever" subtitle="Beautifully simple plans, designed for every journey." breadcrumb={[{ label: "Home", to: "/" }, { label: "Membership" }]} />
      <section className="container-page py-12">
         {loading ? (
        <MembershipSkeleton />
  ) : (
    <>
    {plans.length === 0 ? <EmptyState title="No membership plans available" message="Please check back later for membership plans." /> : <Swiper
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
          {plans.map((p) => (
                  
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
                     {p.features && (
                       <div className="mt-4 rounded-lg bg-primary/5 p-3 text-sm">
                         <BadgeCheck className="inline h-4 w-4 text-primary mr-2" />
                         {p.features}
                       </div>
                     )}
                   
                     <Link
                       to={`/membership/${p.plan_type_name}`}
                       className="mt-6 block text-center rounded-full px-4 py-2.5 text-sm font-semibold border border-border hover:bg-accent"
                     >
                       View Plan
                     </Link>
                   </div>
                               </SwiperSlide>
                             ))}
        
         </Swiper>}

        <div className="mt-16 rounded-3xl gradient-hero p-10 md:p-14 text-white text-center">
          <Sparkles className="h-7 w-7 mx-auto text-gold" />
          <h2 className="mt-4 font-display text-3xl md:text-4xl font-bold">Wedding-season offer · 20% off Premium</h2>
          <p className="mt-2 text-white/85">Limited-time pricing for the next 7 days.</p>
          <button className="mt-6 rounded-full bg-white text-primary px-6 py-3 text-sm font-bold">Claim offer</button>
        </div>
      </>
  )}
      </section>
      
    </SiteLayout>
  );
}

export default Membership;
