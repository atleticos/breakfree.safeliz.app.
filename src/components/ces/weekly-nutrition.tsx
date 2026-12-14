import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronDown, ShoppingBasket, Lightbulb, TriangleAlert, Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAccountSettings } from './account-settings';
import { useCES } from './provider';
import { playSwipeSound, prepareCelebrationSound } from './celebration-sound';
import { loopWeekScroll } from './nutrition-week-carousel';
import { weeklyNutrition } from './weekly-nutrition-data';
import { SHOPPING_EVENT, addCustomShopItem, parseShopping, shoppingKey, toggleShopItem, weekFromDayKey, type ShopItem } from './shopping-list';

/** Consejos prácticos y compras de la semana: lo primero que se ve en Nutrición. Nunca otorga XP. */
export function WeeklyNutritionGuide() {
  const { t } = useAccountSettings();
  const { user, activeDay } = useCES();
  const current = weekFromDayKey(activeDay);
  const [week, setWeek] = useState(current);
  const [open, setOpen] = useState(true);
  const [items, setItems] = useState<ShopItem[]>([]);
  const [failed, setFailed] = useState(false);
  const [draft, setDraft] = useState('');
  const key = user ? shoppingKey(user.id) : null;
  const openKey = user ? `ces-week-guide:${user.id}` : null;

  useEffect(() => { setWeek(current); }, [current]);
  const weeks = useRef<HTMLDivElement>(null);
  const lastChip = useRef(-1);
  const interacting = useRef(false);
  // Solo desplaza la fila de semanas, nunca la página.
  useEffect(() => { const row = weeks.current; const chip = row?.querySelector<HTMLElement>('[data-cycle="3"][aria-pressed="true"]'); if (row && chip) { interacting.current = false; row.scrollLeft = chip.offsetLeft - row.offsetLeft - (row.clientWidth - chip.offsetWidth) / 2; lastChip.current = Math.round(row.scrollLeft / 46) % 10; } }, [week, open]);
  const read = useCallback(() => { if (!key) { setItems([]); return; } try { setItems(parseShopping(localStorage.getItem(key))); } catch { setItems([]); } }, [key]);
  useEffect(() => {
    read();
    window.addEventListener(SHOPPING_EVENT, read);
    return () => window.removeEventListener(SHOPPING_EVENT, read);
  }, [read]);
  useEffect(() => { if (!openKey) return; try { setOpen(localStorage.getItem(openKey) !== 'closed'); } catch { /* preferencia solo del dispositivo */ } }, [openKey]);

  function write(change: (list: ShopItem[]) => ShopItem[]) {
    if (!key) return false;
    try {
      const next = change(parseShopping(localStorage.getItem(key)));
      localStorage.setItem(key, JSON.stringify(next));
      setItems(next); setFailed(false);
      window.dispatchEvent(new Event(SHOPPING_EVENT));
      return true;
    } catch { setFailed(true); return false; }
  }
  function toggleOpen() { const next = !open; setOpen(next); if (openKey) try { localStorage.setItem(openKey, next ? 'open' : 'closed'); } catch { /* preferencia solo del dispositivo */ } }

  const guide = weeklyNutrition.find(w => w.week === week) ?? weeklyNutrition[0];
  if (!guide) return null;
  const bought = guide.items.filter(name => items.some(i => i.name === name && i.checked)).length;
  const extraItems = items.filter(item => !guide.items.includes(item.name));

  return <section className="week-guide" aria-labelledby="week-guide-title">
    <header className="week-guide-head">
      <div>
        <p className="week-guide-eyebrow">{t('Semana')} {guide.week} · {t('Consejos y compras')}</p>
        <h2 id="week-guide-title">{t(guide.title)}</h2>
      </div>
      <Button variant="ghost" size="icon" className="week-guide-toggle" aria-expanded={open} aria-controls="week-guide-body" aria-label={t(open ? 'Ocultar consejos y compras' : 'Ver consejos y compras')} onClick={toggleOpen}><ChevronDown className={open ? 'is-open' : ''}/></Button>
    </header>
    {open && <div id="week-guide-body" className="week-guide-body">
      <div ref={weeks} className="week-guide-weeks" role="group" aria-label={t('Elegir semana')} onPointerDown={() => { interacting.current = true; prepareCelebrationSound(); }} onWheel={() => { interacting.current = true; prepareCelebrationSound(); }} onKeyDown={() => { interacting.current = true; prepareCelebrationSound(); }} onScroll={e => {
        const row = e.currentTarget;
        const looped = loopWeekScroll(row.scrollLeft);
        if (looped !== row.scrollLeft) row.scrollLeft = looped;
        const index = Math.round(row.scrollLeft / 46) % 10;
        if (interacting.current && lastChip.current !== index) playSwipeSound();
        lastChip.current = index;
      }}>
        {[0, 1, 2, 3, 4, 5, 6].flatMap(cycle => weeklyNutrition.map(w => <button type="button" key={`${cycle}-${w.week}`} data-cycle={cycle} aria-hidden={cycle !== 3 ? true : undefined} tabIndex={cycle === 3 ? 0 : -1} aria-pressed={w.week === week} aria-label={`${t('Semana')} ${w.week}`} className={w.week === current ? 'is-current' : ''} onClick={() => { playSwipeSound(); setWeek(w.week); }}>{w.week}</button>))}
      </div>
      <p className="week-guide-focus">{t(guide.focus)}</p>
      <h3><Lightbulb size={18} aria-hidden="true"/>{t('Consejos prácticos')}</h3>
      <ol className="week-guide-tips">{guide.tips.map(tip => <li key={tip}>{t(tip)}</li>)}</ol>
      {guide.caution && <p className="week-guide-caution"><TriangleAlert size={18} aria-hidden="true"/><span>{t(guide.caution)}</span></p>}
      <div className="week-guide-shop-head">
        <h3><ShoppingBasket size={18} aria-hidden="true"/>{t('Compras de la semana')}</h3>
        <span role="status">{bought} / {guide.items.length} {t('Comprados')}</span>
      </div>
      <ul className="shopping-items week-guide-items">{guide.items.map(name => {
        const checked = items.some(i => i.name === name && i.checked);
        return <li key={name} className={checked ? 'purchased' : ''}><label><input type="checkbox" checked={checked} onChange={() => { write(list => toggleShopItem(list, name, () => crypto.randomUUID())); }}/><span>{t(name)}</span></label>{items.some(i => i.name === name) && <Button variant="ghost" size="icon" aria-label={`${t('Eliminar')} ${t(name)}`} onClick={() => write(list => list.filter(i => i.name !== name))}><Trash2 aria-hidden="true"/></Button>}</li>;
      })}</ul>
      <form className="week-guide-custom-form" onSubmit={e => { e.preventDefault(); if (!draft.trim()) return; if (write(list => addCustomShopItem(list, draft, () => crypto.randomUUID()))) setDraft(''); }}>
        <label htmlFor="week-guide-product">{t('Añadir a la lista')}</label>
        <div><input id="week-guide-product" value={draft} maxLength={160} placeholder={t('Producto y cantidad')} onChange={e => setDraft(e.target.value)}/><Button type="submit" size="icon" disabled={!key || !draft.trim()} aria-label={t('Añadir a la lista')}><Plus aria-hidden="true"/></Button></div>
      </form>
      <ul className="shopping-items week-guide-items">{extraItems.map(item => <li key={item.id} className={item.checked ? 'purchased' : ''}><label><input type="checkbox" checked={item.checked} onChange={() => write(list => list.map(i => i.id === item.id ? { ...i, checked: !i.checked } : i))}/><span translate="no">{item.name}</span></label><Button variant="ghost" size="icon" aria-label={`${t('Eliminar')} ${item.name}`} onClick={() => write(list => list.filter(i => i.id !== item.id))}><Trash2 aria-hidden="true"/></Button></li>)}</ul>
      {failed && <p role="alert" className="nutrition-error">{t('No se pudo guardar la lista en este dispositivo.')}</p>}
      <p className="week-guide-note">{t('Tomado de tu revista de esta semana. Elige las cantidades según tu casa; la lista se guarda en este dispositivo.')}</p>
    </div>}
  </section>;
}
