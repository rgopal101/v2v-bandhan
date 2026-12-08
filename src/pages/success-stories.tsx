
import { SiteLayout, PageHeader } from "@/components/site/SiteLayout";
import { successStories, testimonials } from "@/data/profiles";
import { Heart, Star } from "lucide-react";
import { testimonial } from "@/api/Index";
import { useState,useEffect } from "react";
import placeholder from "@/assets/placeholder.jpg";
import { EmptyState } from "@/components/site/ProfileCard";

function Stories() {
  const [SuccessStoryData, setSuccessStoryData] = useState<any[]>([]);
  const [SuccessStoryPage, setSuccessStoryPage] = useState(1);
  const [SuccessStoryLastPage, setSuccessStoryLastPage] = useState(1);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const getProfiles = async () => {
      setLoading(true);
      try {
        const SuccessStoryRes= await fetch(`${testimonial}?page=${SuccessStoryPage}&limit=6`) ;
        const SuccessStoryData = await SuccessStoryRes.json();
        console.log(SuccessStoryData);
        setSuccessStoryData(SuccessStoryData.data || []);
        setSuccessStoryLastPage(SuccessStoryData.last_page || SuccessStoryData.pagination?.total_pages || 1);
      } catch (err) {
        console.error("API Error:", err);
      } finally {
        setLoading(false);
      }
    };
  
    getProfiles();
  }, [SuccessStoryPage]);
  return (
    <SiteLayout>
      <PageHeader title="Success Stories" subtitle="Hearts that found each other on V2V Bandhan." breadcrumb={[{ label: "Home", to: "/" }, { label: "Success Stories" }]} />
      <section className="container-page py-12">
        {loading ? <p role="status">Loading stories…</p> : SuccessStoryData.length === 0 ? <EmptyState title="No stories available" message="Please check back later for success stories." /> : null}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-7">
          {SuccessStoryData?.map((s) => (
            <article key={s.id} className="group rounded-2xl overflow-hidden border border-border bg-card shadow-card-soft hover:shadow-elegant transition">
              <div className="aspect-[5/4] overflow-hidden bg-muted">
                <img src={s.featured_image || placeholder} onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = placeholder; }} alt={s.title} className="h-full w-full object-cover group-hover:scale-105 transition duration-500" loading="lazy" />
              </div>
              <div className="p-6">
                <div className="flex items-center gap-2 text-xs text-muted-foreground"><Heart className="h-3.5 w-3.5 text-primary" /> Married in {s.year} · {s.city}</div>
                <h3 className="mt-2 font-display text-2xl font-bold">{s.title}</h3>
                <p className="mt-3 text-sm text-foreground/85 italic leading-relaxed" dangerouslySetInnerHTML={{ __html: s.message }}/>
              </div>
            </article>
          ))}
        </div>
           {SuccessStoryLastPage > 1 && (
  <div className="flex justify-center items-center gap-3 mt-8">
    <button
      disabled={SuccessStoryPage === 1}
      onClick={() => setSuccessStoryPage((p) => p - 1)}
      className="px-4 py-2 border rounded disabled:opacity-50"
    >
      Previous
    </button>

    <span>
      Page {SuccessStoryPage} of {SuccessStoryLastPage}
    </span>

    <button
      disabled={SuccessStoryPage === SuccessStoryLastPage}
      onClick={() => setSuccessStoryPage((p) => p + 1)}
      className="px-4 py-2 border rounded disabled:opacity-50"
    >
      Next
    </button>
  </div>
)}
      </section>

    </SiteLayout>
  );
}

export default Stories;
