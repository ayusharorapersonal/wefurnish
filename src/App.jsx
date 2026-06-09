import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { hasPageAccess } from './config/pages';
import Sidebar from './components/Sidebar';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Inquiries from './pages/Inquiries';
import Projects from './pages/Projects';
import Customers from './pages/Customers';
import Calendar from './pages/Calendar';
import Billing from './pages/Billing';
import Payments from './pages/Payments';
import Tailors from './pages/Tailors';
import Labour from './pages/Labour';
import Vendors from './pages/Vendors';
import KPI from './pages/KPI';
import MasterData from './pages/MasterData';
import Settings from './pages/Settings';

// Wrapper that checks page-level permission
function ProtectedPage({ pageKey, children }) {
  const { user } = useAuth();
  if (!hasPageAccess(user, pageKey)) {
    return (
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 12, background: 'var(--bg)', height: '100vh' }}>
        <div style={{ fontSize: 40 }}>🔒</div>
        <div style={{ fontSize: 18, fontWeight: 600, color: 'var(--text)' }}>Access Restricted</div>
        <div style={{ fontSize: 14, color: 'var(--muted)' }}>You don't have permission to view this page. Contact your admin.</div>
      </div>
    );
  }
  return children;
}

function ProtectedLayout() {
  const { user, loading } = useAuth();

  if (loading) return (
    <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg)', color: 'var(--muted)', fontSize: 15 }}>
      Loading...
    </div>
  );

  if (!user) return <Navigate to="/login" replace/>;

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden' }}>
      <Sidebar/>
      <div style={{ flex: 1, overflow: 'hidden' }}>
        <Routes>
          <Route path="/" element={<ProtectedPage pageKey="dashboard"><Dashboard/></ProtectedPage>}/>
          <Route path="/inquiries" element={<ProtectedPage pageKey="inquiries"><Inquiries/></ProtectedPage>}/>
          <Route path="/projects" element={<ProtectedPage pageKey="projects"><Projects/></ProtectedPage>}/>
          <Route path="/calendar" element={<ProtectedPage pageKey="calendar"><Calendar/></ProtectedPage>}/>
          <Route path="/customers" element={<ProtectedPage pageKey="customers"><Customers/></ProtectedPage>}/>
          <Route path="/billing" element={<ProtectedPage pageKey="billing"><Billing/></ProtectedPage>}/>
          <Route path="/payments" element={<ProtectedPage pageKey="payments"><Payments/></ProtectedPage>}/>
          <Route path="/tailors" element={<ProtectedPage pageKey="tailors"><Tailors/></ProtectedPage>}/>
          <Route path="/labour" element={<ProtectedPage pageKey="labour"><Labour/></ProtectedPage>}/>
          <Route path="/vendors" element={<ProtectedPage pageKey="vendors"><Vendors/></ProtectedPage>}/>
          <Route path="/kpi" element={<ProtectedPage pageKey="kpi"><KPI/></ProtectedPage>}/>
          <Route path="/master-data" element={<ProtectedPage pageKey="master-data"><MasterData/></ProtectedPage>}/>
          <Route path="/settings" element={<ProtectedPage pageKey="settings"><Settings/></ProtectedPage>}/>
          <Route path="*" element={<Navigate to="/" replace/>}/>
        </Routes>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login/>}/>
          <Route path="/*" element={<ProtectedLayout/>}/>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
