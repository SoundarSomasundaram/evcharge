import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Energy from './pages/Energy';
import Stations from './pages/Stations';
import Users from './pages/Users';
import AIInsights from './pages/AIInsights';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="energy" element={<Energy />} />
          <Route path="stations" element={<Stations />} />
          <Route path="users" element={<Users />} />
          <Route path="insights" element={<AIInsights />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
