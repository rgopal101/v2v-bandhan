import { adminResponse, getAdminToken, clearAdminSession } from '@/lib/admin-api';
import { API_BASE } from '@/lib/api-base';
import type { GalleryImage, GalleryLimits } from '@/lib/member-gallery';
export type GalleryData={images:GalleryImage[];limits:GalleryLimits};
export async function getGallery(id:string|number) {return (await adminResponse<GalleryData>(`/admin/members/${id}/gallery`)).data;}
export async function getGalleryLimits() {return (await adminResponse<GalleryLimits>('/admin/members/gallery-config')).data;}
export async function galleryAction(id:string|number,path:string,method:string,data?:unknown) {return (await adminResponse<GalleryData>(`/admin/members/${id}/gallery${path}`,{method,body:data===undefined?undefined:JSON.stringify(data)})).data;}
export function uploadGallery(id:string|number,files:File[],featuredIndex:number|null,onProgress:(n:number)=>void,imageId?:number):Promise<GalleryData> {
 return new Promise((resolve,reject)=>{
  const xhr=new XMLHttpRequest();xhr.open(imageId?'PUT':'POST',`${API_BASE}/admin/members/${id}/gallery${imageId?`/${imageId}`:''}`);
  const token=getAdminToken();if(token)xhr.setRequestHeader('Authorization',`Bearer ${token}`);
  const data=new FormData();files.forEach(file=>data.append(imageId?'image':'images',file));if(featuredIndex!==null&&!imageId)data.append('featuredIndex',String(featuredIndex));
  xhr.upload.onprogress=e=>{if(e.lengthComputable)onProgress(Math.round(e.loaded/e.total*100));};
  xhr.onerror=()=>reject(new Error('Upload failed. Check your connection and retry.'));xhr.onabort=()=>reject(new Error('Upload cancelled.'));
  xhr.onload=()=>{let result;try{result=JSON.parse(xhr.responseText);}catch{reject(new Error('The gallery API is unavailable. Upload the updated API and run gallery setup.'));return;}
   if(xhr.status===401){clearAdminSession();window.dispatchEvent(new Event('admin-session-expired'));}
   if(xhr.status<200||xhr.status>=300||result.success===false||result.status===false) reject(new Error(result.message||'Upload failed.'));else if(!result.data?.images)reject(new Error('Invalid gallery response.'));else resolve(result.data);
  };xhr.send(data);
 });
}
export async function adminImageUrl(image:GalleryImage) {
 if(image.storage_kind==='legacy') return null;
 const headers:Record<string,string>={};const token=getAdminToken();if(token)headers.Authorization=`Bearer ${token}`;
 const response=await fetch(`${API_BASE}/admin/members/${image.member_id}/gallery/content/${encodeURIComponent(image.filename)}`,{headers});
 if(!response.ok)throw new Error('Could not load image.');return URL.createObjectURL(await response.blob());
}
