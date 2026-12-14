import { Moon, Sun } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAccountSettings } from './account-settings';

export function ThemeToggle({ className = '' }: { className?: string }) {
  const { settings, saveSettings, t } = useAccountSettings();
  const dark = settings.theme === 'dark';
  return <Button variant="ghost" size="icon" className={`theme-toggle ${className}`} aria-label={t(dark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro')} title={t(dark ? 'Modo claro' : 'Modo oscuro')} onClick={() => void saveSettings({ theme: dark ? 'light' : 'dark' })}>{dark ? <Sun size={20} /> : <Moon size={20} />}</Button>;
}
