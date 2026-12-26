import { useEffect, useState } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { api, getToken } from "./api";
import Shell from "./components/Shell";
import type { Me } from "./types";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Portal from "./pages/Portal";
import Dashboard from "./pages/Dashboard";
import Products from "./pages/Products";
import Customers from "./pages/Customers";
import Warranty from "./pages/Warranty";
import Requests from "./pages/Requests";
import Claims from "./pages/Claims";
import Repairs from "./pages/Repairs";
import Network from "./pages/Network";
import Technicians from "./pages/Technicians";
import Analytics from "./pages/Analytics";
import Notifications from "./pages/Notifications";
import Billing from "./pages/Billing";
import Settings from "./pages/Settings";
import MyProducts from "./pages/MyProducts";
import Profile from "./pages/Profile";
import Organizations from "./pages/Organizations";
import PlatformUsers from "./pages/PlatformUsers";
import AuditLogs from "./pages/AuditLogs";
import Help from "./pages/Help";
import Payments from "./pages/Payments";
import { Home, Features, Solutions, Industries, Pricing, About, Docs, Contact, Privacy, Terms } from "./pages/PublicSite";

function Protected({ children }: { children: (me: Me) => React.ReactNode }) {
  const [me, setMe] = useState<Me | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (!getToken()) { setFailed(true); return; }
    api<Me>("/auth/me/").then(setMe).catch(() => setFailed(true));
  }, []);
  if (failed) return <Navigate to="/login" replace />;
  if (!me) return <div className="p-10 text-slate-500">Loading…</div>;
  return <Shell me={me}>{children(me)}</Shell>;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/features" element={<Features />} />
        <Route path="/solutions" element={<Solutions />} />
        <Route path="/industries" element={<Industries />} />
        <Route path="/pricing" element={<Pricing />} />
        <Route path="/about" element={<About />} />
        <Route path="/docs" element={<Docs />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/privacy" element={<Privacy />} />
        <Route path="/terms" element={<Terms />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/portal" element={<Portal />} />
        <Route path="/app" element={<Protected>{(me) => <Dashboard me={me} />}</Protected>} />
        <Route path="/app/products" element={<Protected>{() => <Products />}</Protected>} />
        <Route path="/app/customers" element={<Protected>{() => <Customers />}</Protected>} />
        <Route path="/app/warranty" element={<Protected>{() => <Warranty />}</Protected>} />
        <Route path="/app/requests" element={<Protected>{(me) => <Requests me={me} />}</Protected>} />
        <Route path="/app/claims" element={<Protected>{(me) => <Claims me={me} />}</Protected>} />
        <Route path="/app/repairs" element={<Protected>{(me) => <Repairs me={me} />}</Protected>} />
        <Route path="/app/network" element={<Protected>{(me) => <Network me={me} />}</Protected>} />
        <Route path="/app/technicians" element={<Protected>{(me) => <Technicians me={me} />}</Protected>} />
        <Route path="/app/analytics" element={<Protected>{() => <Analytics />}</Protected>} />
        <Route path="/app/notifications" element={<Protected>{() => <Notifications />}</Protected>} />
        <Route path="/app/billing" element={<Protected>{() => <Billing />}</Protected>} />
        <Route path="/app/settings" element={<Protected>{() => <Settings />}</Protected>} />
        <Route path="/app/my-products" element={<Protected>{() => <MyProducts />}</Protected>} />
        <Route path="/app/profile" element={<Protected>{() => <Profile />}</Protected>} />
        <Route path="/app/organizations" element={<Protected>{() => <Organizations />}</Protected>} />
        <Route path="/app/platform-users" element={<Protected>{() => <PlatformUsers />}</Protected>} />
        <Route path="/app/audit" element={<Protected>{() => <AuditLogs />}</Protected>} />
        <Route path="/app/help" element={<Protected>{(me) => <Help me={me} />}</Protected>} />
        <Route path="/app/payments" element={<Protected>{() => <Payments />}</Protected>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
