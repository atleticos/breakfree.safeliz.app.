import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { useEffect } from 'react';
import { LoginScreen } from '@/components/ces/auth';
import { metadata } from '@/components/ces/model';
import { rememberReferralFromUrl } from '@/components/ces/referral-capture';
import { useCES } from '@/components/ces/provider';
export const Route = createFileRoute('/auth')({ head: () => metadata('Acceso', 'Inicia sesión para acceder a tu programa privado.'), component: Access });
function Access() {
  rememberReferralFromUrl();
  const { user, role, loaded } = useCES();
  const navigate = useNavigate();
  useEffect(() => { if (loaded && user) void navigate({ to: '/cliente/programa', replace: true }); }, [loaded, user, role, navigate]);
  return <LoginScreen />;
}
