import { Link } from 'react-router-dom';
import { Logo } from '../components/ui.jsx';

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-5 px-6 text-center">
      <Logo />
      <p className="text-6xl font-extrabold text-brand">404</p>
      <h1 className="text-3xl text-ink dark:text-paper">Page not found</h1>
      <p className="max-w-sm text-sm text-ink-3">
        The page you're looking for doesn't exist or may have moved.
      </p>
      <Link to="/" className="btn-primary">Go home</Link>
    </div>
  );
}
