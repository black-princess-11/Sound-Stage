
import React from "react";
import "bootstrap/dist/css/bootstrap.min.css";

import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useLocation,
} from "react-router-dom";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";

import { ThemeProvider } from "./context/ThemeContext";

// Admin Components
import AdminProjects from "./Admin/pages/AdminProjects";
import AdminLayout from "./Admin/components/AdminLayout";
import AdminDashboard from "./Admin/pages/AdminDashboard";
import AdminUsers from "./Admin/pages/AdminUsers";
import AdminDemos from "./Admin/pages/AdminDemos";
import AdminComments from "./Admin/pages/AdminComments";

// User Pages
import ForgotPassword from "./pages/ForgotPassword";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Explore from "./pages/Explore";
import Collaborators from "./pages/Collaborators";
import Projects from "./pages/Projects";
import Messages from "./pages/Messages";
import Profile from "./pages/Profile";
import ResetPassword from "./pages/ResetPassword";
import UploadDemo from "./pages/UploadDemo";
import Invitations from "./pages/Invitations";

import "./App.css";
import "./css/theme.css";
import "./css/responsive.css";

function AppLayout() {
  const location = useLocation();

  const isAuthPage =
    location.pathname === "/login" ||
    location.pathname === "/register";

  const isAdminPage =
    location.pathname.startsWith("/admin");

  const hideUserLayout = isAuthPage || isAdminPage;

  return (
    <>
      {!hideUserLayout && <Navbar />}

      <main className="app-main">
        <Routes>
          {/* User Authentication */}
          <Route
            path="/"
            element={<Navigate to="/login" replace />}
          />

          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          <Route
            path="/forgot-password"
            element={<ForgotPassword />}
          />

          <Route
            path="/reset-password/:token"
            element={<ResetPassword />}
          />

          {/* Protected Admin Pages */}
          <Route path="/admin" element={<AdminLayout />}>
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

          {/* User Pages */}
          <Route path="/home" element={<Home />} />
          <Route path="/explore" element={<Explore />} />

          <Route
            path="/collaborators"
            element={<Collaborators />}
          />

          <Route path="/projects" element={<Projects />} />
          <Route path="/messages" element={<Messages />} />
          <Route path="/profile" element={<Profile />} />

          <Route
            path="/upload-demo"
            element={<UploadDemo />}
          />

          <Route
            path="/invitations"
            element={<Invitations />}
          />

          {/* Default Route */}
          <Route
            path="*"
            element={<Navigate to="/login" replace />}
          />
        </Routes>
      </main>

      {!hideUserLayout && <Footer />}
    </>
  );
}

function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <AppLayout />
      </BrowserRouter>
    </ThemeProvider>
  );
}

export default App;
