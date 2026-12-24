import { describe, it, expect, vi, afterEach } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fileError, dimensionError, DEFAULT_GALLERY_LIMITS, photoUrl, adminPageIdentity } from '@/lib/member-gallery';
import { MemberGallery } from '@/components/admin/member-gallery';
vi.mock('@/services/member-gallery',()=>({getGalleryLimits:async()=>({maxBytes:5242880,minDimension:200,maxDimension:6000,maxImages:20}),getGallery:vi.fn(),galleryAction:vi.fn(),adminImageUrl:vi.fn(),uploadGallery:vi.fn()}));
vi.mock('sweetalert2',()=>({default:{fire:async()=>({isConfirmed:true})}}));
vi.mock('@/lib/member-gallery',async importOriginal=>({...await importOriginal<typeof import('@/lib/member-gallery')>(),inspectImage:async(file:File)=>`blob:${file.name}`}));
afterEach(()=>{cleanup();vi.restoreAllMocks();});
describe('gallery restrictions',()=>{
 it('member tab changes preserve form identity while other page queries retain navigation identity',()=>{
  expect(adminPageIdentity('/admin/add_member','?tab=0')).toBe(adminPageIdentity('/admin/add_member','?tab=5'));
  expect(adminPageIdentity('/admin/members_list','?tab=0')).toBe(adminPageIdentity('/admin/members_list','?tab=2'));
  expect(adminPageIdentity('/admin/s_menu','?idmenu=1')).not.toBe(adminPageIdentity('/admin/s_menu','?idmenu=2'));
 });
 it('accepts only actual image file types and matching extensions',()=>{
  expect(fileError({name:'photo.jpg',type:'image/jpeg',size:1000},DEFAULT_GALLERY_LIMITS)).toBe('');
  expect(fileError({name:'document.pdf',type:'application/pdf',size:1000},DEFAULT_GALLERY_LIMITS)).not.toBe('');
  expect(fileError({name:'shell.php',type:'image/png',size:1000},DEFAULT_GALLERY_LIMITS)).not.toBe('');
 });
 it('enforces configured size and dimension limits',()=>{
  expect(fileError({name:'photo.png',type:'image/png',size:5242881},DEFAULT_GALLERY_LIMITS)).not.toBe('');
  expect(dimensionError(199,400,DEFAULT_GALLERY_LIMITS)).not.toBe('');
  expect(dimensionError(300,6001,DEFAULT_GALLERY_LIMITS)).not.toBe('');
  expect(dimensionError(200,6000,DEFAULT_GALLERY_LIMITS)).toBe('');
 });
 it('resolves managed photos against the shared external API',()=>{expect(photoUrl('/api/public/member-images/8/test.webp')).toBe('https://api.v2vbandhan.com/api/public/member-images/8/test.webp');expect(photoUrl('')).toBe('');});
 it('keeps one main image while appending and removing pending uploads',async()=>{
  vi.spyOn(URL,'revokeObjectURL').mockImplementation(()=>{});
  const client=new QueryClient({defaultOptions:{queries:{retry:false}}});
  render(<QueryClientProvider client={client}><MemberGallery/></QueryClientProvider>);
  await waitFor(()=>expect(screen.getByRole('button',{name:'Browse Images'})).not.toBeDisabled());
  const input=screen.getByLabelText('Choose gallery images');
  fireEvent.change(input,{target:{files:[new File(['a'],'first.png',{type:'image/png'}),new File(['b'],'second.png',{type:'image/png'})]}});
  await screen.findByRole('radio',{name:'Main image: second.png'});
  expect(screen.getByRole('radio',{name:'Main image: first.png'})).toHaveAttribute('aria-checked','true');
  fireEvent.click(screen.getByRole('radio',{name:'Main image: second.png'}));
  expect(screen.getByRole('radio',{name:'Main image: first.png'})).toHaveAttribute('aria-checked','false');
  fireEvent.change(input,{target:{files:[new File(['c'],'third.webp',{type:'image/webp'})]}});
  await screen.findByRole('radio',{name:'Main image: third.webp'});
  expect(screen.getByRole('radio',{name:'Main image: second.png'})).toHaveAttribute('aria-checked','true');
  fireEvent.click(screen.getByRole('button',{name:'Remove image second.png'}));
  await waitFor(()=>expect(screen.queryByRole('radio',{name:'Main image: second.png'})).not.toBeInTheDocument());
  expect(screen.getByRole('radio',{name:'Main image: first.png'})).toHaveAttribute('aria-checked','true');
  client.clear();
 });
});
