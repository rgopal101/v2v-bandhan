import { Link, useParams } from "react-router-dom";
import { useEffect,useState } from "react";
import { SiteLayout } from "@/components/site/SiteLayout";
import { AlertCircle } from "lucide-react";
import {
  CheckCircle2,
  Calendar,
  UserCheck,
  ShieldCheck,
  Users,
  HeartHandshake,
} from "lucide-react";
import { memebership, profile_detail } from "@/api/Index";
function ViewMembership() {
  const { name } = useParams<{ name: string }>();
console.log(name)
const [packageDetail, setPackageDetail] = useState<any[]>([]);
const [loading, setLoading] = useState(true);
  

  useEffect(() => {
  const getPackage = async () => {
    setLoading(true);
    setPackageDetail([]);
    try {
      const res = await fetch(`${memebership}?plan_type_name=${name}`);
      const data = await res.json();

      console.log(data);

      setPackageDetail(res.ok && Array.isArray(data.plans) ? data.plans : []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (name) {
    getPackage();
  }
}, [name]);
if (loading) {
  return (
    <SiteLayout>
      <div className="container-page py-20">
        Loading...
      </div>
    </SiteLayout>
  );
}
  if (packageDetail.length === 0) {
    return (
      <SiteLayout>
        <div className="container-page py-32 text-center">
          <h1 className="font-display text-4xl font-bold">Membership not available</h1>
          <Link to="/membership" className="mt-4 inline-block text-primary hover:underline">← Back to memberships</Link>
        </div>
      </SiteLayout>
    );
  }


  return (
    <SiteLayout>
      {/* <PageHeader title={profile.profile.name} subtitle={`Age · ${profile.profile.age} yrs · ${profile.profile.height}`} breadcrumb={[{ label: "Home", to: "/" }, { label: "Browse", to: "/browse" }, { label: profile.profile.name }]} /> */}
     <div className="min-h-screen bg-slate-50">
 {packageDetail.map((p) => (
    <>
 <section
  className="text-white gradient-hero"
  // style={{
  //   background: "linear-gradient(135deg, #00834b 0%, #0a9b5c 50%, #17b26a 100%)",
  // }}
>
        <div className="max-w-7xl mx-auto px-6 py-16">

            <Link to="/membership" className="text-white/80 hover:text-white">
                ← Back to Packages
            </Link>


            <div className="grid lg:grid-cols-2 gap-12 mt-10 items-center">

                <div>

                    <span className="inline-flex bg-white/20 px-4 py-2 rounded-full text-sm">
                        {p.plan_type_name}
                    </span>


                    <h1 className="mt-6 text-5xl font-bold">
                         {p.plan_type_name} Matchmaking Experience
                    </h1>


                    <p className="mt-5 text-lg text-white/80">
                        A  {p.plan_type_name} matchmaking service designed
                        for HNI families, business families and professionals.
                    </p>


                    <div className="mt-8 flex gap-4">

                        <button className="bg-white text-sidebar-primary px-8 py-3 rounded-full font-semibold"  >
                            Apply Now
                        </button>


                        <button className="border border-white px-8 py-3 rounded-full">
                            Talk To Advisor
                        </button>

                    </div>

                </div>



                {/* PRICE CARD */}
                <div className="bg-white text-gray-900 rounded-3xl p-8 shadow-2xl">

                    <div className="grid grid-cols-2 gap-5">


                        <div className="bg-slate-100 rounded-2xl p-5">

                            <p className="text-sm text-gray-500">
                                Registration Fee
                            </p>

                            <h2 className="text-3xl font-bold mt-2">
                               {p.registration_fee}
                            </h2>

                        </div>


                        <div className="bg-slate-100 rounded-2xl p-5">

                            <p className="text-sm text-gray-500">
                                Success Fee
                            </p>

                            <h2 className="text-3xl font-bold mt-2">
                               {p.success_fee}
                            </h2>

                            <p className="text-xs text-gray-500 mt-2">
                                OR 1% Marriage Budget
                            </p>

                        </div>


                    </div>


                    <div className="border-t mt-8 pt-5">

                        <div className="flex justify-between">
                            <span>Duration</span>
                            <b>{p.plan_duration}</b>
                        </div>


                    </div>

                </div>


            </div>
        </div>
    </section>
    {/* Package Features */}
<section className="max-w-7xl mx-auto px-6 md:py-20 py-5">

  <div className="text-center">
    <span className="inline-flex items-center rounded-full bg-rose-100 px-4 py-1 text-sm font-medium text-sidebar-primary">
      What's Included
    </span>

    <h2 className="mt-4 text-4xl font-bold text-gray-900">
      {p.plan_type_name}  Benefits
    </h2>

    <p className="mt-3 text-gray-500 max-w-2xl mx-auto">
      Everything included in your membership to make your matchmaking
      journey smooth, private, and successful.
    </p>
  </div>

  <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
  {p.package_note
    ?.split("<br>")
    .filter((item: string) => item.trim())
    .map((item: string, index: number) => {
      const icons = [
        <Calendar className="h-5 w-5" />,
        <Users className="h-5 w-5" />,
        <UserCheck className="h-5 w-5" />,
        <ShieldCheck className="h-5 w-5" />,
        <HeartHandshake className="h-5 w-5" />,
      ];
      return (
        <div
          key={index}
          className="flex items-start gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-300 hover:border-sidebar-primary hover:shadow-md"
        >
          {/* Icon */}
          <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl gradient-rose text-white">
            {icons[index] || <CheckCircle2 className="h-5 w-5" />}
          </div>

          {/* Content */}
          <div className="flex-1">
            <div
              className="text-base font-medium leading-7 text-slate-700"
              dangerouslySetInnerHTML={{ __html: item }}
            />
          </div>
        </div>
      );
    })}
</div>

</section>
    {/* IMPORTANT NOTE */}
  <section className="max-w-7xl mx-auto px-6 md:py-20 py-5">

  <div className="
      bg-gradient-to-r 
      from-amber-50 
      to-yellow-50
      border 
      border-amber-200
      rounded-3xl 
      p-8
      shadow-sm
  ">

    {/* Header */}
    <div className="flex items-center gap-3">

      <div className="
          w-12 h-12
          rounded-full
          bg-sidebar-primary
          flex
          items-center
          justify-center
      ">
        <AlertCircle className="text-white" size={26} />
      </div>

      <h3 className="
          text-2xl
          font-bold
          text-amber-800
      ">
        Inner Circle Club Benefits
      </h3>

    </div>


    {/* Content */}
    <div
      className="
        mt-6
        space-y-4
        text-gray-700
        leading-8
        text-lg
      "
      dangerouslySetInnerHTML={{ __html: p.content }}
    />

  </div>

</section>
</>
))}  
</div>
    
    </SiteLayout>
  );
}



export default ViewMembership;
