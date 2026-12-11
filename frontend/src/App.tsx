import { Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { ProtectedRoute } from './components/ProtectedRoute';
import AdminEventsPage from './pages/AdminEventsPage';
import EventsPage from './pages/EventsPage';
import LoginPage from './pages/LoginPage';
import MyBookingsPage from './pages/MyBookingsPage';
import RegisterPage from './pages/RegisterPage';

const App = () => (
    <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route element={<ProtectedRoute />}>
            <Route element={<Layout />}>
                <Route path="/" element={<EventsPage />} />
                <Route path="/my-bookings" element={<MyBookingsPage />} />
            </Route>
        </Route>
        <Route element={<ProtectedRoute role="ADMIN" />}>
            <Route element={<Layout />}>
                <Route path="/admin/events" element={<AdminEventsPage />} />
            </Route>
        </Route>
    </Routes>
);

export default App;