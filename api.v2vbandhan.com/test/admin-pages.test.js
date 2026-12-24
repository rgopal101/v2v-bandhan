import { test } from 'node:test';
import assert from 'node:assert/strict';
import { destination } from '../src/utils/admin-menu.js';
import { pageForLink, pageView } from '../src/utils/admin-pages.js';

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

test('every supplied secondary menu link has a matching list or form destination', () => {
  for (const [link, table, view] of pages) {
    assert.deepEqual(pageForLink(link), { table, view });
    assert.equal(destination(link, 'master_admin'), `/admin/data?table=${table}&view=${view}`);
  }
});

test('list filters and form defaults are fixed by the validated view', () => {
  assert.equal(pageView('tbl_user', 'users', { id: 7 }).where, '`del_status`=0');
  assert.equal(pageView('tbl_user', 'deleted-users', { id: 7 }).where, '`del_status`=1');
  assert.equal(pageView('tbl_menu', 'primary-menu', { id: 7 }).where, '`idmenu`=0 AND `del`=0');
  assert.equal(pageView('tbl_menu', 'secondary-menu', { id: 7 }).where, '`idmenu`>0 AND `del`=0');
  assert.deepEqual(pageView('tbl_tags', 'tag-types', { id: 7 }).defaults, { idtp: 1, del: 0 });
  assert.deepEqual(pageView('tbl_profiles_follow', 'follow-ups', { id: 7 }).params, [7]);
});

test('a view cannot be used against another table and unknown views are rejected', () => {
  assert.equal(pageView('tbl_user', 'primary-menu', { id: 7 }), null);
  assert.equal(pageView('tbl_user', 'unknown', { id: 7 }), null);
  assert.equal(pageView('tbl_user', '', { id: 7 }), null);
});
