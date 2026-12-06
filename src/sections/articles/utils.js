import { slugify } from 'src/sections/catalog/utils';

// ----------------------------------------------------------------------

// Mismo patrón que las especies: "titulo-id"; el id al final es el canónico
export function articleSlug(article) {
  return `${slugify(article.title)}-${article.id}`;
}

export function fArticleDate(value) {
  if (!value) return '';
  return new Date(value).toLocaleDateString('es-MX', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

// Convierte el texto con convenciones del dashboard en secciones renderizables
// (estructura tipo phasmaMX): párrafo, subtítulo ("## " y "### "), cita
// ("> "), imagen ("img: URL | pie de foto"), viñetas ("- "), lista numerada
// ("1. ") y tabla ("| a | b |", la primera fila es el encabezado).
// Dentro del texto: **negritas** y [enlaces](url) (ver splitInline).
const BULLET = /^[-•]\s+/;
const NUMBERED = /^\d+[.)]\s+/;
const TABLE_RULE = /^[\s|:-]+$/; // |---|---| bajo el encabezado

const cells = (line) =>
  line
    .replace(/^\||\|$/g, '')
    .split('|')
    .map((cell) => cell.trim());

export function parseArticleBody(body) {
  const sections = [];
  let paragraph = [];

  const flush = () => {
    if (paragraph.length) {
      sections.push({ type: 'paragraph', content: paragraph.join(' ') });
      paragraph = [];
    }
  };

  // la lista o tabla en curso, si la sección anterior es del mismo tipo
  const open = (type, extra) => {
    flush();
    const last = sections[sections.length - 1];
    if (last?.type === type && last.ordered === extra?.ordered && !last.closed) return last;
    const block = { type, ...extra };
    sections.push(block);
    return block;
  };

  (body ?? '').split('\n').forEach((rawLine) => {
    const line = rawLine.trim();
    const last = sections[sections.length - 1];
    if (!line) {
      flush();
      // una línea en blanco cierra la lista o tabla
      if (last) last.closed = true;
    } else if (line.startsWith('### ')) {
      flush();
      sections.push({ type: 'subheading3', content: line.slice(4).trim() });
    } else if (line.startsWith('## ')) {
      flush();
      sections.push({ type: 'subheading', content: line.slice(3).trim() });
    } else if (BULLET.test(line)) {
      open('list', { ordered: false, items: [] }).items.push(line.replace(BULLET, ''));
    } else if (NUMBERED.test(line)) {
      open('list', { ordered: true, items: [] }).items.push(line.replace(NUMBERED, ''));
    } else if (line.startsWith('|')) {
      if (!TABLE_RULE.test(line)) open('table', { rows: [] }).rows.push(cells(line));
    } else if (line.startsWith('> ')) {
      flush();
      sections.push({ type: 'quote', content: line.slice(2).trim() });
    } else if (line.startsWith('img:')) {
      flush();
      const [src, caption] = line
        .slice(4)
        .split('|')
        .map((part) => part.trim());
      if (src) sections.push({ type: 'image', src, caption: caption ?? '' });
    } else {
      paragraph.push(line);
    }
  });
  flush();

  return sections.map(({ closed, ...section }) => section);
}

// "Texto **fuerte**, *cursiva* y [enlace](/fichas)" → piezas
// { text, bold?, italic?, href? }. Solo enlaces del sitio ("/…") y https:
// nada de javascript:.
const INLINE = /\*\*([^*]+)\*\*|\*([^*\s][^*]*)\*|\[([^\]]+)\]\(([^)\s]+)\)/g;
const SAFE_HREF = /^(\/(?!\/)|https:\/\/)/;

export function splitInline(text) {
  const parts = [];
  let index = 0;
  (text ?? '').replace(INLINE, (match, bold, italic, label, href, at) => {
    if (at > index) parts.push({ text: text.slice(index, at) });
    if (bold) parts.push({ text: bold, bold: true });
    else if (italic) parts.push({ text: italic, italic: true });
    else parts.push(SAFE_HREF.test(href) ? { text: label, href } : { text: label });
    index = at + match.length;
    return match;
  });
  if (index < (text ?? '').length) parts.push({ text: text.slice(index) });
  return parts;
}
