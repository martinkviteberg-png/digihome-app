import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import AiCoordinationEngine from './pages/AiCoordinationEngine';
import VendorMarketplace from './pages/VendorMarketplace';
import InventoryManagement from './pages/InventoryManagement';
import PmsIntegration from './pages/PmsIntegration';
import './index.css';

function App() {
  return (
    <Router basename="/web-dashboard">
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="ai-engine" element={<AiCoordinationEngine />} />
          <Route path="vendors" element={<VendorMarketplace />} />
          <Route path="inventory" element={<InventoryManagement />} />
          <Route path="pms" element={<PmsIntegration />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
