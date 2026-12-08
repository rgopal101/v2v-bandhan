import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { SiteLayout, PageHeader } from "@/components/site/SiteLayout";
import { get_page } from "@/api/Index";

function PageDetail() {
  const { slug } = useParams();

  const [data, setData] = useState<any>(null);

  useEffect(() => {
    const getPageData = async () => {
      try {
        const res = await fetch(`${get_page}?page_slug=${slug}`);
        const resData = await res.json();

        setData(resData.page);
      } catch (err) {
        console.error(err);
      }
    };

    if (slug) {
      getPageData();
    }
  }, [slug]);

return (
  <SiteLayout>
    <PageHeader
      title={data?.page_title || ""}
      subtitle={data?.page_heading || ""}
      breadcrumb={[
        { label: "Home", to: "/" },
        { label: data?.page_title || "" },
      ]}
    />

    <section className="container-page py-10">
      <div className="bg-card rounded-3xl shadow-2xl border border-border overflow-hidden">

        {/* Banner Image */}
        {data?.featured_image && (
          <img
            src={data.featured_image}
            alt={data.page_title}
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
              __html: data?.page_content || "",
            }}
          />

        </div>
      </div>
    </section>
  </SiteLayout>
);
}

export default PageDetail;