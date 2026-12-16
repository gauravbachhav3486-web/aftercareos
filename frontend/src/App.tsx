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
import Warranty from "./pages/Warranty";
import Requests from "./pages/Requests";
import Claims from "./pages/Claims";
import Network from "./pages/Network";
import Analytics from "./pages/Analytics";
import Billing from "./pages/Billing";
import Settings from "./pages/Settings";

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
        <Route path="/" element={<Navigate to="/portal" replace />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/portal" element={<Portal />} />
        <Route path="/app" element={<Protected>{(me) => <Dashboard me={me} />}</Protected>} />
        <Route path="/app/products" element={<Protected>{() => <Products />}</Protected>} />
        <Route path="/app/warranty" element={<Protected>{() => <Warranty />}</Protected>} />
        <Route path="/app/requests" element={<Protected>{() => <Requests />}</Protected>} />
        <Route path="/app/claims" element={<Protected>{() => <Claims />}</Protected>} />
        <Route path="/app/network" element={<Protected>{() => <Network />}</Protected>} />
        <Route path="/app/analytics" element={<Protected>{() => <Analytics />}</Protected>} />
        <Route path="/app/billing" element={<Protected>{() => <Billing />}</Protected>} />
        <Route path="/app/settings" element={<Protected>{() => <Settings />}</Protected>} />
        <Route path="*" element={<Navigate to="/portal" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
