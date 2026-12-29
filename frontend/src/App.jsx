import { Route, Routes } from 'react-router-dom';
import AppLayout from './components/layout/AppLayout';
import NotFoundPage from './pages/NotFoundPage';

export default function App() {
    return (
        <Routes>
            <Route element={<AppLayout />}>
                <Route path="*" element={<NotFoundPage />} />
            </Route>
        </Routes>
    );
}
