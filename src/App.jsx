import { Routes, Route, Navigate } from 'react-router-dom';
import './App.css';
import SignIn from './pages/SignIn';
import Orders from './pages/Orders';
import Customers from './pages/Customers';
import Reviews from './pages/Reviews';
import WorkingFiles from './pages/WorkingFiles';
import Settings from './pages/Settings';
import OrderStatus from './pages/OrderStatus';
import RunSheet from './pages/RunSheet';
import Bench from './pages/Bench';
import Welcome from './pages/Welcome';
import NotFound from './pages/NotFound';

function App() {
  return (
    <Routes>
      <Route path="/" element={<Welcome />} />
      <Route path="/login" element={<SignIn />} />
      <Route path="/orders" element={<Orders />} />
      <Route path="/customers" element={<Customers />} />
      <Route path="/reviews" element={<Reviews />} />
      <Route path="/working-files" element={<WorkingFiles />} />
      <Route path="/settings" element={<Settings />} />
      <Route path="/status/:orderId" element={<OrderStatus />} />
      <Route path="/run-sheet" element={<RunSheet />} />
      <Route path="/bench/:orderId" element={<Bench />} />
      <Route path="/welcome" element={<Navigate to="/" replace />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default App;