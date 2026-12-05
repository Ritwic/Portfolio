import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { Heading, Resume } from './components';
import { experience } from './data';

export function Experience() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section className="page experience">
      <Heading>Experience</Heading>
      <div className="timeline">
        {experience.map((job, index) => {
          const expanded = index === open;
          return (
            <section key={job.company} className="job" data-expanded={expanded}>
              <h2>
                <button
                  id={'job-toggle-' + index}
                  aria-expanded={expanded}
                  aria-controls={'job-panel-' + index}
                  onClick={() => setOpen(expanded ? null : index)}
                >
                  <span className="mono job-date">{job.dates}</span>
                  <span>
                    <span className="company">{job.company}</span>
                    <span className="job-role">{job.role}</span>
                  </span>
                  <ChevronDown aria-hidden="true" />
                </button>
              </h2>
              <div
                className="job-panel"
                id={'job-panel-' + index}
                role="region"
                aria-labelledby={'job-toggle-' + index}
                inert={!expanded}
              >
                <div>
                  <p>{job.summary}</p>
                  {job.detail && <p>{job.detail}</p>}
                </div>
              </div>
            </section>
          );
        })}
      </div>
      <Resume className="ruled" />
    </section>
  );
}
