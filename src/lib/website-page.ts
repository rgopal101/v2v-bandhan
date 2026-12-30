import { z } from 'zod';
export const pageSEOFields = ['seo_title','seo_description','seo_keywords','canonical_url','meta_robots','og_title','og_description','og_image','twitter_card','twitter_title','twitter_description','twitter_image'] as const;
export const emptyWebsitePage: Record<string,string> = {
 page_title:'',page_heading:'',page_slug:'',short_description:'',featured_image:'',image_alt:'',page_content:'',status:'0',
 seo_title:'',seo_description:'',seo_keywords:'',canonical_url:'',meta_robots:'index,follow',og_title:'',og_description:'',og_image:'',twitter_card:'summary_large_image',twitter_title:'',twitter_description:'',twitter_image:'',
};
export function pageSlug(title:string) { return title.normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,255).replace(/-$/,''); }
const absoluteURL = z.string().max(2048).refine(value=> !value || /^https?:\/\//i.test(value) && (()=>{ try {const url=new URL(value);return !url.username && !url.password;} catch{return false;} })(), 'Use an absolute HTTP or HTTPS URL');
export const websitePageSchema = z.object({
 page_title:z.string().trim().min(1,'Page title is required').max(255),page_slug:z.string().max(255).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/,'Use a lowercase slug with hyphens only'),
 page_heading:z.string().max(255),short_description:z.string().max(2000),image_alt:z.string().max(255),page_content:z.string().max(2000000),status:z.enum(['0','1']),
 featured_image:z.string().max(2048).refine(value=>!value || absoluteURL.safeParse(value).success || /^[\w .-]+$/.test(value),'Use an uploaded image URL or existing filename'),
 seo_title:z.string().max(255),seo_description:z.string().max(2000),seo_keywords:z.string().max(1000),canonical_url:absoluteURL,meta_robots:z.enum(['index,follow','index,nofollow','noindex,follow','noindex,nofollow']),
 og_title:z.string().max(255),og_description:z.string().max(2000),og_image:absoluteURL,twitter_card:z.enum(['summary','summary_large_image']),twitter_title:z.string().max(255),twitter_description:z.string().max(2000),twitter_image:absoluteURL,
});
export function pageImageError(file:File) {
 if(!['image/jpeg','image/png','image/webp'].includes(file.type) || !/\.(jpe?g|png|webp)$/i.test(file.name)) return 'Only JPG, PNG and WebP images are allowed';
 if(file.size>5*1024*1024) return 'Image must be 5 MB or smaller';
 return '';
}
export function pageFormFromRecord(record:Record<string,unknown>) { return Object.fromEntries(Object.entries(emptyWebsitePage).map(([key,fallback])=>[key,String(record[key] ?? fallback)])); }
