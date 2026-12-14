import { createFileRoute } from '@tanstack/react-router';
import { createClient } from '@supabase/supabase-js';
import { createOpenAI } from '@ai-sdk/openai';
import { convertToModelMessages, streamText, type UIMessage } from 'ai';
import type { Database } from '@/integrations/supabase/types';
import { createLovableAiGatewayRunIdFetch, getLovableAiGatewayRunId, withLovableAiGatewayRunIdHeader } from '@/lib/ai/run-id';
import { retrieveProgramContext } from '@/lib/program-knowledge.server';
import { programAssistantInstructions, type ProgramReplyLanguage } from '@/lib/program-assistant-prompt.server';

const json = (status: number, message: string) => new Response(JSON.stringify({ error: message }), { status, headers: { 'content-type': 'application/json' } });

export const Route = createFileRoute('/api/program-assistant')({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const token = request.headers.get('authorization')?.replace(/^Bearer\s+/i, '');
        if (!token) return json(401, 'Inicia sesión para usar el asistente.');
        const supabase = createClient<Database>(process.env['SUPABASE_URL']!, process.env['SUPABASE_PUBLISHABLE_KEY']!, { global: { headers: { Authorization: `Bearer ${token}` } }, auth: { persistSession: false, autoRefreshToken: false } });
        const { data: claims, error: authError } = await supabase.auth.getClaims(token);
        const userId = claims?.claims?.sub;
        if (authError || !userId) return json(401, 'Tu sesión ha caducado. Vuelve a iniciar sesión.');
        const apiKey = process.env['LOVABLE_API_KEY'];
        if (!apiKey) return json(500, 'El asistente no está configurado.');

        const body = (await request.json().catch(() => null)) as { messages?: UIMessage[]; language?: string; week?: number } | null;
        const messages = Array.isArray(body?.messages) ? body.messages : [];
        const last = messages.at(-1);
        const question = last?.role === 'user' ? last.parts.map(p => (p.type === 'text' ? p.text : '')).join(' ').trim() : '';
        if (!question || question.length > 2000) return json(400, 'Escribe una pregunta de hasta 2000 caracteres.');
        const requestedLanguage = body?.language;
        const replyLanguage: ProgramReplyLanguage = requestedLanguage === 'en' || requestedLanguage === 'fr' || requestedLanguage === 'pt' ? requestedLanguage : 'es';
        const language = replyLanguage === 'es' ? 'es' : 'en';

        const saved = await supabase.from('program_assistant_messages').insert({ user_id: userId, message: JSON.parse(JSON.stringify(last)) });
        if (saved.error) return json(500, 'No se pudo guardar tu pregunta.');

        const { data: notes } = await supabase.from('program_week_resources').select('week,medical_notes');
        // Follow-up reflections may not repeat the topic or week from earlier turns.
        const retrievalQuestions = messages.filter(message => message.role === 'user').slice(-3)
          .map(message => message.parts.map(part => part.type === 'text' ? part.text : '').join(' ').slice(0, 2000));
        const contexts = await Promise.all(retrievalQuestions.map(query => retrieveProgramContext(query, language, notes ?? [], typeof body?.week === 'number' ? body.week : undefined)));
        const context = [...new Set(contexts.flatMap(value => value.split('\n\n')).filter(Boolean))].join('\n\n');

        const instructions = programAssistantInstructions(replyLanguage, context);

        const runIdFetch = createLovableAiGatewayRunIdFetch(getLovableAiGatewayRunId(request));
        const provider = createOpenAI({ baseURL: 'https://ai.gateway.lovable.dev/v1', apiKey, headers: { 'Lovable-API-Key': apiKey, 'X-Lovable-AIG-SDK': 'vercel-ai-sdk' }, fetch: runIdFetch.fetch });
        const result = streamText({
          model: provider.responses('openai/gpt-6-astra'),
          instructions,
          messages: await convertToModelMessages(messages),
          abortSignal: request.signal,
          providerOptions: { openai: { forceReasoning: true, reasoningEffort: 'low', reasoningSummary: 'auto', store: false, include: ['reasoning.encrypted_content'] } },
        });
        return withLovableAiGatewayRunIdHeader(result.toUIMessageStreamResponse({
          originalMessages: messages,
          onFinish: async ({ responseMessage }) => {
            const { error } = await supabase.from('program_assistant_messages').insert({ user_id: userId, message: JSON.parse(JSON.stringify(responseMessage)) });
            if (error) console.error('program assistant save failed', error.message);
          },
          onError: error => { const status = (error as { statusCode?: number })?.statusCode; return status === 402 ? 'Sin créditos de IA disponibles en este momento.' : status === 429 ? 'Demasiadas preguntas seguidas. Espera un momento.' : 'El asistente no pudo responder. Inténtalo de nuevo.'; },
        }), runIdFetch);
      },
    },
  },
});
