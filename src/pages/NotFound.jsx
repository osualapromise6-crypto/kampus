import { Link } from 'react-router-dom';
import Icon from '../components/Icon';

export default function NotFound() {
  return (
    <div className="shell flex min-h-[60vh] flex-col items-center justify-center py-section text-center">
      <p className="font-display text-[clamp(4rem,14vw,8rem)] leading-none">404</p>
      <h1 className="mt-md text-display-sm">This page moved out</h1>
      <p className="mt-xs max-w-prose text-body-md text-ink-soft">
        The link may be old, or the listing was taken down. Try searching for a place instead.
      </p>
      <div className="mt-xl flex flex-wrap justify-center gap-sm">
        <Link to="/" className="btn-secondary">Go home</Link>
        <Link to="/search" className="btn-secondary">
          <Icon name="search" size={16} />
          Search rooms
        </Link>
      </div>
    </div>
  );
}
