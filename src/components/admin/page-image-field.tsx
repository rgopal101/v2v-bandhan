import { useEffect, useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { uploadWebsitePageImage } from '@/services/website-pages';
import { pageImageError } from '@/lib/website-page';
export function PageImageField({label,value,onChange,onBusy}:{label:string;value:string;onChange:(url:string)=>void;onBusy?:(busy:boolean)=>void}) {
 const [file,setFile]=useState<File|null>(null);
 const [preview,setPreview]=useState('');
 const [error,setError]=useState('');
 useEffect(()=>{if(!file){setPreview('');return;} const url=URL.createObjectURL(file);setPreview(url);return()=>URL.revokeObjectURL(url);},[file]);
 const upload=useMutation({mutationFn:async()=>{if(!file) throw new Error('Choose an image');return uploadWebsitePageImage(file);},onSuccess:result=>{onChange(result.data.url);setFile(null);setError('');toast.success('Image uploaded');},onError:error=>setError(error.message)});
 useEffect(()=>{onBusy?.(Boolean(file)||upload.isPending);return()=>onBusy?.(false);},[file,upload.isPending,onBusy]);
 const shown=preview || (/^https?:\/\//i.test(value) ? value : '');
 return <div className="space-y-2">
  <label className="block text-xs font-semibold">{label}<input aria-label={`${label} file`} type="file" accept="image/jpeg,image/png,image/webp" disabled={upload.isPending} className="mt-2 block w-full min-w-0 text-xs" onChange={event=>{const next=event.target.files?.[0];event.target.value='';if(!next)return;const message=pageImageError(next);setError(message);if(!message)setFile(next);}}/></label>
  <p className="text-xs text-muted-foreground">JPG, PNG or WebP · Up to 5 MB. Upload before saving.</p>
  {shown && <img src={shown} alt={`${label} preview`} className="max-h-44 w-full border border-border object-contain"/>}
  {value && !shown && <p className="break-all text-xs text-muted-foreground">Existing file: {value} (legacy preview unavailable)</p>}
  {file && <Button type="button" size="sm" disabled={upload.isPending} onClick={()=>upload.mutate()}>{upload.isPending?'Uploading…':`Upload ${label.toLowerCase()}`}</Button>}
  {(value || file) && <Button type="button" variant="outline" size="sm" disabled={upload.isPending} onClick={()=>{setFile(null);onChange('');setError('');}}>Remove {label.toLowerCase()}</Button>}
  {error && <p role="alert" className="text-xs text-destructive">{error}</p>}
 </div>;
}
