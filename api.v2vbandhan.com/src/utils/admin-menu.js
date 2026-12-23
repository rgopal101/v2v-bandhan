const restricted = new Set(['tbl_user','tbl_userlog','tbl_menu','tbl_menuperm','tbl_perm','tbl_login_user']);
const tables = {
 'add_user.php':'tbl_user','user_list.php':'tbl_user','del_user_list.php':'tbl_user','login_history.php':'tbl_userlog',
 'p_menu.php':'tbl_menu','s_menu.php':'tbl_menu','menu_perm.php':'tbl_menuperm',
 'manage_tags.php':'tbl_tags','tag_type.php':'tbl_tags',
 'members_list.php':'tbl_profiles','add_member.php':'tbl_profiles',
 'manage_country.php':'tbl_country','manage_state.php':'tbl_state','manage_city.php':'tbl_city',
 'add_membership_plan.php':'tbl_membership','membership_list.php':'tbl_membership',
 'manage_page.php':'tbl_pages','pages_list.php':'tbl_pages',
 'leads_list.php':'tbl_register','registration_list.php':'tbl_register',
 'add_testimonial.php':'tbl_testimonials','list_testimonial.php':'tbl_testimonials'
};
export function destination(link, role) {
 const raw=String(link||'').trim();
 if(raw==='dashboard.php' || raw==='/admin') return '/admin';
 const table=tables[raw.split('?')[0]];
 if(table) return restricted.has(table) && role !== 'master_admin' ? null : '/admin/data?table='+table;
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
   const table=tables[String(r.link).split('?')[0]];
   if(table)return [];
  }
  return [{id,label:String(r.name).trim(),icon:String(r.icon||'').trim(),to,children}];
 });
 return walk(0,new Set());
}
