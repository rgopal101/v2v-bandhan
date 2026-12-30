import { Navigate, Route, useLocation } from "react-router-dom";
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
import WebsitePageEditor from "@/pages/admin/website-page-editor";
import AdminWebsitePagesPage from "@/pages/admin/website-pages";
import AdminBlogsPage from "@/pages/admin/blogs";
import AdminOnlineLeadsPage from "@/pages/admin/online-leads";
import AdminRegistrationsPage from "@/pages/admin/registrations";
import AdminTestimonialsPage from "@/pages/admin/testimonials";
import AdminLocalLeadsPage from "@/pages/admin/local-leads";
import { adminPages } from "@/lib/admin-pages";

function LegacyPhpRedirect({ destination }: { destination: string }) {
  const { search } = useLocation();
  return <Navigate to={destination.split("?")[0] + (search || (destination.includes("?") ? destination.slice(destination.indexOf("?")) : ""))} replace/>;
}

export function AdminModuleRoutes() {
  return <>
    <Route path="add_user" element={<AdminUsersPage mode="add"/>}/>
    <Route path="user_list" element={<AdminUsersPage/>}/>
    <Route path="del_user_list" element={<AdminUsersPage mode="deleted"/>}/>
    <Route path="login_history" element={<AdminLoginHistoryPage/>}/>
    <Route path="p_menu" element={<AdminMenusPage mode="primary"/>}/>
    <Route path="menu_perm" element={<AdminMenuPermissionsPage/>}/>
    <Route path="s_menu" element={<AdminMenusPage mode="secondary"/>}/>
    <Route path="manage_tags" element={<AdminTagsPage/>}/>
    <Route path="tag_type" element={<AdminTagsPage mode="tag-type"/>}/>
    <Route path="members_list" element={<AdminMembersPage/>}/>
    <Route path="add_member" element={<AdminMembersPage mode="add"/>}/>
    <Route path="manage_country" element={<AdminCountriesPage/>}/>
    <Route path="manage_state" element={<AdminStatesPage/>}/>
    <Route path="manage_city" element={<AdminCitiesPage/>}/>
    <Route path="add_membership_plan" element={<AdminMembershipPlansPage mode="add"/>}/>
    <Route path="membership_list" element={<AdminMembershipPlansPage/>}/>
    <Route path="manage_page" element={<Navigate to="/admin/pages/add" replace/>}/>
    <Route path="pages/add" element={<WebsitePageEditor mode="add"/>}/>
    <Route path="pages/edit/:id" element={<WebsitePageEditor mode="edit"/>}/>
    <Route path="pages_list" element={<AdminWebsitePagesPage/>}/>
    <Route path="add_blog" element={<AdminBlogsPage mode="add"/>}/>
    <Route path="leads_list" element={<AdminOnlineLeadsPage/>}/>
    <Route path="add_testimonial" element={<AdminTestimonialsPage mode="add"/>}/>
    <Route path="list_testimonial" element={<AdminTestimonialsPage/>}/>
    <Route path="registration_list" element={<AdminRegistrationsPage/>}/>
    <Route path="add_Interested" element={<AdminLocalLeadsPage mode="add"/>}/>
    <Route path="interested_list" element={<AdminLocalLeadsPage/>}/>
    <Route path="my_follow_up" element={<AdminLocalLeadsPage mode="follow-ups"/>}/>
    {adminPages.map(page => <Route
      key={`${page.path}-php`}
      path={`${page.path.slice("/admin/".length).split("?")[0]}.php`}
      element={<LegacyPhpRedirect destination={page.path}/>}
    />)}
    {adminPages.map(page => <Route
      key={page.legacyPath}
      path={page.legacyPath.slice("/admin/".length)}
      element={<Navigate to={page.path} replace/>}
    />)}
  </>;
}
