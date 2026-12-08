
// import { SiteLayout, PageHeader } from "@/components/site/SiteLayout";
// import { get_page } from "@/api/Index";
// import { useEffect,useState } from "react";

// function Terms() {
//   const [data, setData] = useState<any>(null);
//     useEffect(() => {
//       const getPageData = async () => {
//         try {
//           const res = await fetch(`${get_page}?page_slug=terms-condition`);
//           const resData = await res.json();
//           console.log(resData.page);
//           setData(resData.page);
//         } catch (err) {
//           console.error("Error fetching page:", err);
//         }
//       };
  
//       getPageData();
//     }, []);
//   return (
//     <SiteLayout>
//       <PageHeader title={data?.page_title} subtitle={data?.page_heading} breadcrumb={[{ label: "Home", to: "/" }, { label: "Terms" }]} />

//       <section className="container-page py-12 grid lg:grid-cols-2 gap-12 items-center">
//         <div>
//           <h2 className="font-display text-3xl md:text-4xl font-bold leading-tight">{data?.page_title}</h2>
//           <p className="mt-4 text-muted-foreground leading-relaxed" dangerouslySetInnerHTML={{ __html: data?.page_content || "" }}/>
//         </div>
//         <div className="aspect-[4/3] rounded-3xl overflow-hidden shadow-elegant bg-muted">
//           <img src={data?.featured_image} alt="faq" className="h-full w-full object-cover" />
//         </div>
//       </section>
//     </SiteLayout>
//   );
// }

// export default Terms;
