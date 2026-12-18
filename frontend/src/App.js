
import React from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  Outlet,
  useLocation,
} from "react-router-dom";
import "bootstrap/dist/css/bootstrap.min.css";
// Theme
import { ThemeProvider } from "./context/ThemeContext";

// Existing User Navbar and Footer
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";

// Public Navbar and Footer
import PublicNavbar from "./User/components/PublicNavbar";
import PublicFooter from "./User/components/PublicFooter";

// Authentication Pages
import Login from "./pages/Login";
import Register from "./pages/Register";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";

// Logged-in User Pages
import Home from "./pages/Home";
import UserExplore from "./pages/Explore";
import UserCollaborators from "./pages/Collaborators";
import UserProjects from "./pages/Projects";
import Messages from "./pages/Messages";
import Profile from "./pages/Profile";
import UploadDemo from "./pages/UploadDemo";
import Invitations from "./pages/Invitations";

// Public Website Pages
import PublicHome from "./User/pages/PublicHome";
import PublicExplore from "./User/pages/Explore";
import PublicCollaborators from "./User/pages/Collaborators";
import PublicProjects from "./User/pages/Projects";
import About from "./User/pages/About";
import Contact from "./User/pages/Contact";

// Admin Components
import AdminLayout from "./Admin/components/AdminLayout";

// Admin Pages
import AdminDashboard from "./Admin/pages/AdminDashboard";
import AdminUsers from "./Admin/pages/AdminUsers";
import AdminDemos from "./Admin/pages/AdminDemos";
import AdminProjects from "./Admin/pages/AdminProjects";
import AdminComments from "./Admin/pages/AdminComments";

// Global CSS
import "./App.css";
import "./css/theme.css";
import "./css/responsive.css";


// ========================================
// PROTECTED USER ROUTE
// ========================================

const ProtectedRoute = () => {
  const token = localStorage.getItem("token");

  if (!token) {
    return (
      <Navigate
        to="/login"
        replace
      />
    );
  }

  return <Outlet />;
};


// ========================================
// ADMIN PROTECTED ROUTE
// ========================================

const AdminRoute = () => {
  const token = localStorage.getItem("token");

  let user = {};

  try {
    user = JSON.parse(localStorage.getItem("user") || "{}");
  } catch (error) {
    user = {};
  }

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  if (user.role !== "admin") {
    return <Navigate to="/home" replace />;
  }

  return <Outlet />;
};


// ========================================
// APPLICATION LAYOUT
// ========================================

const AppLayout = () => {
  const location = useLocation();
  const pathname = location.pathname;

  // Public website routes
  const publicRoutes = [
    "/",
    "/about",
    "/contact",
    "/explore",
    "/collaborators",
    "/projects",
  ];

  // Authentication routes
  const authRoutes = [
    "/login",
    "/register",
    "/forgot-password",
  ];

  const isPublicPage = publicRoutes.includes(pathname);

  const isAuthPage =
    authRoutes.includes(pathname) ||
    pathname.startsWith("/reset-password");

  const isAdminPage = pathname.startsWith("/admin");

  return (
    <>
      {/* Public Navbar */}
      {isPublicPage && <PublicNavbar />}

      {/* Logged-in User Navbar */}
      {!isPublicPage && !isAuthPage && !isAdminPage && (
        <Navbar />
      )}

      <main className="app-main">
        <Outlet />
      </main>

      {/* Public Footer */}
      {isPublicPage && <PublicFooter />}

      {/* Logged-in User Footer */}
      {!isPublicPage && !isAuthPage && !isAdminPage && (
        <Footer />
      )}
    </>
  );
};


// ========================================
// MAIN APP
// ========================================

const App = () => {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <Routes>

          <Route element={<AppLayout />}>

            {/* =================================
                PUBLIC WEBSITE
            ================================= */}

            <Route
              path="/"
              element={<PublicHome />}
            />

            <Route
              path="/about"
              element={<About />}
            />

            <Route
              path="/contact"
              element={<Contact />}
            />

            <Route
              path="/explore"
              element={<PublicExplore />}
            />

            <Route
              path="/collaborators"
              element={<PublicCollaborators />}
            />

            <Route
              path="/projects"
              element={<PublicProjects />}
            />


            {/* =================================
                AUTHENTICATION
            ================================= */}

            <Route
              path="/login"
              element={<Login />}
            />

            <Route
              path="/register"
              element={<Register />}
            />

            <Route
              path="/forgot-password"
              element={<ForgotPassword />}
            />

            <Route
              path="/reset-password/:token"
              element={<ResetPassword />}
            />


            {/* =================================
                PROTECTED USER PAGES
            ================================= */}

            <Route element={<ProtectedRoute />}>

              <Route
                path="/home"
                element={<Home />}
              />

              <Route
                path="/user/explore"
                element={<UserExplore />}
              />

              <Route
                path="/user/collaborators"
                element={<UserCollaborators />}
              />

              <Route
                path="/user/projects"
                element={<UserProjects />}
              />

              <Route
                path="/messages"
                element={<Messages />}
              />

              <Route
                path="/profile"
                element={<Profile />}
              />

              <Route
                path="/upload-demo"
                element={<UploadDemo />}
              />

              <Route
                path="/invitations"
                element={<Invitations />}
              />

            </Route>


            {/* =================================
                PROTECTED ADMIN PAGES
            ================================= */}

            <Route element={<AdminRoute />}>

              <Route
                path="/admin"
                element={<AdminLayout />}
              >

                <Route
                  index
                  element={
                    <Navigate
                      to="dashboard"
                      replace
                    />
                  }
                />

                <Route
                  path="dashboard"
                  element={<AdminDashboard />}
                />

                <Route
                  path="users"
                  element={<AdminUsers />}
                />

                <Route
                  path="demos"
                  element={<AdminDemos />}
                />

                <Route
                  path="projects"
                  element={<AdminProjects />}
                />

                <Route
                  path="comments"
                  element={<AdminComments />}
                />

              </Route>

            </Route>


            {/* =================================
                PAGE NOT FOUND
            ================================= */}

            <Route
              path="*"
              element={<Navigate to="/" replace />}
            />

          </Route>

        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  );
};

export default App;
