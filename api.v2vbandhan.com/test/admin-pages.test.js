import { test } from 'node:test';
import assert from 'node:assert/strict';
import { destination } from '../src/utils/admin-menu.js';
import { pageForLink } from '../src/utils/admin-pages.js';

const pages = [
  ['add_user.php', 'tbl_user', 'add-user'],
  ['user_list.php', 'tbl_user', 'users'],
  ['del_user_list.php', 'tbl_user', 'deleted-users'],
  ['login_history.php', 'tbl_userlog', 'login-history'],
  ['p_menu.php', 'tbl_menu', 'primary-menu'],
  ['menu_perm.php', 'tbl_menuperm', 'menu-permissions'],
  ['s_menu.php', 'tbl_menu', 'secondary-menu'],
  ['manage_tags.php', 'tbl_tags', 'tags'],
  ['tag_type.php', 'tbl_tags', 'tag-types'],
  ['members_list.php', 'tbl_profiles', 'members'],
  ['add_member.php', 'tbl_profiles', 'add-member'],
  ['manage_country.php', 'tbl_country', 'countries'],
  ['manage_state.php', 'tbl_state', 'states'],
  ['manage_city.php', 'tbl_city', 'cities'],
  ['add_membership_plan.php', 'tbl_membership', 'add-membership'],
  ['membership_list.php', 'tbl_membership', 'memberships'],
  ['manage_page.php', 'tbl_pages', 'add-page'],
  ['pages_list.php', 'tbl_pages', 'pages'],
  ['add_blog.php', 'tbl_pages', 'add-blog'],
  ['leads_list.php', 'tbl_register', 'online-leads'],
  ['add_testimonial.php', 'tbl_testimonials', 'add-testimonial'],
  ['list_testimonial.php', 'tbl_testimonials', 'testimonials'],
  ['registration_list.php', 'tbl_register', 'registrations'],
  ['add_Interested.php', 'tbl_profiles_follow', 'add-lead'],
  ['interested_list.php', 'tbl_profiles_follow', 'local-leads'],
  ['my_follow_up.php?id=51', 'tbl_profiles_follow', 'follow-ups'],
];

test('every supplied secondary menu link keeps its exact database filename and query', () => {
  for (const [link, table, view] of pages) {
    const path = `/admin/${link}`;
    assert.deepEqual(pageForLink(link), { table, view, path });
    assert.equal(destination(link, 'master_admin'), path);
  }
  assert.equal(new Set(pages.map(page => `/admin/${page[0]}`)).size, 26);
});

test('menu links cannot select arbitrary tables, views, or external paths', () => {
  assert.equal(pageForLink('unknown.php'), null);
  assert.equal(pageForLink('https://example.com'), null);
  assert.equal(destination('unknown.php', 'master_admin'), null);
});
