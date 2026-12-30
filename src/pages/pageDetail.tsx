import DOMPurify from "dompurify";
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { SiteLayout, PageHeader } from "@/components/site/SiteLayout";
import { get_page } from "@/api/Index";
import { Button } from "@/components/ui/button";

const pageTitles: Record<string, string> = {
  "about-us": "About Us",
  "faq-page": "Frequently Asked Questions",
  "privacy-policy": "Privacy Policy",
  "terms-condition": "Terms & Conditions",
};

function PageDetail() {
  const { slug } = useParams();

  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(false);
    setData(null);
    const getPageData = async () => {
      try {
        const res = await fetch(`${get_page}?page_slug=${slug}`);
        const resData = await res.json();

        if (!res.ok || resData.status === false) throw new Error("Page unavailable");
        if (active) setData(resData.page || null);
      } catch (err) {
        if (active) setError(true);
      } finally {
        if (active) setLoading(false);
      }
    };

    if (slug) {
      getPageData();
    }
    return () => { active = false; };
  }, [slug, retry]);

const title = data?.page_title || pageTitles[slug || ""] || "Page not found";

return (
  <SiteLayout>
    <PageHeader
      title={title}
      subtitle={data?.page_heading || ""}
      breadcrumb={[
        { label: "Home", to: "/" },
        { label: title },
      ]}
    />

    <section className="container-page py-10">
      {loading ? <p role="status" className="py-10 text-muted-foreground">Loading page…</p> : error ? (
        <div role="alert" className="py-10 space-y-4">
          <p className="text-muted-foreground">This page could not be loaded. Please try again.</p>
          <Button onClick={() => setRetry((value) => value + 1)}>Try again</Button>
        </div>
      ) : !data ? <p className="py-10 text-muted-foreground">This page is not available.</p> : (
      <div className="bg-card rounded-3xl shadow-2xl border border-border overflow-hidden">

        {/* Banner Image */}
        {data?.featured_image && (
          <img
            src={data.featured_image}
            alt={data.image_alt || data.page_title}
            onError={(event) => { event.currentTarget.hidden = true; }}
            className="w-full h-[220px] sm:h-[320px] md:h-[420px] lg:h-[500px] object-cover"
          />
        )}

        {/* Content */}
        <div className="p-6 md:p-10 lg:p-12 pageDetail">

          <h2 className="text-3xl md:text-5xl font-bold text-foreground mb-6">
            {data?.page_title}
          </h2>

          <hr className="mb-8 border-border" />

          <div
            className="prose prose-lg max-w-none
                       prose-headings:text-foreground
                       prose-p:text-muted-foreground
                       prose-li:text-muted-foreground"
            dangerouslySetInnerHTML={{
              __html: DOMPurify.sanitize(data?.page_content || ""),
            }}
          />

        </div>
      </div>
      )}
    </section>
  </SiteLayout>
);
}

export default PageDetail;