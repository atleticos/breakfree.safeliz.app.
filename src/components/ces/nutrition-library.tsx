import { useState } from 'react';
import { BookHeart, BookOpen, Download, Search, ShieldAlert } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAccountSettings } from './account-settings';
import remediesEs from '@/assets/library/remedies-es.pdf.asset.json';
import remediesEn from '@/assets/library/remedies-en.pdf.asset.json';
import remediesFr from '@/assets/library/remedies-fr.pdf.asset.json';
import remediesPt from '@/assets/library/remedies-pt.pdf.asset.json';

type Language = 'es' | 'en' | 'fr' | 'pt';
type LibraryKind = 'remedies';
const labels: Record<Language, string> = { es: 'Español', en: 'English', fr: 'Français', pt: 'Português' };
const assets = { remedies: { es: remediesEs.url, en: remediesEn.url, fr: remediesFr.url, pt: remediesPt.url } };
const remedyIndex = ['Impulsos antioxidantes','Alivio de la ansiedad','Control de azúcar en sangre','Salud ósea','Apoyo cardiovascular','Gripe y resfriado','Salud hepática','Salud digestiva','Dolor de cabeza','Sistema inmunológico','Mejora del sueño','Articulaciones y músculos','Salud respiratoria','Estrés y fatiga','Pérdida de peso'];
const catalog = [
  { kind: 'remedies' as const, title: 'Enciclopedia de tratamientos naturales', description: 'Biblioteca educativa de bienestar, preparación, seguridad y contraindicaciones.', pages: 88, items: remedyIndex, tags: 'tratamiento remedio bienestar ansiedad antioxidante descanso preparación seguridad' },
];

export function NutritionLibrary() {
  const { settings, t } = useAccountSettings();
  const [language, setLanguage] = useState<Language>(settings.language);
  const [kind, setKind] = useState<LibraryKind | 'all'>('all');
  const [query, setQuery] = useState('');
  const normalized = query.toLocaleLowerCase('es').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const results = catalog.filter(item => (kind === 'all' || item.kind === kind) && `${item.title} ${item.description} ${item.tags} ${item.items.join(' ')}`.toLocaleLowerCase('es').normalize('NFD').replace(/[\u0300-\u036f]/g, '').includes(normalized));
  return <section className="nutrition-library" aria-label={t('Biblioteca Break Free')}>
    <header className="library-heading"><div><span className="eyebrow">MAGABOOKS</span><h2>{t('Biblioteca Break Free')}</h2><p>{t('Recetas y bienestar para consultar a tu ritmo.')}</p></div><BookHeart size={30}/></header>
    <div className="library-toolbar">
      <div className="recipe-search-input"><Search size={18}/><input aria-label={t('Buscar en la biblioteca')} value={query} onChange={event => setQuery(event.target.value)} placeholder={t('Buscar recetas, ingredientes o bienestar…')}/></div>
      <select aria-label={t('Tipo de contenido')} value={kind} onChange={event => setKind(event.target.value as LibraryKind | 'all')}><option value="all">{t('Todo el contenido')}</option><option value="remedies">{t('Tratamientos naturales')}</option></select>
      <select aria-label={t('Idioma del documento')} value={language} onChange={event => setLanguage(event.target.value as Language)}>{Object.entries(labels).map(([value, label]) => <option value={value} key={value}>{label}</option>)}</select>
    </div>
    <div className="library-grid">{results.map(item => <article className={`library-book ${item.kind}`} key={item.kind}>
      <div className="library-book-mark"><BookOpen size={28}/><span>{item.pages}</span><small>{t('páginas')}</small></div>
      <div><span className="eyebrow">BREAK FREE · {labels[language]}</span><h3>{t(item.title)}</h3><p>{t(item.description)}</p><div className="library-index">{item.items.map(entry => <span key={entry}>{t(entry)}</span>)}</div>{<p className="library-warning"><ShieldAlert size={16}/>{t('Contenido educativo: no sustituye diagnóstico ni tratamiento profesional. Revisa contraindicaciones y consulta a tu profesional.')}</p>}<div className="library-actions"><Button asChild><a href={assets[item.kind][language]} target="_blank" rel="noreferrer"><BookOpen size={16}/>{t('Abrir libro')}</a></Button><Button variant="outline" asChild><a href={assets[item.kind][language]} download><Download size={16}/><span className="sr-only">{t('Descargar')}</span></a></Button></div></div>
    </article>)}</div>
  </section>;
}