import { pageForLink } from './admin-pages.js';

const restricted = new Set(['tbl_user','tbl_userlog','tbl_menu','tbl_menuperm','tbl_perm','tbl_login_user']);
export function destination(link, role) {
 const raw=String(link||'').trim();
 if(raw==='dashboard.php' || raw==='/admin') return '/admin';
 const page=pageForLink(raw);
 if(page) return restricted.has(page.table) && role !== 'master_admin' ? null : `/admin/data?table=${page.table}&view=${page.view}`;
 if(['/admin/profiles','/admin/memberships','/admin/stories','/admin/inquiries','/admin/data'].includes(raw)) return raw;
 return null;
}
export function buildMenu(rows, grants, role) {
 const primary=new Set(grants.filter(g=>Number(g.uf)===1).map(g=>Number(g.idpmenu)));
 const secondary=new Set(grants.filter(g=>Number(g.uf)===2).map(g=>Number(g.idpmenu)+':'+Number(g.idmenu)));
 const active=rows.filter(r=>Number(r.del)===0).sort((a,b)=>Number(a.ord)-Number(b.ord)||Number(a.id)-Number(b.id));
 const walk=(parent,seen)=>active.filter(r=>Number(r.idmenu)===parent && !seen.has(Number(r.id))).flatMap(r=>{
  const id=Number(r.id);
  const permitted=role==='master_admin'||(parent===0?primary.has(id):secondary.has(parent+':'+id));
  // A permitted child can bring its group along, but never authorizes the parent's own link.
  const children=walk(id,new Set([...seen,id]));
  if(!permitted&&!children.length)return [];
  const to=permitted?destination(r.link,role):null;
  if(permitted && r.link && r.link!=='#' && !to && !children.length){
   // Restricted table links must not leak into other administrators' menus.
   const page=pageForLink(r.link);
   if(page)return [];
  }
  return [{id,label:String(r.name).trim(),icon:String(r.icon||'').trim(),to,children}];
 });
 return walk(0,new Set());
}
