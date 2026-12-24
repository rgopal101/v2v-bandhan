import { test } from 'node:test';
import assert from 'node:assert/strict';
import { destination } from '../src/utils/admin-menu.js';
import { pageForLink } from '../src/utils/admin-pages.js';

const pages = [
  ['add_user', 'tbl_user', 'add-user'],
  ['user_list', 'tbl_user', 'users'],
  ['del_user_list', 'tbl_user', 'deleted-users'],
  ['login_history', 'tbl_userlog', 'login-history'],
  ['p_menu', 'tbl_menu', 'primary-menu'],
  ['menu_perm', 'tbl_menuperm', 'menu-permissions'],
  ['s_menu', 'tbl_menu', 'secondary-menu'],
  ['manage_tags', 'tbl_tags', 'tags'],
  ['tag_type', 'tbl_tags', 'tag-types'],
  ['members_list', 'tbl_profiles', 'members'],
  ['add_member', 'tbl_profiles', 'add-member'],
  ['manage_country', 'tbl_country', 'countries'],
  ['manage_state', 'tbl_state', 'states'],
  ['manage_city', 'tbl_city', 'cities'],
  ['add_membership_plan', 'tbl_membership', 'add-membership'],
  ['membership_list', 'tbl_membership', 'memberships'],
  ['manage_page', 'tbl_pages', 'add-page'],
  ['pages_list', 'tbl_pages', 'pages'],
  ['add_blog', 'tbl_pages', 'add-blog'],
  ['leads_list', 'tbl_register', 'online-leads'],
  ['add_testimonial', 'tbl_testimonials', 'add-testimonial'],
  ['list_testimonial', 'tbl_testimonials', 'testimonials'],
  ['registration_list', 'tbl_register', 'registrations'],
  ['add_Interested', 'tbl_profiles_follow', 'add-lead'],
  ['interested_list', 'tbl_profiles_follow', 'local-leads'],
  ['my_follow_up?id=51', 'tbl_profiles_follow', 'follow-ups'],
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
  assert.equal(pageForLink('unknown'), null);
  assert.equal(pageForLink('https://example.com'), null);
  assert.equal(destination('unknown', 'master_admin'), null);
});

test('old PHP links resolve to extensionless destinations without losing queries', () => {
 for (const [link, table, view] of pages) {
  const [name, query] = link.split('?');
  assert.deepEqual(pageForLink(`${name}.php${query ? '?' + query : ''}`), {table, view, path: `/admin/${link}`});
 }
});
