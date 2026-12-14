import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Link, useNavigate } from '@tanstack/react-router';
import { Eye, EyeOff } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import logo from '@/assets/break-free-logo.png.asset.json';
import { useAccountSettings } from './account-settings';
import { useCES } from './provider';

// iOS keyboards auto-capitalise and may append a space; Auth emails are case-insensitive lowercase.
export const normalizeEmail = (value: string) => value.trim().toLowerCase();

function LoginForm({ onDone, redirect = true }: { onDone?: () => void; redirect?: boolean }) {
  const { t } = useAccountSettings();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setMessage('');
    try {
      const { data, error } = await supabase.auth.signInWithPassword({ email: normalizeEmail(email), password });
      if (error) { setMessage(error.message); return; }
      const role = (await supabase.from('user_roles').select('role').eq('user_id', data.user.id).maybeSingle()).data?.role;
      onDone?.();
      if (redirect) void navigate({ to: '/cliente/programa', replace: true });
    } catch { setMessage('Sin conexión. Revisa tu internet e inténtalo de nuevo.'); }
    finally { setBusy(false); }
  }
  async function forgot() {
    const value = normalizeEmail(email);
    if (!value) { setMessage('Escribe tu email arriba para recuperar la contraseña.'); return; }
    const { error } = await supabase.auth.resetPasswordForEmail(value, { redirectTo: `${window.location.protocol.startsWith('http') ? window.location.origin : 'https://breakfree.habitosatleticos.com'}/reset-password` });
    setMessage(error ? error.message : 'Te enviamos un enlace para cambiar tu contraseña.');
  }
  return <form onSubmit={submit} className="login-form" method="post" autoComplete="on">
    <input required type="email" inputMode="email" autoCapitalize="none" autoCorrect="off" spellCheck={false} autoComplete="username" placeholder="email@address.com" aria-label={t('Email')} value={email} onChange={e => setEmail(e.target.value)} />
    <div className="login-password">
      <input required minLength={6} type={show ? 'text' : 'password'} autoCapitalize="none" autoCorrect="off" autoComplete="current-password" placeholder={t('Contraseña')} aria-label={t('Contraseña')} value={password} onChange={e => setPassword(e.target.value)} />
      <button type="button" aria-label={t(show ? 'Ocultar contraseña' : 'Mostrar contraseña')} onClick={() => setShow(!show)}>{show ? <EyeOff size={20} /> : <Eye size={20} />}</button>
    </div>
    <button type="button" className="login-forgot" onClick={() => void forgot()}>{t('¿Olvidaste tu contraseña?')}</button>
    <Button disabled={busy} type="submit" className="login-submit">{t(busy ? 'Un momento…' : 'Entrar')}</Button>
    {message && <p role="status" className="login-message">{t(message)}</p>}
  </form>;
}

export function LoginScreen() {
  const { t } = useAccountSettings();
  return <section className="login-screen">
    <div className="login-top"><img loading="eager" fetchPriority="high" decoding="async" src={logo.url} alt="Break Free" /></div>
    <div className="login-panel">
      <LoginForm redirect={false} />
      <p className="login-legal">{t('Al utilizar esta app, aceptas:')}<br /><span><Link to="/privacidad">{t('Declaración de Privacidad')}</Link> · <Link to="/terminos">{t('Términos y Condiciones')}</Link> · <Link to="/soporte">{t('Soporte técnico')}</Link></span><br /><small>{t('Los contenidos de entrenamiento, nutrición y el análisis de comidas con IA son orientativos y no sustituyen el consejo de un médico o profesional de la salud.')}</small></p>
    </div>
  </section>;
}

export function Auth({ open, onOpenChange }: { open: boolean; onOpenChange: (v: boolean) => void }) {
  const { t } = useAccountSettings();
  const { user } = useCES();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  return <Dialog open={open} onOpenChange={onOpenChange}><DialogContent className="auth-dialog">
    <DialogTitle>{user ? t('Tu cuenta') : t('¡Qué bueno verte!')}</DialogTitle>
    <DialogDescription>{t('Breakfree - 10 semanas para el cambio')}</DialogDescription>
    {user ? <>
      <p>{user.email}</p>
      <Button variant="outline" onClick={() => { onOpenChange(false); void navigate({ to: '/cliente/perfil' }); }}>{t('Mi perfil y preferencias')}</Button>
      <Button onClick={async () => { await queryClient.cancelQueries(); queryClient.clear(); await supabase.auth.signOut(); onOpenChange(false); void navigate({ to: '/', replace: true }); }}>{t('Cerrar sesión')}</Button>
    </> : <LoginForm onDone={() => onOpenChange(false)} />}
  </DialogContent></Dialog>;
}
