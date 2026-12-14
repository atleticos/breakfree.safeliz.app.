import { useEffect } from 'react';
import { useAccountSettings } from './account-settings';
import { translateExact, type AppLanguage } from './translations';

// Screen text that was written directly in Spanish is translated here, at the document level,
// by whole-text exact match only, so member-written posts, messages and names are never altered.
type Shown = { src: string; out: string };
const texts = new WeakMap<Text, Shown>();
const attrs = new WeakMap<Element, Record<string, Shown>>();
const ATTRS = ['placeholder', 'aria-label', 'title', 'alt'];
const SKIP = '[translate="no"],script,style,textarea,code,pre,[contenteditable="true"]';

function textNode(node: Text, language: AppLanguage) {
  const now = node.nodeValue ?? '';
  const known = texts.get(node);
  const src = known && now === known.out ? known.src : now;
  const out = language === 'es' || node.parentElement?.closest(SKIP) ? null : translateExact(src, language);
  if (out === null) { if (known) { texts.delete(node); if (now === known.out && now !== src) node.nodeValue = src; } return; }
  texts.set(node, { src, out });
  if (now !== out) node.nodeValue = out;
}
function element(el: Element, language: AppLanguage) {
  const skip = language === 'es' || el.closest(SKIP) !== null;
  let known = attrs.get(el);
  for (const name of ATTRS) {
    const now = el.getAttribute(name);
    const prev = known?.[name];
    if (now === null) { if (prev && known) delete known[name]; continue; }
    const src = prev && now === prev.out ? prev.src : now;
    const out = skip ? null : translateExact(src, language);
    if (out === null) { if (prev && known) { delete known[name]; if (now === prev.out && now !== src) el.setAttribute(name, src); } continue; }
    if (!known) { known = {}; attrs.set(el, known); }
    known[name] = { src, out };
    if (now !== out) el.setAttribute(name, out);
  }
}
function walk(root: Node, language: AppLanguage) {
  if (root.nodeType === Node.TEXT_NODE) { textNode(root as Text, language); return; }
  if (root.nodeType !== Node.ELEMENT_NODE) return;
  element(root as Element, language);
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    if (node.nodeType === Node.TEXT_NODE) textNode(node as Text, language); else element(node as Element, language);
  }
}

export function AutoTranslate() {
  const { settings } = useAccountSettings();
  const language = settings.language;
  useEffect(() => {
    walk(document.body, language);
    if (language === 'es') return;
    const observer = new MutationObserver(records => {
      for (const record of records) {
        if (record.type === 'characterData') textNode(record.target as Text, language);
        else if (record.type === 'attributes') element(record.target as Element, language);
        else record.addedNodes.forEach(node => walk(node, language));
      }
    });
    observer.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS });
    return () => observer.disconnect();
  }, [language]);
  return null;
}
