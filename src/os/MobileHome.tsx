import type { ReactNode } from 'react';
import { aboutInfo } from '@/data/about';
import { projects } from '@/data/projects';
import { resumeText } from '@/data/resume';
import { ComputerIcon, DocumentIcon, FolderIcon } from '@/components/icons/Win95Icons';

const SECTIONS = [
  { id: 'about', label: 'About', icon: ComputerIcon({ size: 18 }) },
  { id: 'projects', label: 'Projects', icon: FolderIcon({ size: 18 }) },
  { id: 'resume', label: 'Resume', icon: DocumentIcon({ size: 18 }) },
];

function scrollToSection(id: string) {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.getElementById(id)?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
}

function MobileWindow({ id, title, icon, children }: { id: string; title: string; icon: ReactNode; children: ReactNode }) {
  return (
    <section id={id} className="win95-window-frame mobile-window" aria-labelledby={`${id}-title`}>
      <div className="win95-title-bar mobile-title-bar">
        <h2 id={`${id}-title`}>
          {icon}
          {title}
        </h2>
      </div>
      <div className="mobile-window-body">{children}</div>
    </section>
  );
}

/** Reflows the fixed-width ASCII resume so it wraps cleanly on narrow screens. */
function MobileResume() {
  return (
    <div className="win95-well font-mono-retro mobile-resume">
      {resumeText.split('\n').map((line, i) => {
        if (/^[╔╚]/.test(line)) return null;
        if (/^─+$/.test(line)) return <div key={i} className="win95-separator" />;
        if (line.startsWith('║')) {
          return <div key={i} className="mobile-resume-heading">{line.replace(/║/g, '').trim()}</div>;
        }
        return <div key={i} className="mobile-resume-line">{line.trim().replace(/ {2,}/g, ' ') || '\u00A0'}</div>;
      })}
    </div>
  );
}

export default function MobileHome({ onShowDesktop }: { onShowDesktop: () => void }) {
  return (
    <div className="win95-desktop mobile-home">
      <main className="mobile-scroll">
        <MobileWindow id="about" title="About" icon={ComputerIcon({ size: 16 })}>
          <div className="mobile-intro">
            <ComputerIcon size={48} />
            <div>
              <h1>{aboutInfo.name}</h1>
              <p>{aboutInfo.tagline}</p>
            </div>
          </div>
          <p>{aboutInfo.bio[0]}</p>
          <a className="win95-outset mobile-button" href="https://github.com/foestauf" target="_blank" rel="noopener noreferrer">
            GitHub
          </a>
          <details>
            <summary>More about me</summary>
            {aboutInfo.bio.slice(1).map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </details>
          <div className="win95-separator" />
          <h3>Currently Working On</h3>
          <ul>
            {aboutInfo.currentFocus.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </MobileWindow>

        <MobileWindow id="projects" title="Projects" icon={FolderIcon({ size: 16 })}>
          <div className="win95-well">
            {projects.map((project) => (
              <article key={project.name} className="mobile-project">
                <h3>{project.name}</h3>
                <p>{project.summary}</p>
                <p className="mobile-project-stack">{project.stack.join(' · ')}</p>
                {project.links.map((link) => (
                  <a
                    key={link.url}
                    className="win95-outset mobile-button"
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${project.name}: ${link.label}`}
                  >
                    {link.label}
                  </a>
                ))}
              </article>
            ))}
          </div>
        </MobileWindow>

        <MobileWindow id="resume" title="Resume.txt" icon={DocumentIcon({ size: 16 })}>
          <MobileResume />
        </MobileWindow>

        <div className="mobile-desktop-link">
          <p>There's a whole Windows 95 desktop here on bigger screens.</p>
          <button className="win95-outset mobile-button" onClick={onShowDesktop}>
            Sod it, show me anyway
          </button>
        </div>
      </main>

      <nav className="win95-outset mobile-taskbar" aria-label="Sections">
        {SECTIONS.map((section) => (
          <button key={section.id} className="win95-outset" onClick={() => scrollToSection(section.id)}>
            {section.icon}
            {section.label}
          </button>
        ))}
      </nav>
    </div>
  );
}
