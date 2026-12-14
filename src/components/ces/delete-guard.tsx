import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { useAccountSettings } from './account-settings';

// Global guard: any click on a delete control (trash icon or "Eliminar/Delete/Supprimer/Excluir" label)
// asks for confirmation first, then replays the original click.
const WORDS = /^(eliminar|borrar|delete|remove|supprimer|excluir|apagar)\b/i;

function isDeleteControl(el: HTMLElement) {
  if (el.closest('[data-delete-confirm-dialog]') || el.dataset['noConfirm'] !== undefined) return false;
  if (el.querySelector('svg.lucide-trash-2, svg.lucide-trash')) return true;
  const label = (el.getAttribute('aria-label') || el.textContent || '').trim();
  return WORDS.test(label);
}

export function DeleteGuard() {
  const { t } = useAccountSettings();
  const [target, setTarget] = useState<HTMLElement | null>(null);
  const allow = useRef<HTMLElement | null>(null);
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const el = (e.target as HTMLElement | null)?.closest<HTMLElement>('button, [role="menuitem"], a');
      if (!el || !isDeleteControl(el)) return;
      if (allow.current === el) { allow.current = null; return; }
      e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
      setTarget(el);
    };
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, []);
  function confirm() {
    const el = target; setTarget(null);
    if (!el || !el.isConnected) return;
    allow.current = el;
    const native = window.confirm; window.confirm = () => true; // avoid asking twice
    try { el.click(); } finally { window.confirm = native; }
  }
  return <Dialog open={!!target} onOpenChange={o => { if (!o) setTarget(null); }}>
    <DialogContent data-delete-confirm-dialog className="max-w-sm">
      <DialogTitle>{t('¿Estás seguro de que quieres eliminar esto?')}</DialogTitle>
      <DialogDescription>{t('Esta acción no se puede deshacer.')}</DialogDescription>
      <div className="flex justify-end gap-2 pt-2">
        <Button variant="ghost" onClick={() => setTarget(null)}>{t('Cancelar')}</Button>
        <Button variant="destructive" onClick={confirm}>{t('Sí, eliminar')}</Button>
      </div>
    </DialogContent>
  </Dialog>;
}
