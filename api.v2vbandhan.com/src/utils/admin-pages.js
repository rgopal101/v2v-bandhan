const pages = {
  'add_user': { table: 'tbl_user', view: 'add-user' },
  'user_list': { table: 'tbl_user', view: 'users' },
  'del_user_list': { table: 'tbl_user', view: 'deleted-users' },
  'login_history': { table: 'tbl_userlog', view: 'login-history' },
  'p_menu': { table: 'tbl_menu', view: 'primary-menu' },
  'menu_perm': { table: 'tbl_menuperm', view: 'menu-permissions' },
  's_menu': { table: 'tbl_menu', view: 'secondary-menu' },
  'manage_tags': { table: 'tbl_tags', view: 'tags' },
  'tag_type': { table: 'tbl_tags', view: 'tag-types' },
  'members_list': { table: 'tbl_member', view: 'members' },
  'add_member': { table: 'tbl_member', view: 'add-member' },
  'manage_country': { table: 'tbl_country', view: 'countries' },
  'manage_state': { table: 'tbl_state', view: 'states' },
  'manage_city': { table: 'tbl_city', view: 'cities' },
  'add_membership_plan': { table: 'tbl_membership', view: 'add-membership' },
  'membership_list': { table: 'tbl_membership', view: 'memberships' },
  'manage_page': { table: 'tbl_pages', view: 'add-page' },
  'pages_list': { table: 'tbl_pages', view: 'pages' },
  'add_blog': { table: 'tbl_pages', view: 'add-blog' },
  'leads_list': { table: 'tbl_register', view: 'online-leads' },
  'add_testimonial': { table: 'tbl_testimonials', view: 'add-testimonial' },
  'list_testimonial': { table: 'tbl_testimonials', view: 'testimonials' },
  'registration_list': { table: 'tbl_register', view: 'registrations' },
  'add_Interested': { table: 'tbl_profiles_follow', view: 'add-lead' },
  'interested_list': { table: 'tbl_profiles_follow', view: 'local-leads' },
  'my_follow_up': { table: 'tbl_profiles_follow', view: 'follow-ups' },
};

export function pageForLink(link) {
  const raw = String(link || '').trim();
  const pathname = raw.split('?')[0];
  const name = pathname.replace(/\.php$/, '');
  if(name==='pages/add' || /^pages\/edit\/[1-9]\d*$/.test(name)) return {table:'tbl_pages',view:name==='pages/add'?'add-page':'edit-page',path:`/admin/${raw}`};
  const page = Object.hasOwn(pages, name) ? pages[name] : null;
  return page ? { ...page, path: `/admin/${name}${raw.slice(pathname.length)}` } : null;
}
