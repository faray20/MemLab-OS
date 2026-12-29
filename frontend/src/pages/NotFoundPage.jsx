import { Link } from 'react-router-dom';
import EmptyState from '../components/ui/EmptyState';

export default function NotFoundPage() {
    return (
        <EmptyState title="Page not found" action={<Link className="btn btn-primary" to="/">Go to the dashboard</Link>}>
            This page does not exist. It may have been moved, or the link is wrong.
        </EmptyState>
    );
}
