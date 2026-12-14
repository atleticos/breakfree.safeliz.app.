import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { useEffect } from 'react';
import { LoginScreen } from '@/components/ces/auth';
import { useCES } from '@/components/ces/provider';

export const Route = createFileRoute('/')({
  head: () => ({ meta: [
    { title: 'Bienvenido · CES / Break Free' },
    { name: 'description', content: 'Accede a CES / Break Free como cliente o como staff del centro.' },
    { property: 'og:title', content: 'Bienvenido · CES / Break Free' },
    { property: 'og:description', content: 'Accede a CES / Break Free como cliente o como staff del centro.' },
    { property: 'og:type', content: 'website' },
    { name: 'twitter:card', content: 'summary' },
  ] }),
  component: Welcome,
});

function Welcome() {
  const { user, role, loaded } = useCES();
  const navigate = useNavigate();
  useEffect(() => { if (loaded && user) void navigate({ to: role === 'admin' || role === 'staff' ? '/admin' : '/cliente/programa', replace: true }); }, [loaded, user, role, navigate]);
  return <LoginScreen />;
}
