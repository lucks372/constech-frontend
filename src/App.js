import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Navbar        from './components/common/Navbar';
import Footer        from './components/common/Footer';
import DashboardPage from './pages/DashboardPage';
import InventoryPage from './pages/InventoryPage';
import LogsPage      from './pages/LogsPage';
import QueuePage     from './pages/QueuePage';
import NotFoundPage  from './pages/NotFoundPage';

function App() {
  return (
    <BrowserRouter>
      <div style={{ minHeight:'100vh', display:'flex', flexDirection:'column' }}>
        <Navbar />
        <div style={{ flex:1 }}>
          <Routes>
            <Route path="/"          element={<DashboardPage />} />
            <Route path="/inventory" element={<InventoryPage />} />
            <Route path="/logs"      element={<LogsPage />} />
            <Route path="/queue"     element={<QueuePage />} />
            <Route path="*"          element={<NotFoundPage />} />
          </Routes>
        </div>
        <Footer />
      </div>
    </BrowserRouter>
  );
}

export default App;