import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { AdminField } from '@/components/admin/form-controls';
import { PageHeader } from '@/components/admin/page-header';
import { AdminLoader } from '@/components/admin/admin-loader';
import { PageContentEditor } from '@/components/admin/page-content-editor';
import { PageImageField } from '@/components/admin/page-image-field';
import { emptyWebsitePage, pageFormFromRecord, pageSlug, websitePageSchema } from '@/lib/website-page';
import { createWebsitePage, getWebsitePage, updateWebsitePage } from '@/services/website-pages';
function Panel({title,children}:{title:string;children:ReactNode}) {return <section className="min-w-0 border border-border bg-card shadow-sm"><h2 className="border-b border-border bg-muted/30 px-5 py-3 text-sm font-semibold">{title}</h2><div className="space-y-4 p-5">{children}</div></section>;}
export default function WebsitePageEditor({mode}:{mode:'add'|'edit'}) {
 const {id}=useParams();const navigate=useNavigate();const client=useQueryClient();
 const validID=mode==='add'||!!id&&/^[1-9]\d*$/.test(id);
 const [form,setForm]=useState({...emptyWebsitePage});const [slugManual,setSlugManual]=useState(mode==='edit');
 const [error,setError]=useState('');const [busy,setBusy]=useState<Record<string,boolean>>({});
 const record=useQuery({queryKey:['admin-website-page',id],queryFn:()=>getWebsitePage(id!),enabled:mode==='edit'&&validID,retry:false});
 useEffect(()=>{if(record.data)setForm(pageFormFromRecord(record.data.data));},[record.data]);
 const set=(key:string,value:string)=>setForm(current=>({...current,[key]:value}));
 const contentBusy=useCallback((value:boolean)=>setBusy(current=>({...current,content:value})),[]);
 const featuredBusy=useCallback((value:boolean)=>setBusy(current=>({...current,featured:value})),[]);
 const ogBusy=useCallback((value:boolean)=>setBusy(current=>({...current,og:value})),[]);
 const twitterBusy=useCallback((value:boolean)=>setBusy(current=>({...current,twitter:value})),[]);
 const uploading=Object.values(busy).some(Boolean);
 const save=useMutation({mutationFn:async(status:string)=>{
  const data=websitePageSchema.parse({...form,status});
  return mode==='edit'?updateWebsitePage(id!,data):createWebsitePage(data);
 },onSuccess:async()=>{await Promise.all([client.invalidateQueries({queryKey:['admin-website-pages']}),client.invalidateQueries({queryKey:['admin-website-page',id]})]);toast.success(mode==='edit'?'Page updated':'Page saved');navigate('/admin/pages_list');},onError:err=>{setError(err.message);toast.error('Page could not be saved');}});
 const submit=(status:string)=>{setError('');const parsed=websitePageSchema.safeParse({...form,status});if(!parsed.success){setError(parsed.error.issues[0].message);return;}if(uploading){setError('Upload or remove selected images before saving');return;}save.mutate(status);};
 if(!validID)return <div role="alert">Page not found. <Link to="/admin/pages_list">Back to Pages</Link></div>;
 if(mode==='edit'&&record.isPending)return <AdminLoader label="Loading page details…"/>;
 if(mode==='edit'&&record.isError)return <div role="alert" className="space-y-3"><p>{record.error.message}</p><Button onClick={()=>record.refetch()}>Retry page details</Button><Link to="/admin/pages_list">Back to Pages</Link></div>;
 // Wait until the fetched record is copied before mounting the rich editor.
 if(mode==='edit'&&record.data&&form.page_title===''&&record.data.data.page_title)return <AdminLoader label="Opening page editor…"/>;
 const field=(label:string,key:string,type:'text'|'textarea'='text')=><AdminField label={label} value={form[key]} onChange={value=>set(key,value)} type={type}/>;
 const count=(key:string,target:number)=><p className="text-right text-xs text-muted-foreground">{form[key].length} characters · recommended up to {target}</p>;
 return <>
 <PageHeader title={mode==='edit'?'Edit Page':'Add Page'} description="Write your content, review its search preview, then save a draft or publish." actions={<Button asChild variant="outline"><Link to="/admin/pages_list">Back to Pages</Link></Button>}/>
 <form noValidate onSubmit={event=>{event.preventDefault();submit(form.status);}} className="space-y-5">
 {error&&<p role="alert" className="border-l-4 border-destructive bg-destructive/10 p-4 text-sm">{error}</p>}
 <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
 <div className="min-w-0 space-y-5">
 <Panel title="Page information">
 <AdminField label="Page Title" required value={form.page_title} onChange={value=>setForm(current=>({...current,page_title:value,...(!slugManual?{page_slug:pageSlug(value)}:{})}))}/>
 <AdminField label="Page Slug" required value={form.page_slug} onChange={value=>{setSlugManual(true);set('page_slug',value);}}/>
 <p className="text-xs text-muted-foreground">Generated from title until you edit it manually. Changing an existing slug changes its public URL.</p>
 {field('Page Heading','page_heading')}{field('Short Description','short_description','textarea')}
 </Panel>
 <section className="min-w-0"><h2 className="mb-3 text-sm font-semibold">Page content</h2><PageContentEditor value={form.page_content} onChange={value=>set('page_content',value)} onBusy={contentBusy}/></section>
 <Panel title="Featured image"><PageImageField label="Featured image" value={form.featured_image} onChange={value=>set('featured_image',value)} onBusy={featuredBusy}/>{field('Image Alt Text','image_alt')}</Panel>
 </div>
 <aside className="min-w-0 space-y-5">
 <Panel title="Publishing"><AdminField label="Page Status" value={form.status} onChange={value=>set('status',value)} options={[{value:'0',label:'Draft'},{value:'1',label:'Published'}]}/><p className="text-xs text-muted-foreground">Draft pages are not returned by the public page API. Uploaded image URLs are public; do not upload private files.</p></Panel>
 <Panel title="SEO Settings">
 {field('SEO Meta Title','seo_title')}{count('seo_title',60)}{field('SEO Meta Description','seo_description','textarea')}{count('seo_description',160)}
 <div aria-label="Google search-result preview" className="break-words border border-border bg-background p-3"><p className="mb-1 text-xs text-muted-foreground">Google search-result preview</p><p className="text-xs text-muted-foreground">{form.canonical_url||`/${form.page_slug||'page-slug'}`}</p><p className="mt-1 text-lg text-primary">{form.seo_title||form.page_title||'Page title'}</p><p className="mt-1 text-xs leading-relaxed text-muted-foreground">{form.seo_description||form.short_description||'Your description appears here.'}</p></div>
 {field('SEO Keywords','seo_keywords')}{field('Canonical URL','canonical_url')}
 <AdminField label="Meta Robots" value={form.meta_robots} onChange={value=>set('meta_robots',value)} options={['index,follow','index,nofollow','noindex,follow','noindex,nofollow']}/>
 <p className="text-xs text-muted-foreground">SEO settings are stored with the page. This website’s single HTML entry does not expose page-specific tags to search or social crawlers.</p>
 </Panel>
 <Panel title="Open Graph">{field('Open Graph Title','og_title')}{field('Open Graph Description','og_description','textarea')}{field('Open Graph Image URL','og_image')}<PageImageField label="Open Graph image" value={form.og_image} onChange={value=>set('og_image',value)} onBusy={ogBusy}/></Panel>
 <Panel title="Twitter / X"><AdminField label="Twitter Card Type" value={form.twitter_card} onChange={value=>set('twitter_card',value)} options={['summary','summary_large_image']}/>{field('Twitter Title','twitter_title')}{field('Twitter Description','twitter_description','textarea')}{field('Twitter Image URL','twitter_image')}<PageImageField label="Twitter image" value={form.twitter_image} onChange={value=>set('twitter_image',value)} onBusy={twitterBusy}/></Panel>
 </aside>
 </div>
 <div className="flex flex-wrap justify-end gap-2 border border-border bg-card p-4 shadow-sm">
 <Button type="button" variant="outline" asChild><Link to="/admin/pages_list">Cancel</Link></Button>
 <Button type="button" variant="outline" disabled={save.isPending||uploading} onClick={()=>submit('0')}>Save as Draft</Button>
 <Button type="button" disabled={save.isPending||uploading} onClick={()=>submit('1')}>Publish Page</Button>
 {mode==='edit'&&<Button type="submit" disabled={save.isPending||uploading}>Update Page</Button>}
 {save.isPending&&<span role="status" className="self-center text-xs text-muted-foreground">Saving page…</span>}
 </div>
 </form></>;
}
