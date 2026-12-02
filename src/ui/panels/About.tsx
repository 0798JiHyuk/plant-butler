import { copy } from '../../core/copy';
import { openModal } from '../modal';
import { PanelHead } from './PanelHead';
import '../../styles/about.css';

export function About({ onBack }: { onBack: () => void }) {
  const text = copy.about;
  return <section className="panel about-panel" role="dialog" aria-label={text.title}>
    <PanelHead title={text.title}/>
    <div className="about-body" tabIndex={0} role="region" aria-label={text.title}>
      <p className="about-tagline">{text.tagline}</p>
      <p>{text.intro}</p>
      <h3>{text.startTitle}</h3>
      <ol>{text.steps.map(step => <li key={step}>{step}</li>)}</ol>
      <h3>{text.controlsTitle}</h3>
      <ul>{text.controls.map(control => <li key={control}>{control}</li>)}</ul>
      <p>{text.pace}</p>
      <p className="panel-note">{text.save}</p>
    </div>
    <button type="button" className="btn btn-secondary" onClick={onBack}>{text.back}</button>
  </section>;
}

export const openAbout = (onBack: () => void) => openModal(<About onBack={onBack}/>);
