import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { Check, ChevronDown, Search } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { matchesExerciseSearch } from './movekit-i18n';

export type FilterOption = { value: string; label: string; hint?: string | undefined };

export function FilterCombobox({ label, options, value, onChange, allLabel, searchLabel, emptyLabel }: {
  label: string;
  options: FilterOption[];
  value: string;
  onChange: (value: string) => void;
  allLabel: string;
  searchLabel: string;
  emptyLabel: string;
}) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const [active, setActive] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const filtered = useMemo(() => (q.trim() ? options.filter(o => matchesExerciseSearch(q, [o.label, o.hint ?? ''])) : options), [options, q]);
  const selected = options.find(o => o.value === value);

  useEffect(() => {
    if (!open) return;
    setQ('');
    setActive(0);
    const id = requestAnimationFrame(() => input.current?.focus());
    return () => cancelAnimationFrame(id);
  }, [open]);

  useEffect(() => {
    list.current?.querySelector<HTMLElement>(`[data-index="${active}"]`)?.scrollIntoView({ block: 'nearest' });
  }, [active]);

  const pick = (next: string) => { onChange(next); setOpen(false); };

  function onKeyDown(e: KeyboardEvent) {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      if (!filtered.length) return;
      e.preventDefault();
      const step = e.key === 'ArrowDown' ? 1 : -1;
      setActive(a => (a + step + filtered.length) % filtered.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const hit = filtered[active];
      if (hit) pick(hit.value);
    }
  }

  return <Popover open={open} onOpenChange={setOpen}>
    <PopoverTrigger asChild>
      <button type="button" className="coach-filter-combo" data-active={!!selected} aria-label={label} aria-haspopup="listbox" aria-expanded={open}>
        <span className="truncate">{selected ? selected.label : label}</span>
        <ChevronDown size={16} aria-hidden="true" />
      </button>
    </PopoverTrigger>
    <PopoverContent align="start" className="coach-filter-panel w-auto min-w-[16rem] max-w-[22rem] p-2" onOpenAutoFocus={e => e.preventDefault()}>
      <div className="coach-search"><Search size={16} aria-hidden="true" /><input ref={input} value={q} onChange={e => { setQ(e.target.value); setActive(0); }} onKeyDown={onKeyDown} placeholder={searchLabel} aria-label={searchLabel} /></div>
      <div className="coach-filter-list" ref={list} role="listbox">
        <button type="button" className="coach-filter-item" role="option" aria-selected={!value} onClick={() => pick('')}>{allLabel}{!value && <Check size={15} aria-hidden="true" />}</button>
        {filtered.length ? filtered.map((o, i) => <button type="button" key={o.value} data-index={i} data-active={i === active} className="coach-filter-item" role="option" aria-selected={o.value === value} onMouseEnter={() => setActive(i)} onClick={() => pick(o.value)}>
          <span className="coach-filter-text">{o.label}{o.hint ? <small> · {o.hint}</small> : null}</span>
          {o.value === value && <Check size={15} aria-hidden="true" />}
        </button>) : <p className="coach-filter-empty">{emptyLabel}</p>}
      </div>
    </PopoverContent>
  </Popover>;
}
