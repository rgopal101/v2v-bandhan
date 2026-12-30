import { describe,it,expect } from 'vitest';
import { emptyWebsitePage,pageSlug,websitePageSchema,pageImageError,pageFormFromRecord } from '@/lib/website-page';
import { canonicalAdminDestination } from '@/lib/admin-pages';
import { adminBreadcrumbs } from '@/lib/admin-breadcrumbs';
import { isMenuDestinationActive } from '@/lib/admin-menu';
describe('website page rules',()=>{
 it('generates lowercase hyphenated title slugs',()=>{expect(pageSlug('  Café & Family Stories! ')).toBe('cafe-family-stories');});
 it('accepts drafts and published pages but rejects other statuses',()=>{for(const status of ['0','1'])expect(websitePageSchema.safeParse({...emptyWebsitePage,page_title:'Family',page_slug:'family',status}).success).toBe(true);expect(websitePageSchema.safeParse({...emptyWebsitePage,page_title:'Family',page_slug:'family',status:'2'}).success).toBe(false);});
 it('requires a title and valid slug',()=>{expect(websitePageSchema.safeParse(emptyWebsitePage).success).toBe(false);expect(websitePageSchema.safeParse({...emptyWebsitePage,page_title:'Family',page_slug:'../Family'}).success).toBe(false);});
 it('requires safe absolute canonical and social image URLs',()=>{for(const key of ['canonical_url','og_image','twitter_image'])expect(websitePageSchema.safeParse({...emptyWebsitePage,page_title:'Family',page_slug:'family',[key]:'javascript:alert(1)'}).success).toBe(false);});
 it('enforces uploaded image types and 5MB limit',()=>{expect(pageImageError(new File(['x'],'photo.jpg',{type:'image/jpeg'}))).toBe('');expect(pageImageError(new File(['x'],'photo.svg',{type:'image/svg+xml'}))).toContain('Only JPG');expect(pageImageError(new File([new Uint8Array(5*1024*1024+1)],'photo.png',{type:'image/png'}))).toContain('5 MB');});
 it('keeps original HTML, SEO values and legacy filename on edit',()=>{const html='<div style="font-family: Georgia">Legacy</div>';const form=pageFormFromRecord({page_content:html,seo_title:'Stored title',featured_image:'old.jpg',status:1});expect(form.page_content).toBe(html);expect(form.seo_title).toBe('Stored title');expect(form.featured_image).toBe('old.jpg');expect(form.status).toBe('1');});
 it('accepts new destinations, preserves aliases and supplies editor breadcrumbs',()=>{expect(canonicalAdminDestination('/admin/pages/add')).toBe('/admin/pages/add');expect(canonicalAdminDestination('/admin/pages/edit/18')).toBe('/admin/pages/edit/18');expect(canonicalAdminDestination('/admin/pages/edit/bad')).toBeNull();expect(canonicalAdminDestination('/admin/website-pages/add')).toBe('/admin/manage_page');expect(adminBreadcrumbs([], '/admin/pages/edit/18').map(c=>c.label)).toEqual(['Dashboard','Manage Website','Pages','Edit Page']);expect(isMenuDestinationActive('/admin/pages_list','/admin/pages/edit/18')).toBe(true);});
});
