import { test } from 'node:test';
import assert from 'node:assert/strict';
import { destination } from '../src/utils/admin-menu.js';
import { pageForLink } from '../src/utils/admin-pages.js';

const pages = [
  ['add_user.php', 'tbl_user', 'add-user', '/admin/users/add'],
  ['user_list.php', 'tbl_user', 'users', '/admin/users'],
  ['del_user_list.php', 'tbl_user', 'deleted-users', '/admin/users/deleted'],
  ['login_history.php', 'tbl_userlog', 'login-history', '/admin/login-history'],
  ['p_menu.php', 'tbl_menu', 'primary-menu', '/admin/menus/primary'],
  ['menu_perm.php', 'tbl_menuperm', 'menu-permissions', '/admin/menus/permissions'],
  ['s_menu.php', 'tbl_menu', 'secondary-menu', '/admin/menus/secondary'],
  ['manage_tags.php', 'tbl_tags', 'tags', '/admin/tags'],
  ['tag_type.php', 'tbl_tags', 'tag-types', '/admin/tag-types'],
  ['members_list.php', 'tbl_profiles', 'members', '/admin/members'],
  ['add_member.php', 'tbl_profiles', 'add-member', '/admin/members/add'],
  ['manage_country.php', 'tbl_country', 'countries', '/admin/locations/countries'],
  ['manage_state.php', 'tbl_state', 'states', '/admin/locations/states'],
  ['manage_city.php', 'tbl_city', 'cities', '/admin/locations/cities'],
  ['add_membership_plan.php', 'tbl_membership', 'add-membership', '/admin/membership-plans/add'],
  ['membership_list.php', 'tbl_membership', 'memberships', '/admin/membership-plans'],
  ['manage_page.php', 'tbl_pages', 'add-page', '/admin/website-pages/add'],
  ['pages_list.php', 'tbl_pages', 'pages', '/admin/website-pages'],
  ['add_blog.php', 'tbl_pages', 'add-blog', '/admin/blogs/add'],
  ['leads_list.php', 'tbl_register', 'online-leads', '/admin/online-leads'],
  ['add_testimonial.php', 'tbl_testimonials', 'add-testimonial', '/admin/testimonials/add'],
  ['list_testimonial.php', 'tbl_testimonials', 'testimonials', '/admin/testimonials'],
  ['registration_list.php', 'tbl_register', 'registrations', '/admin/registrations'],
  ['add_Interested.php', 'tbl_profiles_follow', 'add-lead', '/admin/local-leads/add'],
  ['interested_list.php', 'tbl_profiles_follow', 'local-leads', '/admin/local-leads'],
  ['my_follow_up.php?id=51', 'tbl_profiles_follow', 'follow-ups', '/admin/follow-ups'],
];

test('every supplied secondary menu link has a dedicated page destination', () => {
  for (const [link, table, view, path] of pages) {
    assert.deepEqual(pageForLink(link), { table, view, path });
    assert.equal(destination(link, 'master_admin'), path);
  }
  assert.equal(new Set(pages.map(page => page[3])).size, 26);
});

test('menu links cannot select arbitrary tables, views, or external paths', () => {
  assert.equal(pageForLink('unknown.php'), null);
  assert.equal(pageForLink('https://example.com'), null);
  assert.equal(destination('unknown.php', 'master_admin'), null);
});
