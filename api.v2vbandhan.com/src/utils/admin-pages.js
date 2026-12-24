const links = {
  'add_user.php': 'add-user',
  'user_list.php': 'users',
  'del_user_list.php': 'deleted-users',
  'login_history.php': 'login-history',
  'p_menu.php': 'primary-menu',
  'menu_perm.php': 'menu-permissions',
  's_menu.php': 'secondary-menu',
  'manage_tags.php': 'tags',
  'tag_type.php': 'tag-types',
  'members_list.php': 'members',
  'add_member.php': 'add-member',
  'manage_country.php': 'countries',
  'manage_state.php': 'states',
  'manage_city.php': 'cities',
  'add_membership_plan.php': 'add-membership',
  'membership_list.php': 'memberships',
  'manage_page.php': 'add-page',
  'pages_list.php': 'pages',
  'add_blog.php': 'add-blog',
  'leads_list.php': 'online-leads',
  'add_testimonial.php': 'add-testimonial',
  'list_testimonial.php': 'testimonials',
  'registration_list.php': 'registrations',
  'add_Interested.php': 'add-lead',
  'interested_list.php': 'local-leads',
  'my_follow_up.php': 'follow-ups',
};

const views = {
  'add-user': { table: 'tbl_user', where: '`del_status`=0', defaults: { del_status: 0 } },
  users: { table: 'tbl_user', where: '`del_status`=0', defaults: { del_status: 0 } },
  'deleted-users': { table: 'tbl_user', where: '`del_status`=1', defaults: { del_status: 0 } },
  'login-history': { table: 'tbl_userlog', readOnly: true },
  'primary-menu': { table: 'tbl_menu', where: '`idmenu`=0 AND `del`=0', defaults: { idmenu: 0, del: 0 } },
  'menu-permissions': { table: 'tbl_menuperm' },
  'secondary-menu': { table: 'tbl_menu', where: '`idmenu`>0 AND `del`=0', defaults: { del: 0 } },
  tags: { table: 'tbl_tags', where: '`idtp`<>1 AND `del`=0', defaults: { del: 0 } },
  'tag-types': { table: 'tbl_tags', where: '`idtp`=1 AND `del`=0', defaults: { idtp: 1, del: 0 } },
  members: { table: 'tbl_profiles', where: '`del`=0', defaults: { del: 0 } },
  'add-member': { table: 'tbl_profiles', where: '`del`=0', defaults: { del: 0 } },
  countries: { table: 'tbl_country', where: '`del`=0', defaults: { del: 0 } },
  states: { table: 'tbl_state' },
  cities: { table: 'tbl_city' },
  'add-membership': { table: 'tbl_membership', where: '`del`=0', defaults: { del: 0 } },
  memberships: { table: 'tbl_membership', where: '`del`=0', defaults: { del: 0 } },
  'add-page': { table: 'tbl_pages', defaults: { status: 1 } },
  pages: { table: 'tbl_pages', defaults: { status: 1 } },
  'add-blog': { table: 'tbl_pages', defaults: { status: 1 } },
  'online-leads': { table: 'tbl_register', where: "`status`='Pending'", defaults: { status: 'Pending' } },
  'add-testimonial': { table: 'tbl_testimonials' },
  testimonials: { table: 'tbl_testimonials' },
  registrations: { table: 'tbl_register', where: "`status`='Completed'", defaults: { status: 'Completed' } },
  'add-lead': { table: 'tbl_profiles_follow', where: '`del`=0', defaults: { del: 0, lead_status: 'New' } },
  'local-leads': { table: 'tbl_profiles_follow', where: '`del`=0', defaults: { del: 0, lead_status: 'New' } },
  'follow-ups': { table: 'tbl_profiles_follow', where: '`del`=0 AND `assigned_to`=? AND `next_followup` IS NOT NULL', params: user => [user.id], defaults: { del: 0, lead_status: 'Follow Up' } },
};

export function pageForLink(link) {
  const raw = String(link || '').trim();
  const view = links[raw.split('?')[0]];
  if (!view) return null;
  const definition = views[view];
  return { table: definition.table, view };
}

export function pageView(table, view, user) {
  if (!view) return null;
  const definition = views[String(view)];
  if (!definition || definition.table !== table) return null;
  return {
    ...definition,
    params: definition.params ? definition.params(user) : [],
  };
}
