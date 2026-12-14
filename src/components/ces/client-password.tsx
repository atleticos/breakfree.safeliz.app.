import { useState } from 'react';
import { useServerFn } from '@tanstack/react-start';
import { KeyRound } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { setClientPassword } from '@/lib/client-password.functions';
import { useAccountSettings } from './account-settings';

export function ClientPasswordReset({ memberId }: { memberId: string }) {
  const { t } = useAccountSettings();
  const change = useServerFn(setClientPassword);
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  return <form className="form-stack" onSubmit={async e => { e.preventDefault(); setBusy(true); setMessage(''); try { await change({ data: { memberId, password } }); setPassword(''); setMessage(t('Contraseña actualizada.')); } catch (err) { setMessage(t(err instanceof Error ? err.message : 'No se pudo cambiar la contraseña.')); } finally { setBusy(false); } }}>
    <label>{t('Nueva contraseña del cliente')}<input type="text" minLength={6} required value={password} onChange={e => setPassword(e.target.value)} autoComplete="off" /></label>
    <Button type="submit" variant="outline" disabled={busy || password.length < 6}><KeyRound size={16} />{t('Cambiar contraseña')}</Button>
    {message && <p role="status" className="form-message">{message}</p>}
  </form>;
}
