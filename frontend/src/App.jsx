import { Route, Routes } from 'react-router-dom';
import AppLayout from './components/layout/AppLayout';
import { GuestRoute, ProtectedRoute } from './components/layout/RouteGuards';
import AllocationPage from './pages/AllocationPage';
import LoginPage from './pages/LoginPage';
import NotFoundPage from './pages/NotFoundPage';
import PagingPage from './pages/PagingPage';
import ReplacementPage from './pages/ReplacementPage';
import SignupPage from './pages/SignupPage';

export default function App() {
    return (
        <Routes>
            <Route element={<GuestRoute />}>
                <Route path="/login" element={<LoginPage />} />
                <Route path="/signup" element={<SignupPage />} />
            </Route>

            <Route element={<ProtectedRoute />}>
                <Route element={<AppLayout />}>
                    <Route path="/allocation" element={<AllocationPage />} />
                    <Route path="/replacement" element={<ReplacementPage />} />
                    <Route path="/paging" element={<PagingPage />} />
                    <Route path="*" element={<NotFoundPage />} />
                </Route>
            </Route>
        </Routes>
    );
}
