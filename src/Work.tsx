import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { Link, useParams } from 'react-router';
import { Heading } from './components';
import { projects } from './data';
import { NotFound } from './NotFound';

type Project = (typeof projects)[number];

function Cover({ project }: { project: Project }) {
  if (!project.art) return null;
  return (
    <div className="cover">
      <img
        src={'/art/' + project.art + '.webp'}
        srcSet={`/art/${project.art}-small.webp 384w, /art/${project.art}.webp 661w`}
        sizes="(max-width: 699px) 92vw, 46vw"
        width="661"
        height="391"
        alt=""
      />
    </div>
  );
}

export function Work() {
  return (
    <section className="page">
      <Heading>Selected work</Heading>
      <div className="featured">
        {projects.slice(0, 2).map((project) => (
          <article key={project.slug}>
            <Link className="project-card" to={'/work/' + project.slug}>
              <Cover project={project} />
              <h2>
                {project.title} <ArrowUpRight aria-hidden="true" />
              </h2>
            </Link>
            <p className="mono">{project.technologies}</p>
            <p>{project.summary}</p>
          </article>
        ))}
      </div>
      <ul className="project-list" aria-label="More projects">
        {projects.slice(2).map((project) => (
          <li key={project.slug}>
            <Link to={'/work/' + project.slug}>
              {project.title} <ArrowUpRight aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function ProjectDetail() {
  const { slug } = useParams();
  const index = projects.findIndex((project) => project.slug === slug);
  if (index < 0) return <NotFound />;
  const project = projects[index];
  const next = projects[(index + 1) % projects.length];
  return (
    <article className="page case-study">
      <Link className="text-link ruled" to="/work">
        <ArrowLeft aria-hidden="true" /> Back to work
      </Link>
      <Heading>{project.title}</Heading>
      <p className="mono">{project.technologies}</p>
      <Cover project={project} />
      <div className="case-copy">
        <section>
          <h2>Overview</h2>
          <p>{project.context}</p>
        </section>
        <section>
          <h2>Technical approach</h2>
          <p>{project.approach}</p>
        </section>
        {project.outcome && (
          <section>
            <h2>Outcome</h2>
            <p>{project.outcome}</p>
          </section>
        )}
      </div>
      <Link className="text-link ruled" to={'/work/' + next.slug}>
        Next project · {next.title} <ArrowUpRight aria-hidden="true" />
      </Link>
    </article>
  );
}
