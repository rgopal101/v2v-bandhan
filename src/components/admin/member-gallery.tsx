import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import Cropper from 'react-easy-crop';
import Swal from 'sweetalert2';
import { ImagePlus, UploadCloud, Star, Pencil, Trash2, Eye, ArrowLeft, ArrowRight, RotateCw, X, UserRound } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { DEFAULT_GALLERY_LIMITS, cropImage, inspectImage, photoUrl } from '@/lib/member-gallery';
import type { GalleryImage } from '@/lib/member-gallery';
import { adminImageUrl, galleryAction, getGallery, getGalleryLimits, uploadGallery } from '@/services/member-gallery';

type Pending={key:string;file:File;url:string;main:boolean};
export type GalleryHandle={flush:(id:string|number)=>Promise<void>};
type Props={memberId?:string|number;disabled?:boolean;onBusy?:(busy:boolean)=>void};
function GalleryThumb({image,onUrl}:{image:GalleryImage;onUrl?:(url:string)=>void}) {
 const [url,setUrl]=useState('');
 useEffect(()=>{let alive=true,objectUrl='';setUrl('');
  if(image.storage_kind==='legacy') {const value=photoUrl(image.image_path);setUrl(value);if(value)onUrl?.(value);return;}
  void adminImageUrl(image).then(value=>{if(value){objectUrl=value;if(alive){setUrl(value);onUrl?.(value);}else URL.revokeObjectURL(value);}}).catch(()=>{});
  return()=>{alive=false;if(objectUrl)URL.revokeObjectURL(objectUrl);};
 },[image.id,image.image_path]);
 return url?<img src={url} alt={image.image_name} className="h-full w-full object-cover" onError={()=>setUrl('')}/>:<div className="flex h-full items-center justify-center bg-muted text-muted-foreground"><UserRound className="h-10 w-10"/><span className="sr-only">Photo unavailable</span></div>;
}
export function MemberMainPhoto({row}:{row:Record<string,unknown>}) {const image=row.main_image as GalleryImage|undefined;return <div className="h-8 w-8 overflow-hidden rounded bg-muted">{image?<GalleryThumb image={image}/>:<UserRound className="m-1 h-6 w-6 text-muted-foreground"/>}</div>;}
export const MemberGallery=forwardRef<GalleryHandle,Props>(function MemberGallery({memberId,disabled,onBusy},ref){
 const client=useQueryClient();const input=useRef<HTMLInputElement>(null);const pendingRef=useRef<Pending[]>([]);const [pending,setPending]=useState<Pending[]>([]);
 const [error,setError]=useState('');const [progress,setProgress]=useState<number|null>(null);const [dragging,setDragging]=useState(false);const [validating,setValidating]=useState(false);
 const [preview,setPreview]=useState<{url:string;name:string}|null>(null);const [editor,setEditor]=useState<{key?:string;image?:GalleryImage;url:string;name:string}|null>(null);
 const [crop,setCrop]=useState({x:0,y:0});const [zoom,setZoom]=useState(1);const [rotation,setRotation]=useState(0);const [area,setArea]=useState<{x:number;y:number;width:number;height:number}|null>(null);
 const urls=useRef<Record<number,string>>({});const [dragId,setDragId]=useState<number|null>(null);
 const gallery=useQuery({queryKey:['admin-member-gallery',memberId],queryFn:()=>getGallery(memberId!),enabled:!!memberId,retry:false});
 const config=useQuery({queryKey:['admin-gallery-limits'],queryFn:getGalleryLimits,retry:false});
 const limits=gallery.data?.limits||config.data||DEFAULT_GALLERY_LIMITS;const images=gallery.data?.images||[];
 function changePending(next:Pending[]){pendingRef.current=next;setPending(next);}
 useEffect(()=>()=>pendingRef.current.forEach(p=>URL.revokeObjectURL(p.url)),[]);
 const operation=useMutation({mutationFn:async (work:()=>Promise<void>)=>work(),onError:e=>setError(e instanceof Error?e.message:'Gallery action failed.')});
 const busy=disabled||operation.isPending||progress!==null||validating;
 useEffect(()=>{onBusy?.(operation.isPending||progress!==null||validating);},[operation.isPending,progress,validating,onBusy]);
 function cache(data:Awaited<ReturnType<typeof getGallery>>,id=memberId){client.setQueryData(['admin-member-gallery',id],data);void client.invalidateQueries({queryKey:['admin-members']});}
 async function select(files:File[]) {
  setError('');if(config.isError&&!gallery.data){setError('Load gallery settings before selecting images. Upload the new API and run gallery setup.');return;}
  if(images.length+pendingRef.current.length+files.length>limits.maxImages){setError(`A member can have at most ${limits.maxImages} images.`);return;}
  setValidating(true);const added:Pending[]=[];
  try{for(const file of files){const url=await inspectImage(file,limits);added.push({key:crypto.randomUUID(),file,url,main:false});}
   const next=[...pendingRef.current,...added];if(!images.some(i=>i.is_featured)&&!next.some(p=>p.main)&&next.length)next[0].main=true;changePending(next);
  }catch(e){added.forEach(p=>URL.revokeObjectURL(p.url));setError(e instanceof Error?e.message:'Invalid image.');}finally{setValidating(false);if(input.current)input.current.value='';}
 }
 useImperativeHandle(ref,()=>({flush:async id=>{
  if(!pendingRef.current.length)return;
  const saved=await getGallery(id);cache(saved,id);
  for(const item of [...pendingRef.current]) {
   setProgress(0);
   try {const data=await uploadGallery(id,[item.file],item.main?0:null,setProgress);cache(data,id);URL.revokeObjectURL(item.url);changePending(pendingRef.current.filter(p=>p.key!==item.key));}
   finally{setProgress(null);}
  }
 }}));
 async function main(image:GalleryImage){setError('');cache(await galleryAction(memberId!,`/${image.id}/featured`,'PATCH'));changePending(pendingRef.current.map(p=>({...p,main:false})));}
 async function remove(image?:GalleryImage,item?:Pending){
  const answer=await Swal.fire({icon:'warning',title:'Remove this image?',text:'This image will be removed from the member gallery.',showCancelButton:true,confirmButtonText:'Remove image'});if(!answer.isConfirmed)return;
  if(image)cache(await galleryAction(memberId!,`/${image.id}`,'DELETE'));
  if(item){URL.revokeObjectURL(item.url);const next=pendingRef.current.filter(p=>p.key!==item.key);if(item.main&&next.length)next[0].main=true;changePending(next);}
 }
 async function order(from:number,to:number){const reordered=[...images];reordered.splice(to,0,reordered.splice(from,1)[0]);cache(await galleryAction(memberId!,'/order','PUT',{ids:reordered.map(i=>i.id)}));}
 function edit(url:string,name:string,key?:string,image?:GalleryImage){setCrop({x:0,y:0});setZoom(1);setRotation(0);setArea(null);setError('');setEditor({url,name,key,image});}
 async function saveEdit(){if(!editor||!area)return;const file=await cropImage(editor.url,area,rotation,editor.name);const url=await inspectImage(file,limits);
  try {if(editor.key){changePending(pendingRef.current.map(p=>{if(p.key!==editor.key)return p;URL.revokeObjectURL(p.url);return {...p,file,url};}));}
   else if(editor.image){setProgress(0);cache(await uploadGallery(memberId!,[file],null,setProgress,editor.image.id));URL.revokeObjectURL(url);}
   setEditor(null);
  }catch(e){URL.revokeObjectURL(url);throw e;}finally{setProgress(null);}
 }
 return <section className="col-span-full space-y-5" aria-label="Member photo gallery">
  <div><h2 className="text-base font-semibold">Profile Images</h2><p className="mt-1 text-sm text-muted-foreground">Upload your best photos and choose one main profile image.</p></div>
  {error&&<p role="alert" className="border-l-4 border-destructive bg-destructive/10 p-3 text-sm">{error}</p>}
  {(gallery.isError||config.isError)&&<p role="alert" className="text-sm text-destructive">Could not load gallery. Deploy the gallery API and complete setup. <button type="button" className="underline" onClick={()=>{void config.refetch();if(memberId)void gallery.refetch();}}>Retry gallery</button></p>}
  <div onDragOver={e=>{e.preventDefault();if(!busy)setDragging(true);}} onDragLeave={()=>setDragging(false)} onDrop={e=>{e.preventDefault();setDragging(false);if(!busy)void select(Array.from(e.dataTransfer.files));}} className={`flex flex-col items-center rounded-xl border-2 border-dashed px-5 py-8 text-center transition-colors ${dragging?'border-primary bg-primary/10':'border-primary/25 bg-primary/[0.03]'}`}>
   <span className="mb-3 rounded-xl bg-primary/10 p-3 text-primary"><UploadCloud className="h-7 w-7"/></span>
   <h3 className="text-sm font-semibold">Drag & Drop Images Here</h3><p className="mt-1 text-xs text-muted-foreground">or select images from your device</p>
   <Button type="button" disabled={!!busy||config.isLoading} className="my-4" onClick={()=>input.current?.click()}><ImagePlus/>Browse Images</Button>
   <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" multiple className="sr-only" aria-label="Choose gallery images" disabled={!!busy} onChange={e=>void select(Array.from(e.target.files||[]))}/>
   <p className="text-xs text-muted-foreground">JPG, PNG, WEBP · Up to {limits.maxBytes/1024/1024} MB per image · {limits.minDimension}–{limits.maxDimension}px per side · Maximum {limits.maxImages} images</p>
   {!memberId&&<p className="mt-2 text-xs text-muted-foreground">Preview photos now. They upload when you save the member.</p>}
  </div>
  {validating&&<p role="status" className="text-sm">Checking selected images…</p>}
  {progress!==null&&<div role="status" className="space-y-2"><p className="text-sm font-medium">Uploading images… {progress}%</p><progress aria-label="Image upload progress" value={progress} max={100} className="h-2 w-full accent-primary"/></div>}
  {gallery.isFetching&&<p role="status" className="text-sm">Loading gallery…</p>}
  <div className="flex items-center justify-between"><h3 className="text-sm font-semibold">Gallery <span className="ml-1 text-muted-foreground">({images.length+pending.length})</span></h3><span className="text-xs text-muted-foreground">{pending.length?`${pending.length} ready to upload`:'One main image per member'}</span></div>
  {!images.length&&!pending.length&&!gallery.isFetching&&<div className="rounded-xl border border-border py-8 text-center text-sm text-muted-foreground"><ImagePlus className="mx-auto mb-2 h-8 w-8 opacity-50"/>No images yet. Add photos to create this member’s gallery.</div>}
  <div className="grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-4">
   {images.map((image,index)=><article key={image.id} draggable={!busy} onDragStart={()=>setDragId(image.id)} onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();if(dragId!==null&&dragId!==image.id&&!busy)operation.mutate(()=>order(images.findIndex(i=>i.id===dragId),index));setDragId(null);}} className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
    <div className="relative aspect-[4/3] bg-muted"><GalleryThumb image={image} onUrl={url=>{urls.current[image.id]=url;}}/>{!!image.is_featured&&!pending.some(p=>p.main)&&<span className="absolute left-2 top-2 rounded-full bg-primary px-2 py-1 text-[10px] font-semibold text-primary-foreground">Featured Image</span>}</div>
    <div className="space-y-2 p-3"><p className="truncate text-xs font-medium" title={image.image_name}>{image.image_name}</p>
     <button type="button" disabled={!!busy} role="radio" aria-checked={!!image.is_featured&&!pending.some(p=>p.main)} aria-label={`Main image: ${image.image_name}`} onClick={()=>operation.mutate(()=>main(image))} className="flex items-center gap-1 text-xs text-primary"><Star className={`h-3.5 w-3.5 ${image.is_featured&&!pending.some(p=>p.main)?'fill-current':''}`}/>Set as main image</button>
     <div className="flex flex-wrap gap-1">
      <Button type="button" size="icon" variant="ghost" aria-label={`Preview ${image.image_name}`} disabled={!!busy} onClick={()=>{const url=urls.current[image.id];if(url)setPreview({url,name:image.image_name});else setError('The original image is unavailable from its stored path.');}}><Eye className="h-4 w-4"/></Button>
      <Button type="button" size="icon" variant="ghost" aria-label={`Edit image ${image.image_name}`} disabled={!!busy} onClick={()=>{const url=urls.current[image.id];if(url)edit(url,image.image_name,undefined,image);else setError('The original image is unavailable from its stored path.');}}><Pencil className="h-4 w-4"/></Button>
      <Button type="button" size="icon" variant="ghost" aria-label={`Remove image ${image.image_name}`} disabled={!!busy} onClick={()=>operation.mutate(()=>remove(image))}><Trash2 className="h-4 w-4 text-destructive"/></Button>
      <Button type="button" size="icon" variant="ghost" aria-label={`Move ${image.image_name} earlier`} disabled={!!busy||index===0} onClick={()=>operation.mutate(()=>order(index,index-1))}><ArrowLeft className="h-4 w-4"/></Button>
      <Button type="button" size="icon" variant="ghost" aria-label={`Move ${image.image_name} later`} disabled={!!busy||index===images.length-1} onClick={()=>operation.mutate(()=>order(index,index+1))}><ArrowRight className="h-4 w-4"/></Button>
     </div></div>
   </article>)}
   {pending.map(item=><article key={item.key} className="overflow-hidden rounded-xl border border-primary/25 bg-card shadow-sm"><div className="relative aspect-[4/3] bg-muted"><img src={item.url} alt={item.file.name} className="h-full w-full object-cover"/>{item.main&&<span className="absolute left-2 top-2 rounded-full bg-primary px-2 py-1 text-[10px] font-semibold text-primary-foreground">Featured Image</span>}<span className="absolute bottom-2 right-2 rounded bg-card/90 px-2 py-1 text-[10px]">Ready to upload</span></div>
    <div className="space-y-2 p-3"><p className="truncate text-xs font-medium">{item.file.name}</p><button type="button" disabled={!!busy} role="radio" aria-checked={item.main} aria-label={`Main image: ${item.file.name}`} onClick={()=>changePending(pending.map(p=>({...p,main:p.key===item.key})))} className="flex items-center gap-1 text-xs text-primary"><Star className={`h-3.5 w-3.5 ${item.main?'fill-current':''}`}/>Set as main image</button>
     <div className="flex gap-1"><Button type="button" size="icon" variant="ghost" aria-label={`Preview ${item.file.name}`} disabled={!!busy} onClick={()=>setPreview({url:item.url,name:item.file.name})}><Eye className="h-4 w-4"/></Button><Button type="button" size="icon" variant="ghost" aria-label={`Edit image ${item.file.name}`} disabled={!!busy} onClick={()=>edit(item.url,item.file.name,item.key)}><Pencil className="h-4 w-4"/></Button><Button type="button" size="icon" variant="ghost" aria-label={`Remove image ${item.file.name}`} disabled={!!busy} onClick={()=>operation.mutate(()=>remove(undefined,item))}><Trash2 className="h-4 w-4 text-destructive"/></Button></div>
    </div></article>)}
  </div>
  {memberId&&pending.length>0&&<p className="text-xs text-muted-foreground">New images upload with Save record. Existing gallery actions save immediately.</p>}
  {preview&&<div role="dialog" aria-modal="true" aria-label="Image preview" className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-5" onClick={()=>setPreview(null)}><div className="relative max-w-4xl"><Button type="button" variant="outline" className="absolute right-2 top-2" aria-label="Close image preview" onClick={()=>setPreview(null)}><X/></Button><img src={preview.url} alt={preview.name} className="max-h-[85vh] rounded-xl object-contain"/><p className="mt-2 text-center text-sm text-white">{preview.name}</p></div></div>}
  {editor&&<div role="dialog" aria-modal="true" aria-label="Edit gallery image" className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-3"><div className="w-full max-w-2xl overflow-hidden rounded-xl bg-card shadow-xl"><header className="border-b border-border p-4"><h2 className="font-semibold">Edit Image</h2><p className="text-xs text-muted-foreground">Drag to reposition. Crop, rotate and zoom before confirming.</p></header>
   {error&&<p role="alert" className="bg-destructive/10 p-3 text-sm text-destructive">{error}</p>}
   <div className="relative h-72 bg-slate-950 sm:h-96"><Cropper image={editor.url} crop={crop} zoom={zoom} rotation={rotation} aspect={1} onCropChange={setCrop} onZoomChange={setZoom} onCropComplete={(_,pixels)=>setArea(pixels)}/></div>
   <div className="flex flex-wrap items-center gap-3 p-4"><label className="flex flex-1 items-center gap-3 text-xs font-semibold">Zoom<input aria-label="Image zoom" type="range" min="1" max="3" step="0.05" value={zoom} onChange={e=>setZoom(Number(e.target.value))} className="min-w-0 flex-1 accent-primary"/></label><Button type="button" variant="outline" disabled={!!busy} onClick={()=>setRotation((rotation+90)%360)}><RotateCw/>Rotate 90°</Button></div>
   <footer className="flex justify-end gap-2 border-t border-border p-4"><Button type="button" variant="outline" disabled={operation.isPending} onClick={()=>setEditor(null)}>Cancel</Button><Button type="button" disabled={!!busy||!area} onClick={()=>operation.mutate(saveEdit)}>Save Changes</Button></footer>
  </div></div>}
 </section>;
});
