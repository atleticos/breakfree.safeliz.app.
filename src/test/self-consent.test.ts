import { describe, expect, it } from 'vitest';
import { selfConsent } from '@/lib/self-consent';
import { CONSENT_TEXT } from '@/lib/evaluation-consent';
import { consentPdf } from '@/lib/evaluation-pdf';

const signature = [[[0.1, 0.2], [0.8, 0.7]], [[0.5, 0.5]]];
describe('member self-signed consent', () => {
  it('cannot be saved without name, identity document, signature and acceptance', () => {
    expect(selfConsent({ name: ' ', identity: 'X1234567', signature, accepted: true }).ok).toBe(false);
    expect(selfConsent({ name: 'Lucía Garí', identity: '', signature, accepted: true }).ok).toBe(false);
    expect(selfConsent({ name: 'Lucía Garí', identity: 'X1234567', signature: [[[0.5, 0.5]]], accepted: true }).ok).toBe(false);
    expect(selfConsent({ name: 'Lucía Garí', identity: 'X1234567', signature, accepted: false }).ok).toBe(false);
  });
  it('stores the official text, trimmed identity and only real strokes', () => {
    const r = selfConsent({ name: ' Lucía Garí ', identity: ' X1234567 ', signature, accepted: true });
    expect(r).toEqual({ ok: true, row: { signer_name: 'Lucía Garí', identity_number: 'X1234567', document_text: CONSENT_TEXT, client_signature: [[[0.1, 0.2], [0.8, 0.7]]] } });
  });
  it('builds a PDF for a consent signed without a consultant', async () => {
    const blob = await consentPdf({ signer_name: 'Lucía Garí', identity_number: 'X1234567', document_text: CONSENT_TEXT, client_signature: signature, signed_at: '2026-12-13T10:00:00Z' });
    expect(blob.type).toBe('application/pdf'); expect(blob.size).toBeGreaterThan(1500);
  });
});
