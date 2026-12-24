import { Navigate, Route } from "react-router-dom";
import AdminUsersPage from "@/pages/admin/users";
import AdminLoginHistoryPage from "@/pages/admin/login-history";
import AdminMenusPage from "@/pages/admin/menus";
import AdminMenuPermissionsPage from "@/pages/admin/menu-permissions";
import AdminTagsPage from "@/pages/admin/tags";
import AdminMembersPage from "@/pages/admin/members";
import AdminCountriesPage from "@/pages/admin/countries";
import AdminStatesPage from "@/pages/admin/states";
import AdminCitiesPage from "@/pages/admin/cities";
import AdminMembershipPlansPage from "@/pages/admin/membership-plans";
import AdminWebsitePagesPage from "@/pages/admin/website-pages";
import AdminBlogsPage from "@/pages/admin/blogs";
import AdminOnlineLeadsPage from "@/pages/admin/online-leads";
import AdminRegistrationsPage from "@/pages/admin/registrations";
import AdminTestimonialsPage from "@/pages/admin/testimonials";
import AdminLocalLeadsPage from "@/pages/admin/local-leads";
import { adminPages } from "@/lib/admin-pages";

export function AdminModuleRoutes() {
  return <>
    <Route path="add_user.php" element={<AdminUsersPage mode="add"/>}/>
    <Route path="user_list.php" element={<AdminUsersPage/>}/>
    <Route path="del_user_list.php" element={<AdminUsersPage mode="deleted"/>}/>
    <Route path="login_history.php" element={<AdminLoginHistoryPage/>}/>
    <Route path="p_menu.php" element={<AdminMenusPage mode="primary"/>}/>
    <Route path="menu_perm.php" element={<AdminMenuPermissionsPage/>}/>
    <Route path="s_menu.php" element={<AdminMenusPage mode="secondary"/>}/>
    <Route path="manage_tags.php" element={<AdminTagsPage/>}/>
    <Route path="tag_type.php" element={<AdminTagsPage mode="tag-type"/>}/>
    <Route path="members_list.php" element={<AdminMembersPage/>}/>
    <Route path="add_member.php" element={<AdminMembersPage mode="add"/>}/>
    <Route path="manage_country.php" element={<AdminCountriesPage/>}/>
    <Route path="manage_state.php" element={<AdminStatesPage/>}/>
    <Route path="manage_city.php" element={<AdminCitiesPage/>}/>
    <Route path="add_membership_plan.php" element={<AdminMembershipPlansPage mode="add"/>}/>
    <Route path="membership_list.php" element={<AdminMembershipPlansPage/>}/>
    <Route path="manage_page.php" element={<AdminWebsitePagesPage mode="add"/>}/>
    <Route path="pages_list.php" element={<AdminWebsitePagesPage/>}/>
    <Route path="add_blog.php" element={<AdminBlogsPage mode="add"/>}/>
    <Route path="leads_list.php" element={<AdminOnlineLeadsPage/>}/>
    <Route path="add_testimonial.php" element={<AdminTestimonialsPage mode="add"/>}/>
    <Route path="list_testimonial.php" element={<AdminTestimonialsPage/>}/>
    <Route path="registration_list.php" element={<AdminRegistrationsPage/>}/>
    <Route path="add_Interested.php" element={<AdminLocalLeadsPage mode="add"/>}/>
    <Route path="interested_list.php" element={<AdminLocalLeadsPage/>}/>
    <Route path="my_follow_up.php" element={<AdminLocalLeadsPage mode="follow-ups"/>}/>
    {adminPages.map(page => <Route
      key={page.legacyPath}
      path={page.legacyPath.slice("/admin/".length)}
      element={<Navigate to={page.path} replace/>}
    />)}
  </>;
}
