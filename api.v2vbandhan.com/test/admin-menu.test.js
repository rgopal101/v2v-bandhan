import { test } from 'node:test';
import assert from 'node:assert/strict';
import {buildMenu,destination} from '../src/utils/admin-menu.js';
const row=(id,link,idmenu=0,ord=0,del=0)=>({id,name:'Menu '+id,link,idmenu,ord,del,icon:''});
test('orders database menus and excludes deleted records',()=>{
 const menu=buildMenu([row(1,'dashboard.php',0,2),row(2,'#',0,1),row(3,'dashboard.php',0,0,1)],[],'master_admin');
 assert.deepEqual(menu.map(m=>m.id),[2,1]);
});
test('ordinary admins see only granted leaves; a child grant includes its group without granting a parent link',()=>{
 const rows=[row(1,'#'),row(2,'members_list.php',1),row(3,'membership_list.php',1)];
 const menu=buildMenu(rows,[{uf:2,idpmenu:1,idmenu:2}],'admin');
 assert.equal(menu[0].to,null);assert.deepEqual(menu[0].children.map(m=>m.id),[2]);
 assert.deepEqual(buildMenu(rows,[],'admin'),[]);
});
test('restricted account/menu pages remain hidden even with a menu grant',()=>{
 assert.deepEqual(buildMenu([row(1,'user_list.php')],[{uf:1,idpmenu:1}],'admin'),[]);
 assert.equal(destination('user_list.php','master_admin'),'/admin/user_list');
});
test('unsafe and unsupported links never become navigable',()=>{
 for(const link of ['javascript:alert(1)','https://example.com','//example.com','unknown_page.php']) assert.equal(destination(link,'master_admin'),null);
});
test('cycles and orphans do not render',()=>{
 assert.deepEqual(buildMenu([row(1,'#',2),row(2,'#',1),row(3,'#',99)],[],'master_admin'),[]);
});

test('extensionless links keep hierarchy and restricted modules stay hidden',()=>{
 const rows=[row(3,'#'),row(22,'p_menu',3),row(24,'menu_perm',3),row(26,'s_menu',3)];
 const menu=buildMenu(rows,[],'master_admin');
 assert.deepEqual(menu[0].children.map(item=>item.to),['/admin/p_menu','/admin/menu_perm','/admin/s_menu']);
 assert.deepEqual(buildMenu(rows,[{uf:2,idpmenu:3,idmenu:22}],'admin'),[]);
 assert.equal(destination('dashboard','master_admin'),'/admin');
});
