import { Link } from '@tanstack/react-router';
import { ArrowLeft } from 'lucide-react';
import { useAccountSettings } from './account-settings';
import { legalText, type LegalLanguage } from './legal-text';

export function LegalPage({ kind }: { kind: 'privacy' | 'terms' }) {
  const { settings } = useAccountSettings();
  const lang: LegalLanguage = (['es', 'en', 'fr', 'pt'] as const).includes(settings.language as LegalLanguage) ? settings.language as LegalLanguage : 'es';
  const L = legalText[lang];
  const items = kind === 'privacy' ? L.privacy : L.terms;
  return <main className="legal-page">
    <Link to="/" className="legal-back" aria-label={L.back}><ArrowLeft size={20} /> {L.back}</Link>
    <h1>{kind === 'privacy' ? L.privacyTitle : L.termsTitle}</h1>
    <p className="legal-updated">{L.updated}</p>
    {items.map(([title, body]) => <section key={title}><h2>{title}</h2><p>{body}</p></section>)}
    <p><Link to={kind === 'privacy' ? '/terminos' : '/privacidad'}>{kind === 'privacy' ? L.seeTerms : L.seePrivacy}</Link></p>
    <p><Link to="/soporte">{L.support}</Link></p>
  </main>;
}
