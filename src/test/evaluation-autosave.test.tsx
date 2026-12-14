import { describe,it,expect } from 'vitest';
import { CONSENT_TEXT } from '@/lib/evaluation-consent';
import { evaluationResult } from '@/lib/evaluation-model';
import fs from 'node:fs';
import {evaluationDraft,evaluationSaveCommand} from '@/lib/evaluation-draft';
describe('evaluation consent and access boundaries',()=>{
 it('keeps the supplied authorization and contact details intact',()=>{expect(CONSENT_TEXT).toContain('C/ Pradillo 6, Colmenar Viejo, 28770 (Madrid)');expect(CONSENT_TEXT).toContain('infos@educacionysalud.es');expect(CONSENT_TEXT).toContain('Reglamento General de Protección de Datos (UE) 2016/679');expect(CONSENT_TEXT).toContain('no tiene como finalidad sustituir la atención de un profesional sanitario');});
 it('preserves completion on autosave and checks revisions',()=>{const draft=evaluationDraft({},3,'',null);expect(evaluationSaveCommand(draft,'completed').complete).toBe(true);expect(evaluationSaveCommand(draft,'draft').complete).toBe(false);expect(evaluationSaveCommand(draft,'draft',true).complete).toBe(true);const server=fs.readFileSync('src/lib/evaluation.functions.ts','utf8');expect(server).toContain(".eq('revision',data.revision)");});
 it('retains controller workout history independently of clinical authorization',()=>{const client=fs.readFileSync('src/components/ces/client-dossier.tsx','utf8');expect(client).toContain('Historial de entrenamientos autorizado');});
 it('rejects an invalid evaluation result',()=>{expect(evaluationResult.safeParse({id:'bad'}).success).toBe(false);});
});
