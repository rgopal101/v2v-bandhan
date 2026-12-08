import { Routes, Route, Link, Navigate, useLocation } from "react-router-dom";
import Home from "@/pages/index";
import Compare from "@/pages/compare";
import Contact from "@/pages/contact";
import Favorites from "@/pages/favorites";
import Membership from "@/pages/membership";
import ProfileDetail from "@/pages/profiles.id";
import Search from "@/pages/search";
import SuccessStories from "@/pages/success-stories";
import AdminLayout from "@/pages/admin";
import AdminIndex from "@/pages/admin.index";
import AdminProfiles from "@/pages/admin.profiles";
import AdminMemberships from "@/pages/admin.memberships";
import AdminStories from "@/pages/admin.stories";
import AdminInquiries from "@/pages/admin.inquiries";
import AdminData from "@/pages/admin.data";
import PageDetail from "./pages/pageDetail";
import Login from "./pages/login";
import ViewMembership from './pages/ViewMembership'
import MyProfile from "./pages/myProfile";
import AdminLogin from "./pages/admin.login";
import type { ReactElement } from "react";

function AdminGate({ children }: { children: ReactElement }) {
  const location = useLocation();
  return sessionStorage.getItem("v2v_admin_token") ? children : <Navigate to="/admin/login" replace state={{ from: location.pathname }} />;
}

function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/compare" element={<Compare />} />
      <Route path="/contact" element={<Contact />} />
      <Route path="/favorites" element={<Favorites />} />
      <Route path="/membership" element={<Membership />} />
      <Route path="/membership/:name" element={<ViewMembership />} />
      <Route path="/profiles/:id" element={<ProfileDetail />} />
      <Route path="/search" element={<Search />} />
      <Route path="/browse" element={<Navigate to="/search" replace />} />
      <Route path="/terms" element={<Navigate to="/terms-condition" replace />} />
      <Route path="/privacy" element={<Navigate to="/privacy-policy" replace />} />
      <Route path="/success-stories" element={<SuccessStories />} />
      <Route path="/myprofile" element={<MyProfile />} />
      <Route path="/:slug" element={<PageDetail />} />
      <Route path="/login" element={<Login />} />
      <Route path="/admin/login" element={<AdminLogin />} />
      <Route path="/admin" element={<AdminGate><AdminLayout /></AdminGate>}>
   

        <Route index element={<AdminIndex />} />
        <Route path="profiles" element={<AdminProfiles />} />
        <Route path="memberships" element={<AdminMemberships />} />
        <Route path="stories" element={<AdminStories />} />
        <Route path="inquiries" element={<AdminInquiries />} />
        <Route path="data" element={<AdminData />} />
      </Route>
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
