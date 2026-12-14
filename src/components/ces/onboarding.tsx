import { useEffect, useRef, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { Camera, Check, ChevronLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { supabase } from '@/integrations/supabase/client';
import { saveWellness, wellnessPrefs } from '@/lib/wellness.functions';
import { latest } from '@/lib/wellness-model';
import { ageFromBirth } from '@/lib/metric-references';
import { useAccountSettings } from './account-settings';
import { localDate } from './metric-recorder';
import { useCES } from './provider';
import { appLanguageLabels, appLanguages, type AppLanguage } from './translations';
import { useWellnessEntries } from './wellness-data';

const QUESTIONS = [
  { metric: 'weight', title: '¿Cuánto pesas ahora?', unit: 'kg', hint: 'Con tu peso calculamos tu meta diaria de agua.' },
  { metric: 'height', title: '¿Cuánto mides?', unit: 'cm', hint: 'Con tu altura calculamos tu índice de masa corporal.' },
  { metric: 'sitting_hours', title: '¿Cuántas horas pasas sentado al día?', unit: 'h', hint: 'Cuenta el trabajo, el transporte y el tiempo de pantalla.' },
  { metric: 'sleep_hours', title: '¿Cuántas horas duermes actualmente?', unit: 'h', hint: 'Indica lo que duermes de verdad en una noche normal.' },
] as const;
const WORK_TYPES = [['activo', 'Activo', 'Estoy de pie o en movimiento casi todo el día.'], ['intermedio', 'Intermedio', 'Alterno ratos sentado con ratos en movimiento.'], ['sedentario', 'Sedentario', 'Paso casi toda la jornada sentado.']] as const;
const HEALTH_APPS = [['apple', 'Apple Health'], ['google', 'Google Health'], ['ninguna', 'Ahora no']] as const;
type WorkType = typeof WORK_TYPES[number][0]; type HealthApp = typeof HEALTH_APPS[number][0];
/** Screens in order; members answer the health and lifestyle ones, staff only language and photo. */
export const onboardingSteps = (member: boolean) => member ? ['language', 'photo', 'birth', 'weight', 'height', 'work', 'sitting_hours', 'sleep_hours', 'health'] as const : ['language', 'photo'] as const;
const validBirth = (value: string) => /^\d{4}-\d{2}-\d{2}$/.test(value) && value <= new Date().toISOString().slice(0, 10) && value >= '1900-01-01';
const doneKey = (id: string) => `breakfree-onboarded:${id}`;
/** The questions are asked once per sign-in: the mark stores which sign-in already answered them. */
export const onboardingPending = (stored: string | null, signIn: string | undefined) => stored !== (signIn ?? 'session');

export function Onboarding() {
  const { user, role, loaded } = useCES();
  const { settings, ready, avatar, saveSettings, refreshAvatar, t } = useAccountSettings();
  const qc = useQueryClient();
  const [open, setOpen] = useState(false); const [step, setStep] = useState(0); const [values, setValues] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false); const [message, setMessage] = useState(''); const file = useRef<HTMLInputElement>(null);
  const member = role === 'cliente'; const id = user?.id; const signIn = user?.last_sign_in_at;
  const entries = useWellnessEntries(open && member ? id : undefined);
  const stored = useQuery({ queryKey: ['onboard-profile', id], enabled: open && member && !!id, queryFn: async () => { const { data, error } = await supabase.from('profiles').select('basics,wellness_preferences').eq('user_id', id!).single(); if (error) throw error; return { birth: (data.basics as { birth?: string } | null)?.birth ?? '', ...(data.wellness_preferences as { workType?: WorkType; healthApp?: HealthApp } | null) }; } });
  const [birth, setBirth] = useState<string>(); const [work, setWork] = useState<WorkType>(); const [health, setHealth] = useState<HealthApp>();
  const birthValue = birth ?? stored.data?.birth ?? ''; const workValue = work ?? stored.data?.workType; const healthValue = health ?? stored.data?.healthApp;
  const saveFn = useServerFn(saveWellness); const prefsFn = useServerFn(wellnessPrefs);
  const decided = useRef('');
  useEffect(() => { if (!id) { decided.current = ''; setOpen(false); } }, [id]);
  useEffect(() => {
    // Decided once per sign-in, so a background session refresh never restarts or hides the questions.
    const mark = `${id}:${signIn}`;
    if (!id || !loaded || !ready || decided.current === mark) return;
    decided.current = mark;
    let stored: string | null = null; try { stored = localStorage.getItem(doneKey(id)); } catch { /* storage unavailable */ }
    const pending = navigator.onLine && onboardingPending(stored, signIn);
    if (pending) { setStep(0); setValues({}); setMessage(''); setBirth(undefined); setWork(undefined); setHealth(undefined); }
    setOpen(pending);
  }, [id, signIn, loaded, ready]);
  function close() { if (id) { try { localStorage.setItem(doneKey(id), signIn ?? 'session'); } catch { /* storage unavailable */ } } setOpen(false); }
  const finish = useMutation({
    mutationFn: async () => {
      if (!id || !member) return;
      const list = QUESTIONS.flatMap(q => { const raw = (values[q.metric] ?? '').trim().replace(',', '.'); const value = Number(raw); return raw && Number.isFinite(value) && value > 0 && value !== latest(entries.data ?? [], q.metric)?.value ? [{ metric: q.metric, value, value2: null }] : []; });
      if (list.length) await saveFn({ data: { memberId: id, date: localDate(), entries: list } });
      if (birth !== undefined && validBirth(birth) && birth !== stored.data?.birth) {
        const { data, error } = await supabase.from('profiles').select('basics').eq('user_id', id).single(); if (error) throw error;
        const { error: saveError } = await supabase.from('profiles').update({ basics: { ...data.basics as Record<string, unknown>, birth } }).eq('user_id', id); if (saveError) throw saveError;
      }
      await prefsFn({ data: { baselineDone: true, ...(workValue ? { workType: workValue } : {}), ...(healthValue ? { healthApp: healthValue } : {}) } });
    },
    onSuccess: async () => { await Promise.all([qc.invalidateQueries({ queryKey: ['body-metrics', id] }), qc.invalidateQueries({ queryKey: ['wellness-prefs', id] }), qc.invalidateQueries({ queryKey: ['onboard-profile', id] })]); close(); },
  });
  if (!open || !id) return null;
  const steps = onboardingSteps(member); const total = steps.length; const kind = steps[step]; const question = QUESTIONS.find(q => q.metric === kind); const last = step === total - 1; const age = ageFromBirth(birthValue);
  async function chooseLanguage(language: AppLanguage) { setMessage(''); try { await saveSettings({ language }); } catch { setMessage('No se pudo guardar. Revisa tu conexión.'); } }
  async function upload(picked: File | undefined) {
    if (!picked || busy || !id) return;
    if (!picked.type.startsWith('image/') || picked.size > 5 * 1024 * 1024) { setMessage('Selecciona una imagen de menos de 5 MB.'); return; }
    setBusy(true); setMessage('');
    try {
      const path = `${id}/avatar-${crypto.randomUUID()}`;
      const { error } = await supabase.storage.from('progress-photos').upload(path, picked, { contentType: picked.type }); if (error) throw error;
      const { data, error: readError } = await supabase.from('profiles').select('basics').eq('user_id', id).single(); if (readError) throw readError;
      const { error: saveError } = await supabase.from('profiles').update({ basics: { ...data.basics as Record<string, unknown>, avatarPath: path } }).eq('user_id', id); if (saveError) throw saveError;
      await refreshAvatar(path);
    } catch { setMessage('No se pudo guardar. Revisa tu conexión.'); } finally { setBusy(false); }
  }
  function next() { setMessage(''); if (last) finish.mutate(); else setStep(step + 1); }
  const shown = question ? values[question.metric] ?? String(latest(entries.data ?? [], question.metric)?.value ?? '') : '';
  return <div className="onboard" role="dialog" aria-modal="true" aria-label={t('Preguntas iniciales')}>
    <header className="onboard-top">{step > 0 ? <button type="button" className="onboard-back" aria-label={t('Volver')} onClick={() => { setMessage(''); setStep(step - 1); }}><ChevronLeft size={22} /></button> : <span />}<div className="onboard-dots" aria-hidden="true">{Array.from({ length: total }, (_, i) => <i key={i} data-on={i <= step || undefined} />)}</div><small>{step + 1}/{total}</small></header>
    <div className="onboard-body">
      {kind === 'language' && <><h1>{t('¿En qué idioma quieres usar la app?')}</h1><div className="onboard-options">{appLanguages.map(language => <button key={language} type="button" translate="no" aria-pressed={settings.language === language} onClick={() => void chooseLanguage(language)}><span>{appLanguageLabels[language]}</span>{settings.language === language && <Check size={20} />}</button>)}</div></>}
      {kind === 'photo' && <><h1>{t(avatar ? 'Tu foto de perfil' : 'Añade tu foto de perfil')}</h1><p>{t(avatar ? 'Puedes cambiarla o continuar con la que ya tienes.' : 'Tu foto aparece en la comunidad y en los desafíos. Es necesaria para continuar.')}</p><button type="button" className="onboard-photo" onClick={() => file.current?.click()} disabled={busy} aria-label={t(avatar ? 'Cambiar foto' : 'Subir foto')}>{avatar ? <img src={avatar} alt="" /> : <Camera size={44} />}</button><input ref={file} type="file" accept="image/*" hidden onChange={e => { void upload(e.target.files?.[0]); e.target.value = ''; }} /><Button variant="outline" disabled={busy} onClick={() => file.current?.click()}>{t(busy ? 'Guardando…' : avatar ? 'Cambiar foto' : 'Subir foto')}</Button></>}
      {question && <><h1>{t(question.title)}</h1><p>{t(question.hint)}</p><label className="onboard-number"><Input type="number" inputMode="decimal" min="0" step="0.1" aria-label={t(question.title)} value={shown} onChange={e => setValues(prev => ({ ...prev, [question.metric]: e.target.value }))} /><span translate="no">{question.unit}</span></label><small>{t('Si no lo sabes, puedes dejarlo vacío.')}</small></>}
      {kind === 'birth' && <><h1>{t('¿Cuál es tu fecha de nacimiento?')}</h1><p>{t('Con tu edad ajustamos las tablas de referencia de tus medidas.')}</p><label className="onboard-number onboard-date"><Input type="date" min="1900-01-01" max={new Date().toISOString().slice(0, 10)} aria-label={t('Fecha de nacimiento')} value={birthValue} onChange={e => setBirth(e.target.value)} /></label>{birthValue && validBirth(birthValue) && age !== undefined ? <p className="onboard-age" role="status"><strong translate="no">{age}</strong> {t('años')}</p> : <small>{t('Si no lo sabes, puedes dejarlo vacío.')}</small>}</>}
      {kind === 'work' && <><h1>{t('¿Cómo es tu trabajo?')}</h1><div className="onboard-options">{WORK_TYPES.map(([value, label, hint]) => <button key={value} type="button" aria-pressed={workValue === value} onClick={() => setWork(value)}><span><b>{t(label)}</b><small>{t(hint)}</small></span>{workValue === value && <Check size={20} />}</button>)}</div></>}
      {kind === 'health' && <><h1>{t('¿Quieres conectar Apple Health o Google Health?')}</h1><p>{t('La conexión todavía no está activa: por ahora solo guardamos tu preferencia.')}</p><div className="onboard-options">{HEALTH_APPS.map(([value, label]) => <button key={value} type="button" aria-pressed={healthValue === value} onClick={() => setHealth(value)}><span translate={value === 'ninguna' ? undefined : 'no'}>{value === 'ninguna' ? t(label) : label}</span>{healthValue === value && <Check size={20} />}</button>)}</div></>}
      {message && <p role="alert">{t(message)}</p>}
      {finish.isError && <p role="alert">{t('No se pudo guardar. Revisa tu conexión.')} <button type="button" className="onboard-link" onClick={close}>{t('Entrar sin guardar')}</button></p>}
    </div>
    <footer className="onboard-foot"><Button size="lg" disabled={busy || finish.isPending || (kind === 'photo' && !avatar)} onClick={next}>{t(finish.isPending ? 'Guardando…' : last ? 'Entrar a la app' : 'Siguiente')}</Button></footer>
  </div>;
}
