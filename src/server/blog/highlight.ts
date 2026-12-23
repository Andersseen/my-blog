import Prism from 'prismjs';
import 'prismjs/components/prism-typescript';
import 'prismjs/components/prism-bash';
import 'prismjs/components/prism-json';

const escapeHtml = (code: string): string =>
  code.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

/** Highlighted on the server, so readers download markup and no highlighter. */
export function highlight(code: string, language: string): string {
  const grammar = Prism.languages[language];
  return grammar && language !== 'text'
    ? Prism.highlight(code, grammar, language)
    : escapeHtml(code);
}
