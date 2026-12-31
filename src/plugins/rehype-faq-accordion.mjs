// Transforme la section « FAQ » des articles (H2 commençant par « FAQ »)
// en accordéon <details>/<summary>, sans JavaScript côté navigateur.
// Deux écritures sont reconnues : des questions en H3, ou des paragraphes « Question ? Réponse. ».
const isEl = (n, tag) => n && n.type === 'element' && (!tag || n.tagName === tag);
const text = (n) => (n.type === 'text' ? n.value : (n.children || []).map(text).join(''));
const FAQ_TITLE = /^\s*(FAQ\b|Foire aux questions|Questions fréquentes)/i;

const splitQuestion = (node) => {
  const first = isEl(node, 'p') && node.children && node.children[0];
  if (!first || first.type !== 'text') return null;
  const match = first.value.match(/^([^?\n]{3,}?\?)\s+([\s\S]+)$/);
  if (!match) return null;
  return { question: match[1].trim(), rest: [{ type: 'text', value: match[2] }, ...node.children.slice(1)] };
};

const makeItem = (questionNode) => {
  const answer = { type: 'element', tagName: 'div', properties: { className: ['faq-item__answer'] }, children: [] };
  const item = {
    type: 'element', tagName: 'details', properties: { className: ['faq-item'] },
    children: [{ type: 'element', tagName: 'summary', properties: {}, children: [questionNode] }, answer],
  };
  return { item, answer };
};

export default function rehypeFaqAccordion() {
  return (tree) => {
    const kids = tree.children;
    const start = kids.findIndex((n) => isEl(n, 'h2') && FAQ_TITLE.test(text(n)));
    if (start === -1) return;
    let end = kids.findIndex((n, i) => i > start && isEl(n, 'h2'));
    if (end === -1) end = kids.length;

    const section = kids.slice(start + 1, end);
    const hasH3 = section.some((n) => isEl(n, 'h3'));
    const items = [];
    let current = null;
    for (const node of section) {
      const split = !hasH3 ? splitQuestion(node) : null;
      if (isEl(node, 'h3')) {
        const made = makeItem({ ...node, properties: { ...node.properties, className: ['faq-item__question'] } });
        current = made.answer;
        items.push(made.item);
      } else if (split) {
        const heading = { type: 'element', tagName: 'h3', properties: { className: ['faq-item__question'] }, children: [{ type: 'text', value: split.question }] };
        const made = makeItem(heading);
        made.answer.children.push({ type: 'element', tagName: 'p', properties: {}, children: split.rest });
        current = made.answer;
        items.push(made.item);
      } else if (current) {
        current.children.push(node);
      } else if (!(node.type === 'text' && !node.value.trim())) {
        items.push(node);
      }
    }
    const list = { type: 'element', tagName: 'div', properties: { className: ['faq-accordion'] }, children: items };
    kids.splice(start + 1, end - start - 1, list);
  };
}
