import { ArrowRight, ArrowUp, ArrowUpRight } from 'lucide-react';
import { committees } from '../../site/committees';
import { conference } from '../../site/conference';

export const CommitteesPage = ({ onApply }: { onApply: (committeeId: string) => void }) => (
  <div className="committees-page">
    <div className="committees-content">
      <header className="committees-intro" id="committees-top">
        <p className="committees-eyebrow">{conference.name} {conference.year} · {committees.length} COMMITTEES</p>
        <h1>Our Committees</h1>
        <p className="committees-intro-copy">Explore the agendas, meet the academic teams, and find your place in the debate.</p>
        <nav className="committees-index" aria-label="Jump to a committee">
          {committees.map(committee => <a key={committee.id} href={`#committee-${committee.id}`}>{committee.acronym}</a>)}
        </nav>
      </header>

      <div className="committees-list">
        {committees.map((committee, index) => (
          <section className="committee-section" id={`committee-${committee.id}`} key={committee.id} aria-labelledby={`title-${committee.id}`}>
            <div className="committee-section-header">
              <p className="committees-eyebrow"><span className="committee-number">{String(index + 1).padStart(2, '0')}</span>{committee.acronym}</p>
              <p className="committee-meta">{committee.level}<span aria-hidden="true">·</span>{committee.seats} seats</p>
            </div>
            <div className={`committee-section-body${committee.image ? '' : ' committee-without-poster'}`}>
              {committee.image && (
                <figure className="committee-poster">
                  <a href={committee.image} target="_blank" rel="noopener noreferrer" aria-label={`View ${committee.acronym} poster (new tab)`}>
                    <img src={committee.image} alt={`${committee.acronym} official poster`} loading="lazy" decoding="async" />
                    <figcaption>View full poster <ArrowUpRight size={14} /></figcaption>
                  </a>
                </figure>
              )}
              <div className="committee-copy">
                <h2 id={`title-${committee.id}`}>{committee.name}</h2>
                <p className="committee-description">{committee.description}</p>
                <div className="committee-agenda"><h3>Agenda</h3><p>{committee.agenda}</p></div>
                {!!committee.team?.length && (
                  <dl className="committee-team">
                    {committee.team.map(member => <div key={member.role}><dt>{member.role}</dt><dd>{member.name}</dd></div>)}
                  </dl>
                )}
                {!!committee.cabinets?.length && (
                  <div className="committee-cabinets"><h3>Cabinets & allocation</h3><ul>{committee.cabinets.map(cabinet => <li key={cabinet}>{cabinet}</li>)}</ul></div>
                )}
                <button type="button" className="committee-apply" onClick={() => onApply(committee.id)}>
                  Apply for {committee.acronym} <ArrowRight size={17} />
                </button>
              </div>
            </div>
          </section>
        ))}
      </div>
      <footer className="committees-end"><span>{conference.name} {conference.year} · {conference.city}</span><a href="#committees-top">Back to top <ArrowUp size={15} /></a></footer>
    </div>
  </div>
);
