import type { Signature } from './evaluation-model';
import { CONSENT_TEXT } from './evaluation-consent';

export type SelfConsentInput = { signer_name: string; identity_number: string; document_text: string; client_signature: Signature };
/** Validates what a member signs on their own; returns the row to store or the reason it cannot be saved yet. */
export function selfConsent(v: { name: string; identity: string; signature: Signature; accepted: boolean }): { ok: true; row: SelfConsentInput } | { ok: false; error: string } {
  const name = v.name.trim(); const identity = v.identity.trim(); const strokes = v.signature.filter(s => s.length >= 2).slice(0, 100);
  if (name.length < 3 || name.length > 200) return { ok: false, error: 'Escribe tu nombre y apellidos.' };
  if (identity.length < 3 || identity.length > 80) return { ok: false, error: 'Escribe tu DNI, NIE o pasaporte.' };
  if (!strokes.length) return { ok: false, error: 'Dibuja tu firma en el recuadro.' };
  if (!v.accepted) return { ok: false, error: 'Marca la casilla para confirmar que has leído la autorización.' };
  return { ok: true, row: { signer_name: name, identity_number: identity, document_text: CONSENT_TEXT, client_signature: strokes } };
}
