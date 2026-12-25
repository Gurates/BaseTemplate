import { useRef } from 'react';
import { ArrowDown, ArrowRight, Compass, ExternalLink, MapPin } from 'lucide-react';
import { conference } from '../../site/conference';
import { highlights, letters, locationHeading, schedule, speakers } from '../../site/content';
import { Countdown } from '../components/Countdown';
import { Icon } from '../components/Icon';
import type { PageView } from '../types';

const mapUrl = conference.mapQuery && `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(conference.mapQuery)}`;

export function HomePage({ onNavigate }: { onNavigate: (page: PageView) => void }) {
  const lettersRef = useRef<HTMLElement>(null);

  return (
    <div className="home-page">
      <section className="home-hero" aria-labelledby="home-title">
        <p className="home-eyebrow">{conference.city} · {conference.dates}</p>
        <h1 id="home-title">{conference.name}<span>{conference.year}</span></h1>
        <p className="home-tagline">{conference.tagline}</p>
        {conference.startDate && <Countdown target={conference.startDate} />}
        <div className="home-actions">
          <button type="button" className="btn-primary" onClick={() => onNavigate('apply')}>Apply Now <ArrowRight size={17} /></button>
          <button type="button" className="btn-secondary" onClick={() => onNavigate('committees')}><Compass size={17} /> Explore Committees</button>
        </div>
        {letters.length > 0 && (
          <button type="button" className="home-scroll" onClick={() => lettersRef.current?.scrollIntoView()}>
            <span>READ THE WELCOME LETTERS</span><ArrowDown size={19} />
          </button>
        )}
      </section>

      {letters.length > 0 && (
        <section ref={lettersRef} className="home-section" aria-labelledby="letters-title">
          <p className="home-eyebrow">FROM OUR CONFERENCE HOSTS</p>
          <h2 id="letters-title">Letters of Welcome</h2>
          <div className="letter-grid">
            {letters.map((letter, index) => (
              <article className="letter" key={letter.name}>
                <span className="letter-number">{String(index + 1).padStart(2, '0')} / WELCOME LETTER</span>
                <h3>{letter.title}</h3>
                {letter.paragraphs.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
                <div className="letter-signature">{letter.name}<span>{letter.role}</span></div>
              </article>
            ))}
          </div>
        </section>
      )}

      {highlights.length > 0 && (
        <section className="home-cards" aria-label="Conference highlights">
          {highlights.map(({ icon, title, text, page }) => {
            const content = <><Icon name={icon} /><h3>{title}</h3><p>{text}</p></>;
            return page
              ? <button type="button" className="home-card" key={title} onClick={() => onNavigate(page)}>{content}<ArrowRight size={18} /></button>
              : <div className="home-card" key={title}>{content}</div>;
          })}
        </section>
      )}

      {speakers.length > 0 && (
        <section className="home-section" aria-labelledby="speakers-title">
          <p className="home-eyebrow">GUEST SPEAKERS</p>
          <h2 id="speakers-title">Voices to Hear</h2>
          <div className="home-cards">
            {speakers.map(speaker => (
              <article className="home-card" key={speaker.name}>
                {speaker.image && <img src={speaker.image} alt={speaker.name} loading="lazy" />}
                <h3>{speaker.name}</h3>
                <p>{speaker.role}</p>
                {speaker.topic && <p className="speaker-topic">{speaker.topic}</p>}
              </article>
            ))}
          </div>
        </section>
      )}

      {schedule.length > 0 && (
        <section className="home-section" aria-labelledby="schedule-title">
          <p className="home-eyebrow">PROGRAMME</p>
          <h2 id="schedule-title">Conference Schedule</h2>
          <div className="home-cards">
            {schedule.map(day => (
              <article className="home-card" key={day.title}>
                <h3>{day.title}</h3>
                <p>{day.date}</p>
                <ul className="schedule-list">
                  {day.sessions.map(session => (
                    <li key={`${session.time}-${session.title}`}><time>{session.time}</time><span>{session.title}{session.location && <small>{session.location}</small>}</span></li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </section>
      )}

      <section className="home-section" aria-labelledby="location-title">
        <p className="home-eyebrow">MEET US IN {conference.city}</p>
        <h2 id="location-title">{locationHeading}</h2>
        <a className="home-map" href={mapUrl || undefined} target="_blank" rel="noopener noreferrer">
          <div className="home-map-art" aria-hidden="true"><span><MapPin size={36} /></span></div>
          <div className="home-map-caption">
            <div><span>CONFERENCE LOCATION</span><h3>{conference.venue}</h3><p>{conference.city}, {conference.country}</p></div>
            <span className="home-map-open">{mapUrl ? 'OPEN IN MAPS' : 'LOCATION TBA'} <ExternalLink size={18} /></span>
          </div>
        </a>
      </section>

      <footer className="home-footer">
        {conference.contactEmail && <a href={`mailto:${conference.contactEmail}`}>{conference.contactEmail}</a>}
        <p>© {new Date().getFullYear()} {conference.name} · MODEL UNITED NATIONS · ALL RIGHTS RESERVED</p>
      </footer>
    </div>
  );
}
