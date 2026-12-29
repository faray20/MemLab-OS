import { Route, Routes } from 'react-router-dom';
import AppLayout from './components/layout/AppLayout';
import { GuestRoute, ProtectedRoute } from './components/layout/RouteGuards';
import AllocationPage from './pages/AllocationPage';
import DashboardPage from './pages/DashboardPage';
import HistoryPage from './pages/HistoryPage';
import LoginPage from './pages/LoginPage';
import NotFoundPage from './pages/NotFoundPage';
import PagingPage from './pages/PagingPage';
import ReplacementPage from './pages/ReplacementPage';
import RunDetailPage from './pages/RunDetailPage';
import SignupPage from './pages/SignupPage';
import TracesPage from './pages/TracesPage';

export default function App() {
    return (
        <Routes>
            <Route element={<GuestRoute />}>
                <Route path="/login" element={<LoginPage />} />
                <Route path="/signup" element={<SignupPage />} />
            </Route>

            <Route element={<ProtectedRoute />}>
                <Route element={<AppLayout />}>
                    <Route index element={<DashboardPage />} />
                    <Route path="/allocation" element={<AllocationPage />} />
                    <Route path="/replacement" element={<ReplacementPage />} />
                    <Route path="/paging" element={<PagingPage />} />
                    <Route path="/history" element={<HistoryPage />} />
                    <Route path="/history/:id" element={<RunDetailPage />} />
                    <Route path="/traces" element={<TracesPage />} />
                    <Route path="*" element={<NotFoundPage />} />
                </Route>
            </Route>
        </Routes>
    );
}
