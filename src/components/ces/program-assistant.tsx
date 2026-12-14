import { useEffect, useMemo, useState } from 'react';
import { useChat } from '@ai-sdk/react';
import { DefaultChatTransport, type UIMessage } from 'ai';
import { BookHeart, RotateCcw } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Conversation, ConversationContent, ConversationEmptyState, ConversationScrollButton } from '@/components/ai-elements/conversation';
import { Message, MessageContent, MessageResponse } from '@/components/ai-elements/message';
import { PromptInput, PromptInputFooter, PromptInputSubmit, PromptInputTextarea } from '@/components/ai-elements/prompt-input';
import { useAccountSettings } from './account-settings';
import { useCES } from './provider';

export function ProgramAssistant() {
  const { user } = useCES();
  const [history, setHistory] = useState<UIMessage[] | null>(null);
  const [version, setVersion] = useState(0);
  useEffect(() => {
    if (!user) return; let alive = true;
    void supabase.from('program_assistant_messages').select('message').order('created_at').then(({ data, error }) => {
      if (!alive) return; if (error) toast.error(error.message);
      setHistory((data ?? []).map(r => r.message as unknown as UIMessage));
    });
    return () => { alive = false; };
  }, [user, version]);
  if (!user || !history) return <section className="assistant-page"><p className="coach-muted">…</p></section>;
  return <AssistantChat key={version} initial={history} onReset={() => { setHistory(null); setVersion(v => v + 1); }} />;
}

function AssistantChat({ initial, onReset }: { initial: UIMessage[]; onReset: () => void }) {
  const { t, settings } = useAccountSettings();
  const [input, setInput] = useState('');
  const transport = useMemo(() => new DefaultChatTransport({
    api: '/api/program-assistant',
    headers: async (): Promise<Record<string, string>> => { const { data } = await supabase.auth.getSession(); return data.session ? { Authorization: `Bearer ${data.session.access_token}` } : {}; },
    body: { language: settings.language },
  }), [settings.language]);
  const { messages, sendMessage, status, stop } = useChat({ id: 'program-assistant', messages: initial, transport, onError: e => toast.error(e.message || t('El asistente no pudo responder.')) });
  const busy = status === 'submitted' || status === 'streaming';
  const suggestions = [t('¿De qué trata la semana 1?'), t('¿Cómo puedo dormir mejor según el programa?'), t('Dame ideas para beber más agua')];
  async function reset() { const { error } = await supabase.from('program_assistant_messages').delete().not('id', 'is', null); if (error) toast.error(error.message); else onReset(); }
  return <section className="assistant-page">
    <header className="assistant-head"><span className="assistant-identity"><BookHeart size={22}/></span><div><h1>{t('Pregunta al programa')}</h1><p>{t('Respuestas basadas en las revistas, lecturas y consejos publicados de Break Free.')}</p></div>{messages.length > 0 && <Button variant="outline" size="sm" onClick={reset} disabled={busy}><RotateCcw size={15}/>{t('Nueva conversación')}</Button>}</header>
    <Conversation className="assistant-conversation">
      <ConversationContent>
        {messages.length === 0 ? <ConversationEmptyState title={t('¿Qué quieres saber del programa?')} description={t('Pregunta sobre cualquier semana, hábito o lectura.')} icon={<BookHeart size={28}/>}>
          <div className="assistant-suggestions">{suggestions.map(s => <Button key={s} variant="outline" size="sm" onClick={() => void sendMessage({ text: s })}>{s}</Button>)}</div>
        </ConversationEmptyState> : messages.map(m => <Message key={m.id} from={m.role}><MessageContent>{m.parts.map((p, i) => p.type === 'text' ? (m.role === 'assistant' ? <MessageResponse key={i}>{p.text}</MessageResponse> : <span key={i} translate="no">{p.text}</span>) : null)}</MessageContent></Message>)}
        {status === 'submitted' && <Message from="assistant"><MessageContent><span className="assistant-typing" aria-label={t('Escribiendo')}><i/><i/><i/></span></MessageContent></Message>}
      </ConversationContent>
      <ConversationScrollButton />
    </Conversation>
    <p className="assistant-disclaimer">{t('Información educativa; no sustituye la consulta con un profesional de salud.')}</p>
    <PromptInput className="assistant-input" onSubmit={msg => { const text = msg.text.trim(); if (!text || busy) return; void sendMessage({ text }); setInput(''); }}>
      <PromptInputTextarea autoFocus value={input} maxLength={2000} placeholder={t('Escribe tu pregunta…')} onChange={e => setInput(e.target.value)} />
      <PromptInputFooter><span/><PromptInputSubmit status={status} onStop={stop} disabled={!busy && !input.trim()} /></PromptInputFooter>
    </PromptInput>
  </section>;
}
