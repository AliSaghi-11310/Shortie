import { Navigate, Outlet, Route, Routes } from "react-router-dom";
import Navbar from "./components/Navbar";
import CreateLink from "./pages/CreateLink";
import Dashboard from "./pages/Dashboard";
import Login from "./pages/Login";
import MyLinks from "./pages/MyLinks";
import Profile from "./pages/Profile";
import Register from "./pages/Register";

function AppLayout() {
  return (
    <>
      <Navbar />
      <main className="container page">
        <Outlet />
      </main>
    </>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route element={<AppLayout />}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/links" element={<MyLinks />} />
        <Route path="/create" element={<CreateLink />} />
        <Route path="/profile" element={<Profile />} />
      </Route>

      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}
