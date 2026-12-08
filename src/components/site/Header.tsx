import { NavLink, Link, useNavigate } from "react-router-dom";
import {
  Heart,
  Menu,
  Moon,
  Sun,
  X,
  Sparkles,
  LayoutDashboard,
  UserRound,
  LogOut,
  LogIn,
} from "lucide-react";
import { useState } from "react";
import { useLocalList, useTheme } from "@/lib/local-store";
import { cn } from "@/lib/utils";
import logoUrl from "@/assets/v2v-bandhan-logo.png";
import Swal from "sweetalert2";

const NAV: { to: string; label: string; end?: boolean }[] = [
  { to: "/", label: "Home", end: true },
  // { to: "/browse", label: "Browse" },
  { to: "/search", label: "Search" },
  { to: "/membership", label: "Membership" },
  { to: "/success-stories", label: "Success Stories" },
  { to: "/about-us", label: "About" },
  { to: "/contact", label: "Contact" },
];

export function Header() {
  const [open, setOpen] = useState(false);

  const { theme, toggle } = useTheme();
  const fav = useLocalList("mp_favorites");
  const navigate = useNavigate();

  const user_id = sessionStorage.getItem("user_id");
  const adminToken = sessionStorage.getItem("v2v_admin_token");
  const handleLogout = () => {
    sessionStorage.removeItem("user_id");

    Swal.fire({
      icon: "success",
      title: "Logged Out",
      text: "You have been logged out successfully.",
      timer: 1500,
      showConfirmButton: false,
    }).then(() => {
      navigate("/");
    });
  };

  return (
    <>
      {/* ====================================================== */}
      {/* HEADER */}
      {/* ====================================================== */}

      <header className="sticky top-0 z-50 w-full border-b border-border backdrop-blur-xl bg-background/80">
        <div className="container-page flex h-16 w-full items-center justify-between gap-2 sm:gap-4">

          {/* ================================================== */}
          {/* LOGO */}
          {/* ================================================== */}

          <Link
            to="/"
            className="flex min-w-0 shrink-0 items-center"
          >
            <img
              src={logoUrl}
              alt="V2V Bandhan — Your Wedding Partner"
              className="
                h-9
                w-auto
                max-w-[140px]
                object-contain
                sm:h-10
                sm:max-w-[170px]
                md:h-12
                md:max-w-none
              "
            />
          </Link>

          {/* ================================================== */}
          {/* DESKTOP NAV */}
          {/* ================================================== */}

          <div className="hidden min-w-0 flex-1 lg:block">
            <nav className="flex min-w-0 items-center justify-center gap-1 overflow-x-auto scrollbar-hide">
              {NAV.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    cn(
                      "shrink-0 whitespace-nowrap rounded-md px-2 py-2 xl:px-3",
                      "text-xs xl:text-sm font-medium transition-colors",
                      isActive
                        ? "font-semibold text-primary"
                        : "text-muted-foreground hover:text-primary"
                    )
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>
          </div>

          {/* ================================================== */}
          {/* RIGHT SIDE */}
          {/* ================================================== */}

          <div className="flex shrink-0 items-center gap-1 sm:gap-2">

            {/* Favorites */}
            <Link
              to="/favorites"
              className="relative hidden h-9 w-9 shrink-0 place-items-center rounded-full hover:bg-accent transition-colors sm:grid"
            >
              <Heart className="h-4 w-4" />

              {fav.items.length > 0 && (
                <span className="absolute -right-1 -top-1 grid h-4 min-w-4 place-items-center rounded-full px-1 gradient-rose text-[10px] font-bold text-primary-foreground">
                  {fav.items.length}
                </span>
              )}
            </Link>

            {/* Theme */}
            <button
              type="button"
              onClick={toggle}
              className="hidden h-9 w-9 shrink-0 place-items-center rounded-full hover:bg-accent transition-colors sm:grid"
              aria-label="Toggle theme"
            >
              {theme === "dark" ? (
                <Sun className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </button>

            {/* ================================================== */}
            {/* ADMIN / PROFILE */}
            {/* ================================================== */}

            {user_id === null ? (
              <Link
                to={adminToken ? "/admin" : "/admin/login"}
                className="
                  hidden md:inline-flex
                  shrink-0
                  cursor-pointer
                  items-center
                  gap-1.5
                  rounded-full
                  border border-border
                  px-3
                  py-1.5
                  text-xs
                  font-medium
                  transition-colors
                  hover:bg-accent
                "
              >
                <LayoutDashboard className="h-3.5 w-3.5" />
                Admin Login
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => {
                  navigate("/myprofile");
                }}
                className="
                  hidden md:inline-flex
                  shrink-0
                  items-center
                  gap-1.5
                  rounded-full
                  border border-border
                  px-3
                  py-1.5
                  text-xs
                  font-medium
                  transition-colors
                  hover:bg-accent
                "
              >
                <UserRound className="h-3.5 w-3.5" />
                Profile
              </button>
            )}

            {/* ================================================== */}
            {/* LOGIN / LOGOUT */}
            {/* ================================================== */}

            {user_id === null ? (
              <Link
                to="/login"
                className="
                  hidden md:inline-flex
                  shrink-0
                  items-center
                  gap-1.5
                  rounded-full
                  border border-border
                  px-3
                  py-1.5
                  text-xs
                  font-medium
                  transition-colors
                  hover:bg-accent
                "
              >
                <LogIn className="h-3.5 w-3.5" />
                Login
              </Link>
            ) : (
              <button
                type="button"
                onClick={handleLogout}
                className="
                  hidden md:inline-flex
                  shrink-0
                  items-center
                  gap-1.5
                  rounded-full
                  border border-border
                  px-3
                  py-1.5
                  text-xs
                  font-medium
                  transition-colors
                  hover:bg-accent
                "
              >
                <LogOut className="h-3.5 w-3.5" />
                Logout
              </button>
            )}

            {/* ================================================== */}
            {/* PREMIUM */}
            {/* ================================================== */}

            <Link
              to="/membership"
              className="
                hidden md:inline-flex
                shrink-0
                items-center
                gap-1.5
                rounded-full
                gradient-rose
                px-3
                py-2
                text-xs
                font-semibold
                text-primary-foreground
                shadow-card-soft
                transition
                hover:opacity-95
                lg:px-4
                lg:text-sm
              "
            >
              <Sparkles className="h-3.5 w-3.5" />
              Go Premium
            </Link>

            {/* ================================================== */}
            {/* MOBILE MENU BUTTON */}
            {/* ================================================== */}

            <button
              type="button"
              onClick={() => setOpen(true)}
              className="
                grid
                h-9
                w-9
                shrink-0
                place-items-center
                rounded-full
                hover:bg-accent
                lg:hidden
              "
              aria-label="Open menu"
              aria-expanded={open}
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      {/* ====================================================== */}
      {/* MOBILE MENU */}
      {/* ====================================================== */}

      {open && (
        <div className="fixed inset-0 z-[9999] lg:hidden">

          {/* ================================================== */}
          {/* OVERLAY */}
          {/* ================================================== */}

          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setOpen(false)}
          />

          {/* ================================================== */}
          {/* DRAWER */}
          {/* ================================================== */}

          <aside
            className="
              absolute
              right-0
              top-0
              flex
              h-[100dvh]
              w-[85%]
              max-w-sm
              flex-col
              overflow-hidden
              bg-white
              shadow-2xl
              sm:w-[70%]
            "
          >

            {/* ================================================== */}
            {/* DRAWER HEADER */}
            {/* ================================================== */}

            <div
              className="
                flex
                shrink-0
                items-center
                justify-between
                border-b
                border-border
                bg-white
                px-4
                py-4
                sm:px-6
              "
            >
              <span className="font-display text-lg font-bold sm:text-xl">
                Menu
              </span>

              <button
                type="button"
                onClick={() => setOpen(false)}
                className="
                  grid
                  h-9
                  w-9
                  shrink-0
                  place-items-center
                  rounded-full
                  hover:bg-accent
                "
                aria-label="Close menu"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* ================================================== */}
            {/* SCROLLABLE MENU CONTENT */}
            {/* ================================================== */}

            <div className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden overscroll-contain bg-white px-4 py-3 sm:px-6">

              <nav className="flex w-full flex-col gap-1">

                {/* ================================================== */}
                {/* MAIN NAVIGATION */}
                {/* ================================================== */}

                {NAV.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    onClick={() => setOpen(false)}
                    className={({ isActive }) =>
                      cn(
                        "flex min-h-[44px] w-full shrink-0 items-center",
                        "rounded-lg px-3 py-3",
                        "whitespace-nowrap",
                        "text-sm font-medium sm:text-base",
                        "transition-colors hover:bg-accent",
                        isActive && "bg-accent text-primary"
                      )
                    }
                  >
                    {item.label}
                  </NavLink>
                ))}

                {/* ================================================== */}
                {/* FAVORITES */}
                {/* ================================================== */}

                <Link
                  to="/favorites"
                  onClick={() => setOpen(false)}
                  className="
                    flex
                    min-h-[44px]
                    w-full
                    shrink-0
                    items-center
                    rounded-lg
                    px-3
                    py-3
                    whitespace-nowrap
                    text-sm
                    font-medium
                    transition-colors
                    hover:bg-accent
                    sm:text-base
                  "
                >
                  Favorites
                </Link>

                {/* ================================================== */}
                {/* COMPARE */}
                {/* ================================================== */}

                <Link
                  to="/compare"
                  onClick={() => setOpen(false)}
                  className="
                    flex
                    min-h-[44px]
                    w-full
                    shrink-0
                    items-center
                    rounded-lg
                    px-3
                    py-3
                    whitespace-nowrap
                    text-sm
                    font-medium
                    transition-colors
                    hover:bg-accent
                    sm:text-base
                  "
                >
                  Compare
                </Link>

                {/* ================================================== */}
                {/* LOGGED OUT */}
                {/* ================================================== */}

                {user_id === null ? (
                  <>
                    {/* ADMIN */}
                    <Link
                      to={adminToken ? "/admin" : "/admin/login"}
                      onClick={() => setOpen(false)}
                      className="
                        flex
                        min-h-[44px]
                        w-full
                        shrink-0
                        cursor-pointer
                        items-center
                        gap-2
                        rounded-lg
                        px-3
                        py-3
                        whitespace-nowrap
                        text-sm
                        font-medium
                        transition-colors
                        hover:bg-accent
                        sm:text-base
                      "
                    >
                      <LayoutDashboard className="h-5 w-5 shrink-0" />
                      <span>Admin</span>
                    </Link>

                    {/* LOGIN */}
                    <Link
                      to="/login"
                      onClick={() => setOpen(false)}
                      className="
                        flex
                        min-h-[44px]
                        w-full
                        shrink-0
                        items-center
                        gap-2
                        rounded-lg
                        px-3
                        py-3
                        whitespace-nowrap
                        text-sm
                        font-medium
                        transition-colors
                        hover:bg-accent
                        sm:text-base
                      "
                    >
                      <LogIn className="h-5 w-5 shrink-0" />
                      <span>Login</span>
                    </Link>
                  </>
                ) : (
                  <>
                    {/* ================================================== */}
                    {/* MY PROFILE */}
                    {/* ================================================== */}

                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault()
                        setOpen(false);
navigate("/myprofile", {
        state: {
          user_id: user_id,
        },
      });                      }}
                      className="
                        flex
                        min-h-[44px]
                        w-full
                        shrink-0
                        items-center
                        gap-2
                        rounded-lg
                        px-3
                        py-3
                        text-left
                        whitespace-nowrap
                        text-sm
                        font-medium
                        transition-colors
                        hover:bg-accent
                        sm:text-base
                      "
                    >
                      <UserRound className="h-5 w-5 shrink-0" />
                      <span>My Profile</span>
                    </button>

                    {/* ================================================== */}
                    {/* LOGOUT */}
                    {/* ================================================== */}

                    <button
                      type="button"
                      onClick={() => {
                        setOpen(false);
                        handleLogout();
                      }}
                      className="
                        flex
                        min-h-[44px]
                        w-full
                        shrink-0
                        items-center
                        gap-2
                        rounded-lg
                        px-3
                        py-3
                        text-left
                        whitespace-nowrap
                        text-sm
                        font-medium
                        transition-colors
                        hover:bg-accent
                        sm:text-base
                      "
                    >
                      <LogOut className="h-5 w-5 shrink-0" />
                      <span>Logout</span>
                    </button>
                  </>
                )}
              </nav>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}