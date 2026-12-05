import { useRef, useState, type PointerEvent } from 'react';
import { ArrowUpRight, Check, Copy } from 'lucide-react';
import { Heading, Resume } from './components';
import { profile } from './data';
import plane from './paper-plane.svg';

export function Contact() {
  const art = useRef<HTMLDivElement>(null);
  const email = useRef<HTMLAnchorElement>(null);
  const [status, setStatus] = useState('');
  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(profile.email);
      setStatus('Email copied.');
    } catch {
      const selection = window.getSelection();
      if (email.current && selection) {
        const range = document.createRange();
        range.selectNodeContents(email.current);
        selection.removeAllRanges();
        selection.addRange(range);
      }
      setStatus('Email selected. Use your device’s copy command.');
    }
  }

  function movePlane(event: PointerEvent<HTMLElement>) {
    const element = art.current;
    if (
      !element ||
      event.pointerType !== 'mouse' ||
      matchMedia('(prefers-reduced-motion: reduce)').matches
    )
      return;
    const bounds = event.currentTarget.getBoundingClientRect();
    element.style.setProperty(
      '--plane-x',
      (event.clientX - bounds.x - bounds.width / 2) * 0.021 + 'px',
    );
    element.style.setProperty(
      '--plane-y',
      (event.clientY - bounds.y - bounds.height / 2) * 0.024 + 'px',
    );
  }

  return (
    <section
      className="page contact"
      onPointerMove={movePlane}
      onPointerLeave={() => {
        art.current?.style.removeProperty('--plane-x');
        art.current?.style.removeProperty('--plane-y');
      }}
    >
      <div className="contact-copy">
        <Heading>
          Let’s
          <br />
          talk
        </Heading>
        <p className="availability">Open to senior frontend opportunities.</p>
        <div className="email-row">
          <a ref={email} className="email-link" href={'mailto:' + profile.email}>
            {profile.email} <ArrowUpRight aria-hidden="true" />
          </a>
          <button
            className="copy-button"
            type="button"
            onClick={() => void copyEmail()}
            aria-label="Copy email address"
          >
            {status === 'Email copied.' ? (
              <Check aria-hidden="true" />
            ) : (
              <Copy aria-hidden="true" />
            )}
          </button>
        </div>
        <div className="contact-links">
          <a className="text-link ruled" href={profile.linkedin}>
            LinkedIn <ArrowUpRight aria-hidden="true" />
          </a>
          <Resume className="ruled" />
        </div>
        <span className="copy-status" role="status">
          {status}
        </span>
      </div>
      <div className="plane" ref={art}>
        <img src={plane} width="700" height="502" alt="" />
      </div>
    </section>
  );
}
