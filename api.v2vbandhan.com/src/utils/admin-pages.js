const pages = {
  'add_user.php': { table: 'tbl_user', view: 'add-user' },
  'user_list.php': { table: 'tbl_user', view: 'users' },
  'del_user_list.php': { table: 'tbl_user', view: 'deleted-users' },
  'login_history.php': { table: 'tbl_userlog', view: 'login-history' },
  'p_menu.php': { table: 'tbl_menu', view: 'primary-menu' },
  'menu_perm.php': { table: 'tbl_menuperm', view: 'menu-permissions' },
  's_menu.php': { table: 'tbl_menu', view: 'secondary-menu' },
  'manage_tags.php': { table: 'tbl_tags', view: 'tags' },
  'tag_type.php': { table: 'tbl_tags', view: 'tag-types' },
  'members_list.php': { table: 'tbl_profiles', view: 'members' },
  'add_member.php': { table: 'tbl_profiles', view: 'add-member' },
  'manage_country.php': { table: 'tbl_country', view: 'countries' },
  'manage_state.php': { table: 'tbl_state', view: 'states' },
  'manage_city.php': { table: 'tbl_city', view: 'cities' },
  'add_membership_plan.php': { table: 'tbl_membership', view: 'add-membership' },
  'membership_list.php': { table: 'tbl_membership', view: 'memberships' },
  'manage_page.php': { table: 'tbl_pages', view: 'add-page' },
  'pages_list.php': { table: 'tbl_pages', view: 'pages' },
  'add_blog.php': { table: 'tbl_pages', view: 'add-blog' },
  'leads_list.php': { table: 'tbl_register', view: 'online-leads' },
  'add_testimonial.php': { table: 'tbl_testimonials', view: 'add-testimonial' },
  'list_testimonial.php': { table: 'tbl_testimonials', view: 'testimonials' },
  'registration_list.php': { table: 'tbl_register', view: 'registrations' },
  'add_Interested.php': { table: 'tbl_profiles_follow', view: 'add-lead' },
  'interested_list.php': { table: 'tbl_profiles_follow', view: 'local-leads' },
  'my_follow_up.php': { table: 'tbl_profiles_follow', view: 'follow-ups' },
};

export function pageForLink(link) {
  const raw = String(link || '').trim();
  const page = pages[raw.split('?')[0]];
  return page ? { ...page, path: `/admin/${raw}` } : null;
}
