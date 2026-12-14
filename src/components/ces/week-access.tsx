import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useCES } from './provider';
import type { WeekAccess } from './week-model';

const Context = createContext<{
  access: WeekAccess[];
  error: string;
  loading: boolean;
  refresh: () => Promise<void>;
}>({
  access: [],
  error: '',
  loading: true,
  refresh: async () => {},
});

// Shared across every provider instance: dedupes concurrent requests and
// throttles repeated refreshes triggered by progress changes.
const MIN_INTERVAL = 30_000;
const shared: Record<string, { at: number; inflight?: Promise<WeekAccess[] | null> | undefined }> = {};

async function fetchAccess(userId: string, force: boolean): Promise<WeekAccess[] | null | 'skip'> {
  const entry = (shared[userId] ??= { at: 0 });
  if (entry.inflight) return entry.inflight;
  if (!force && Date.now() - entry.at < MIN_INTERVAL) return 'skip';
  entry.inflight = (async () => {
    const { data, error } = await supabase.rpc('ces_program_access');
    entry.at = Date.now();
    if (error) { console.error('Error fetching week access:', error); return null; }
    return (data ?? []) as WeekAccess[];
  })().finally(() => { entry.inflight = undefined; });
  return entry.inflight;
}

export function WeekAccessProvider({ children }: { children: ReactNode }) {
  const { user, progress, syncState } = useCES();
  const [access, setAccess] = useState<WeekAccess[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const userRef = useRef(user?.id);
  userRef.current = user?.id;

  const load = async (force: boolean) => {
    const id = userRef.current;
    if (!id) return;
    if (!navigator.onLine) {
      setError('Sin conexión: se mantienen las semanas ya desbloqueadas.');
      setLoading(false);
      return;
    }
    const result = await fetchAccess(id, force);
    if (userRef.current !== id) return;
    if (result === 'skip') {
      try { const c = localStorage.getItem(`ces-week-access-${id}`); if (c) setAccess(JSON.parse(c)); } catch {}
    } else if (result === null) {
      setError('No pudimos comprobar tus semanas. Inténtalo al recuperar la conexión.');
    } else {
      setAccess(result);
      try { localStorage.setItem(`ces-week-access-${id}`, JSON.stringify(result)); } catch {}
      setError('');
    }
    setLoading(false);
  };

  const refresh = () => load(true);

  useEffect(() => {
    if (!user) {
      setAccess([{ week: 1, available_at: new Date().toISOString(), completed_at: null }]);
      setLoading(false);
      return;
    }
    try {
      const cached = localStorage.getItem(`ces-week-access-${user.id}`);
      if (cached) { setAccess(JSON.parse(cached)); setLoading(false); }
    } catch {}
    void load(false);
    const timer = setInterval(() => void load(false), 5 * 60_000);
    const online = () => void load(true);
    window.addEventListener('online', online);
    return () => { clearInterval(timer); window.removeEventListener('online', online); };
  }, [user?.id]);

  // Progress changes may complete a week: refresh, but throttled and deduped.
  useEffect(() => { if (user) void load(false); }, [progress.days, syncState]);

  return (
    <Context.Provider value={{ access, error, loading, refresh }}>
      {children}
    </Context.Provider>
  );
}

export const useWeekAccess = () => useContext(Context);
