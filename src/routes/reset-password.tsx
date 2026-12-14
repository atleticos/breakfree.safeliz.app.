import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';

export const Route = createFileRoute('/reset-password')({
  head: () => ({ meta: [
    { title: 'Cambiar contraseña · CES Break Free' },
    { name: 'description', content: 'Crea una nueva contraseña para tu cuenta CES / Break Free.' },
    { property: 'og:title', content: 'Cambiar contraseña · CES Break Free' },
    { property: 'og:description', content: 'Crea una nueva contraseña para tu cuenta CES / Break Free.' },
    { property: 'og:type', content: 'website' },
    { name: 'twitter:card', content: 'summary' },
  ] }),
  component: ResetPassword,
});

function ResetPassword() {
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  return <section className="access-page"><span>🔑</span><h1>Nueva contraseña</h1><p>Escribe la contraseña que quieres usar a partir de ahora.</p>
    <form className="form-stack" onSubmit={async e => { e.preventDefault(); const { error } = await supabase.auth.updateUser({ password }); if (error) { setMessage(error.message); return; } setMessage('Contraseña actualizada.'); void navigate({ to: '/cliente/programa' }); }}>
      <label>Contraseña<input type="password" minLength={6} required value={password} onChange={e => setPassword(e.target.value)} autoComplete="new-password" /></label>
      <Button type="submit">Guardar contraseña</Button>
    </form>{message && <p role="status" className="form-message">{message}</p>}</section>;
}
