const pages = {
  'add_user.php': { table: 'tbl_user', view: 'add-user', path: '/admin/users/add' },
  'user_list.php': { table: 'tbl_user', view: 'users', path: '/admin/users' },
  'del_user_list.php': { table: 'tbl_user', view: 'deleted-users', path: '/admin/users/deleted' },
  'login_history.php': { table: 'tbl_userlog', view: 'login-history', path: '/admin/login-history' },
  'p_menu.php': { table: 'tbl_menu', view: 'primary-menu', path: '/admin/menus/primary' },
  'menu_perm.php': { table: 'tbl_menuperm', view: 'menu-permissions', path: '/admin/menus/permissions' },
  's_menu.php': { table: 'tbl_menu', view: 'secondary-menu', path: '/admin/menus/secondary' },
  'manage_tags.php': { table: 'tbl_tags', view: 'tags', path: '/admin/tags' },
  'tag_type.php': { table: 'tbl_tags', view: 'tag-types', path: '/admin/tag-types' },
  'members_list.php': { table: 'tbl_profiles', view: 'members', path: '/admin/members' },
  'add_member.php': { table: 'tbl_profiles', view: 'add-member', path: '/admin/members/add' },
  'manage_country.php': { table: 'tbl_country', view: 'countries', path: '/admin/locations/countries' },
  'manage_state.php': { table: 'tbl_state', view: 'states', path: '/admin/locations/states' },
  'manage_city.php': { table: 'tbl_city', view: 'cities', path: '/admin/locations/cities' },
  'add_membership_plan.php': { table: 'tbl_membership', view: 'add-membership', path: '/admin/membership-plans/add' },
  'membership_list.php': { table: 'tbl_membership', view: 'memberships', path: '/admin/membership-plans' },
  'manage_page.php': { table: 'tbl_pages', view: 'add-page', path: '/admin/website-pages/add' },
  'pages_list.php': { table: 'tbl_pages', view: 'pages', path: '/admin/website-pages' },
  'add_blog.php': { table: 'tbl_pages', view: 'add-blog', path: '/admin/blogs/add' },
  'leads_list.php': { table: 'tbl_register', view: 'online-leads', path: '/admin/online-leads' },
  'add_testimonial.php': { table: 'tbl_testimonials', view: 'add-testimonial', path: '/admin/testimonials/add' },
  'list_testimonial.php': { table: 'tbl_testimonials', view: 'testimonials', path: '/admin/testimonials' },
  'registration_list.php': { table: 'tbl_register', view: 'registrations', path: '/admin/registrations' },
  'add_Interested.php': { table: 'tbl_profiles_follow', view: 'add-lead', path: '/admin/local-leads/add' },
  'interested_list.php': { table: 'tbl_profiles_follow', view: 'local-leads', path: '/admin/local-leads' },
  'my_follow_up.php': { table: 'tbl_profiles_follow', view: 'follow-ups', path: '/admin/follow-ups' },
};

export function pageForLink(link) {
  const raw = String(link || '').trim();
  const page = pages[raw.split('?')[0]];
  return page ? { ...page } : null;
}
