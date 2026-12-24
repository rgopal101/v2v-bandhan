import { Router } from 'express';
import { pool, query } from '../db.js';
import { asyncHandler, fail, ok } from '../utils/http.js';
import { authenticate, adminOnly, masterOnly } from '../middleware/auth.js';
import { buildMenu } from '../utils/admin-menu.js';
import users from './users.js';
import loginHistory from './login-history.js';
import menus from './menus.js';
import menuPermissions from './menu-permissions.js';
import tags from './tags.js';
import members from './members.js';
import countries from './countries.js';
import states from './states.js';
import cities from './cities.js';
import membershipPlans from './membership-plans.js';
import websitePages from './website-pages.js';
import blogs from './blogs.js';
import onlineLeads from './online-leads.js';
import registrations from './registrations.js';
import testimonials from './testimonials.js';
import localLeads from './local-leads.js';
import contacts from './contacts.js';

import memberDetails from './member-details.js';
import memberAddresses from './member-addresses.js';
import memberEducation from './member-education.js';
import memberOccupations from './member-occupations.js';
const router = Router();
router.use(authenticate, adminOnly);
router.use('/member-details',memberDetails);
router.use('/member-addresses',memberAddresses);
router.use('/member-education',memberEducation);
router.use('/member-occupations',memberOccupations);

router.get('/menu', asyncHandler(async (req, res) => {
  const rows = await query('SELECT id,name,link,idmenu,ord,icon,del FROM tbl_menu WHERE del=0 ORDER BY ord,id');
  const grants = await query(`SELECT DISTINCT m.idpmenu,m.idmenu,m.uf FROM tbl_menuperm m
    JOIN tbl_perm p ON p.id_for=m.utype AND p.uf=1
    JOIN tbl_tags t ON t.id=p.id_for AND t.idtp=1 AND t.del=0
    WHERE p.id_user=?`, [req.user.id]);
  ok(res, buildMenu(rows, grants, req.user.role), 'Menu loaded');
}));

router.get('/dashboard', asyncHandler(async (req, res) => {
  const [members, active, pending, plans, employees, leads, today] = await Promise.all([
    query('SELECT COUNT(*) total FROM tbl_profiles WHERE del=0'),
    query("SELECT COUNT(*) total FROM tbl_profiles WHERE del=0 AND status='Active'"),
    query("SELECT COUNT(*) total FROM tbl_register WHERE status='Pending'"),
    query('SELECT COUNT(*) total FROM tbl_membership WHERE del=0'),
    query('SELECT COUNT(*) total FROM tbl_user WHERE del_status=0'),
    query('SELECT COUNT(*) total FROM tbl_register WHERE DATE(created_at)=CURDATE()'),
    query('SELECT COUNT(*) total FROM tbl_profiles WHERE DATE(created_at)=CURDATE()'),
  ]);
  ok(res, {
    members: members[0].total,
    activeMembers: active[0].total,
    pendingRegistrations: pending[0].total,
    membershipPlans: plans[0].total,
    employees: employees[0].total,
    newRegistrationsToday: leads[0].total,
    newProfilesToday: today[0].total,
  });
}));

router.use('/users', masterOnly, users);
router.use('/login-history', masterOnly, loginHistory);
router.use('/menus', masterOnly, menus);
router.use('/menu-permissions', masterOnly, menuPermissions);
router.use('/tags', tags);
router.use('/members', members);
router.use('/countries', countries);
router.use('/states', states);
router.use('/cities', cities);
router.use('/membership-plans', membershipPlans);
router.use('/website-pages', websitePages);
router.use('/blogs', blogs);
router.use('/online-leads', onlineLeads);
router.use('/testimonials', testimonials);
router.use('/local-leads', localLeads);
router.use('/contacts', contacts);

// Kept for the existing dashboard and older registration-status callers.
router.patch('/registrations/:id/status', asyncHandler(async (req, res) => {
  const status = String(req.body.status || '');
  if (!['Pending', 'Completed'].includes(status)) return fail(res, 400, 'Invalid registration status');
  const [result] = await pool.execute('UPDATE tbl_register SET status=? WHERE id=?', [status, req.params.id]);
  ok(res, { affectedRows: result.affectedRows }, 'Registration status updated');
}));
router.use('/registrations', registrations);

export default router;
