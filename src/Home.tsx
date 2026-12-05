import { punctuation, Resume, WorkLink } from './components';
import { profile } from './data';
import { Portrait } from './Portrait';
import styles from './Home.module.scss';

export function Home() {
  return (
    <section className={styles.hero} aria-labelledby="hero-title">
      <div className={styles.heading}>
        <p className={styles.eyebrow}>Senior Frontend Engineer / India</p>
        <h1 id="hero-title">
          I BUILD
          <br />
          INTERFACES{punctuation}
        </h1>
      </div>
      <div className={styles.intro}>
        <p>{profile.summary}</p>
        <div className={styles.actions}>
          <WorkLink />
          <Resume />
        </div>
      </div>
      <Portrait className={styles.portrait} />
    </section>
  );
}
