import { Heading, punctuation, Resume } from './components';
import { skillGroups } from './data';

export function About() {
  return (
    <section className="page about">
      <Heading>About me</Heading>
      <div className="about-grid">
        <img
          src="/art/ritwik.webp"
          srcSet="/art/ritwik-small.webp 384w, /art/ritwik.webp 768w"
          sizes="(max-width: 699px) 92vw, 40vw"
          width="768"
          height="768"
          alt="Ritwik Raj in glasses and a suit"
        />
        <div>
          <h2>
            I’m Ritwik, a frontend engineer based in{' '}
            <span className="place">Patna, India{punctuation}</span>
          </h2>
          <p>
            I’ve spent seven years building interfaces for machine operators and enterprise teams. I
            specialise in Angular, frontend architecture and real-time applications.
          </p>
          <p>
            Away from the keyboard, I tour on my motorcycle, film trips through the mountains and
            brew speciality coffee.
          </p>
          <Resume className="ruled" />
        </div>
      </div>
      <section className="skills" data-reveal>
        <h2>Technical expertise{punctuation}</h2>
        <dl>
          {skillGroups.map(([group, tools]) => (
            <div key={group}>
              <dt>{group}</dt>
              <dd>{tools}</dd>
            </div>
          ))}
        </dl>
      </section>
    </section>
  );
}
