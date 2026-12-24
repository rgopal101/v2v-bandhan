import { Route } from "react-router-dom";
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

export function AdminModuleRoutes() {
  return <>
    <Route path="users/add" element={<AdminUsersPage mode="add"/>}/>
    <Route path="users" element={<AdminUsersPage/>}/>
    <Route path="users/deleted" element={<AdminUsersPage mode="deleted"/>}/>
    <Route path="login-history" element={<AdminLoginHistoryPage/>}/>
    <Route path="menus/primary" element={<AdminMenusPage mode="primary"/>}/>
    <Route path="menus/permissions" element={<AdminMenuPermissionsPage/>}/>
    <Route path="menus/secondary" element={<AdminMenusPage mode="secondary"/>}/>
    <Route path="tags" element={<AdminTagsPage/>}/>
    <Route path="tag-types" element={<AdminTagsPage mode="tag-type"/>}/>
    <Route path="members" element={<AdminMembersPage/>}/>
    <Route path="members/add" element={<AdminMembersPage mode="add"/>}/>
    <Route path="locations/countries" element={<AdminCountriesPage/>}/>
    <Route path="locations/states" element={<AdminStatesPage/>}/>
    <Route path="locations/cities" element={<AdminCitiesPage/>}/>
    <Route path="membership-plans/add" element={<AdminMembershipPlansPage mode="add"/>}/>
    <Route path="membership-plans" element={<AdminMembershipPlansPage/>}/>
    <Route path="website-pages/add" element={<AdminWebsitePagesPage mode="add"/>}/>
    <Route path="website-pages" element={<AdminWebsitePagesPage/>}/>
    <Route path="blogs/add" element={<AdminBlogsPage mode="add"/>}/>
    <Route path="online-leads" element={<AdminOnlineLeadsPage/>}/>
    <Route path="testimonials/add" element={<AdminTestimonialsPage mode="add"/>}/>
    <Route path="testimonials" element={<AdminTestimonialsPage/>}/>
    <Route path="registrations" element={<AdminRegistrationsPage/>}/>
    <Route path="local-leads/add" element={<AdminLocalLeadsPage mode="add"/>}/>
    <Route path="local-leads" element={<AdminLocalLeadsPage/>}/>
    <Route path="follow-ups" element={<AdminLocalLeadsPage mode="follow-ups"/>}/>
  </>;
}
