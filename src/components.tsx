import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link, NavLink, ScrollRestoration, useLocation } from 'react-router';
import { ArrowDown, ArrowDownRight, ArrowUp, ArrowUpRight, Menu, X } from 'lucide-react';
import { profile } from './data';
import { pageMetadata } from './routes';

export const punctuation = <span className="punctuation">.</span>;
const nav = [
  ['Work', '/work'],
  ['About', '/about'],
  ['Experience', '/experience'],
  ['Contact', '/contact'],
] as const;

function Navigation({ onNavigate }: { onNavigate?: (to: string) => void }) {
  return nav.map(([label, to]) => (
    <NavLink
      to={to}
      key={to}
      onClick={(event) => {
        if (!event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) onNavigate?.(to);
      }}
    >
      {label}
      {to === '/contact' && <ArrowUpRight aria-hidden="true" />}
    </NavLink>
  ));
}

export function Header() {
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const [expanded, setExpanded] = useState(false);
  const { pathname } = useLocation();
  const moving = useRef(false);
  const closeMenu = () => dialog.current?.close();
  const closeForRoute = (to: string) => {
    moving.current = to !== pathname;
    closeMenu();
  };

  useEffect(() => {
    const desktop = matchMedia('(min-width: 700px)');
    const closeOnDesktop = () => {
      if (desktop.matches) dialog.current?.close();
    };
    desktop.addEventListener('change', closeOnDesktop);
    return () => desktop.removeEventListener('change', closeOnDesktop);
  }, []);

  return (
    <header className="site-header shell">
      <Link to="/" className="brand">
        Ritwik Raj{punctuation}
      </Link>
      <nav aria-label="Primary navigation" className="desktop-nav">
        <Navigation />
      </nav>
      <button
        className="menu-toggle"
        ref={trigger}
        aria-haspopup="dialog"
        aria-controls="mobile-menu"
        aria-expanded={expanded}
        onClick={() => {
          dialog.current?.showModal();
          setExpanded(true);
        }}
      >
        <Menu aria-hidden="true" /> Menu
      </button>
      <dialog
        id="mobile-menu"
        ref={dialog}
        aria-label="Menu"
        onClose={() => {
          setExpanded(false);
          if (!moving.current) trigger.current?.focus();
          moving.current = false;
        }}
      >
        <div className="menu-header">
          <Link to="/" className="brand" onClick={() => closeForRoute('/')}>
            Ritwik Raj{punctuation}
          </Link>
          <button className="menu-toggle" onClick={closeMenu} autoFocus>
            <X aria-hidden="true" /> Close
          </button>
        </div>
        <nav aria-label="Mobile navigation">
          <Navigation onNavigate={closeForRoute} />
        </nav>
      </dialog>
    </header>
  );
}

export function Heading({ children }: { children: ReactNode }) {
  return (
    <h1 className="page-heading">
      {children}
      {punctuation}
    </h1>
  );
}

export function Resume({ className = '' }: { className?: string }) {
  return (
    <a className={'text-link ' + className} href={profile.resume} download>
      Résumé <ArrowDown aria-hidden="true" />
    </a>
  );
}

export function WorkLink() {
  return (
    <Link className="pill" to="/work">
      View work <ArrowDownRight aria-hidden="true" />
    </Link>
  );
}

export function Footer() {
  return (
    <footer className="site-footer shell">
      <span>{profile.location}</span>
      <a
        href="#top"
        onClick={(event) => {
          event.preventDefault();
          const top = document.getElementById('top');
          top?.focus({ preventScroll: true });
          top?.scrollIntoView({
            behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
          });
        }}
      >
        Back to top <ArrowUp aria-hidden="true" />
      </a>
    </footer>
  );
}

export function Layout({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const initialPath = useRef(pathname);
  const main = useRef<HTMLElement>(null);
  useEffect(() => {
    const metadata = pageMetadata(pathname);
    const siteOrigin = import.meta.env.VITE_SITE_URL || location.origin;
    const image = new URL(metadata.image ?? '/art/ritwik.webp', siteOrigin).href;
    const url = new URL(metadata.path, siteOrigin).href;
    const missing = metadata.path === '/404';
    document.title = metadata.title;
    const fields = {
      'name="description"': metadata.description,
      'name="robots"': missing ? 'noindex' : 'index, follow',
      'property="og:title"': metadata.title,
      'property="og:description"': metadata.description,
      'property="og:image"': image,
      'property="og:url"': url,
      'name="twitter:title"': metadata.title,
      'name="twitter:description"': metadata.description,
      'name="twitter:image"': image,
    };
    for (const [attribute, value] of Object.entries(fields)) {
      document.querySelector(`meta[${attribute}]`)?.setAttribute('content', value);
    }
    const existingCanonical = document.querySelector('link[rel="canonical"]');
    if (missing) existingCanonical?.remove();
    else if (import.meta.env.VITE_SITE_URL) {
      const canonical = existingCanonical ?? document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      canonical.setAttribute('href', url);
      if (!existingCanonical) document.head.append(canonical);
    }
    if (initialPath.current !== pathname) main.current?.focus({ preventScroll: true });
    initialPath.current = pathname;
  }, [pathname]);

  useEffect(() => {
    const element = main.current;
    if (!element) return;
    let cancelled = false;
    let cleanup: (() => void) | undefined;
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      void import('./motion')
        .then(({ animatePage }) => {
          if (!cancelled) cleanup = animatePage(element);
        })
        .catch(() => undefined);
    }
    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, [pathname]);

  return (
    <>
      <div id="top" tabIndex={-1} />
      <a className="skip" href="#main-content">
        Skip to content
      </a>
      <Header />
      <main className="shell" id="main-content" ref={main} tabIndex={-1}>
        {children}
      </main>
      {pathname === '/contact' && <Footer />}
      <ScrollRestoration />
    </>
  );
}
