import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router';
import { Heading } from './components';

export function NotFound() {
  return (
    <section className="page">
      <Heading>Page not found</Heading>
      <Link to="/" className="pill">
        <ArrowLeft aria-hidden="true" /> Back home
      </Link>
    </section>
  );
}
