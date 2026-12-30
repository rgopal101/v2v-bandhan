import { useState } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Image from '@tiptap/extension-image';
import { TableKit } from '@tiptap/extension-table';
import TextAlign from '@tiptap/extension-text-align';
import DOMPurify from 'dompurify';
import { Button } from '@/components/ui/button';
import { AdminField } from '@/components/admin/form-controls';
import { PageImageField } from '@/components/admin/page-image-field';
export function PageContentEditor({value,onChange,onBusy}:{value:string;onChange:(value:string)=>void;onBusy:(value:boolean)=>void}) {
 const [source,setSource]=useState(false);
 const [link,setLink]=useState('');
 const [imageOpen,setImageOpen]=useState(false);
 const [imageAlt,setImageAlt]=useState('');
 const [error,setError]=useState('');
 const editor=useEditor({extensions:[StarterKit,Image.configure({allowBase64:false}),TableKit,TextAlign.configure({types:['heading','paragraph']})],content:DOMPurify.sanitize(value),editorProps:{attributes:{role:'textbox','aria-label':'Page content','aria-multiline':'true',class:'page-rich-content min-h-96 p-5 outline-none'}},onUpdate:({editor})=>onChange(editor.getHTML())});
 function toggleSource() {if(source)editor?.commands.setContent(DOMPurify.sanitize(value),{emitUpdate:false});setSource(!source);}
 const tool=(label:string,action:()=>void,active=false,disabled=false)=><Button key={label} type="button" variant={active?'secondary':'ghost'} size="sm" className="h-8 px-2 text-xs" aria-pressed={active} disabled={source||disabled} onClick={action}>{label}</Button>;
 return <div className="border border-border bg-card">
 <div role="toolbar" aria-label="Content formatting" className="flex flex-wrap gap-0.5 border-b border-border bg-muted/40 p-2">
 {tool('Bold',()=>editor?.chain().focus().toggleBold().run(),editor?.isActive('bold'))}
 {tool('Italic',()=>editor?.chain().focus().toggleItalic().run(),editor?.isActive('italic'))}
 {tool('Underline',()=>editor?.chain().focus().toggleUnderline().run(),editor?.isActive('underline'))}
 {tool('Paragraph',()=>editor?.chain().focus().setParagraph().run())}
 {([1,2,3,4,5,6] as const).map(level=>tool(`H${level}`,()=>editor?.chain().focus().toggleHeading({level}).run(),editor?.isActive('heading',{level})))}
 {['left','center','right','justify'].map(align=>tool(`Align ${align}`,()=>editor?.chain().focus().setTextAlign(align).run()))}
 {tool('Bullet list',()=>editor?.chain().focus().toggleBulletList().run())}{tool('Numbered list',()=>editor?.chain().focus().toggleOrderedList().run())}
 {tool('Blockquote',()=>editor?.chain().focus().toggleBlockquote().run())}{tool('Unlink',()=>editor?.chain().focus().unsetLink().run())}
 {tool('Insert table',()=>editor?.chain().focus().insertTable({rows:3,cols:3,withHeaderRow:true}).run())}
 {editor?.isActive('table') && <>{tool('Add row',()=>editor.chain().focus().addRowAfter().run())}{tool('Add column',()=>editor.chain().focus().addColumnAfter().run())}{tool('Delete row',()=>editor.chain().focus().deleteRow().run())}{tool('Delete column',()=>editor.chain().focus().deleteColumn().run())}{tool('Delete table',()=>editor.chain().focus().deleteTable().run())}</>}
 {tool('Undo',()=>editor?.chain().focus().undo().run(),false,!editor?.can().undo())}{tool('Redo',()=>editor?.chain().focus().redo().run(),false,!editor?.can().redo())}
 <Button type="button" variant="outline" size="sm" className="h-8 text-xs" aria-pressed={source} onClick={toggleSource}>{source?'Visual editor':'HTML source'}</Button>
 </div>
 {!source && <div className="flex flex-wrap items-end gap-2 border-b border-border p-3"><div className="min-w-48 flex-1"><AdminField label="Link URL" value={link} onChange={setLink} placeholder="https://…"/></div><Button type="button" size="sm" variant="outline" onClick={()=>{if(!/^(https?:\/\/|mailto:|tel:)/i.test(link)){setError('Use an HTTP, HTTPS, email or telephone link');return;}setError('');editor?.chain().focus().setLink({href:link}).run();}}>Insert link</Button><Button type="button" size="sm" variant="outline" onClick={()=>setImageOpen(!imageOpen)}>Insert image</Button></div>}
 {imageOpen && !source && <div className="space-y-3 border-b border-border p-4"><AdminField label="Content image alt text" value={imageAlt} onChange={setImageAlt}/><PageImageField label="Content image" value="" onBusy={onBusy} onChange={url=>{if(url){editor?.chain().focus().setImage({src:url,alt:imageAlt}).run();setImageOpen(false);}}}/></div>}
 {error && <p role="alert" className="p-3 text-sm text-destructive">{error}</p>}
 {source ? <textarea aria-label="Page HTML source" className="min-h-96 w-full bg-card p-5 font-mono text-sm outline-none" value={value} onChange={event=>onChange(event.target.value)}/> : <EditorContent editor={editor}/>}
 <p className="border-t border-border px-4 py-2 text-xs text-muted-foreground">Existing HTML is retained until you edit content. HTML source is available for legacy formatting.</p>
 </div>;
}
