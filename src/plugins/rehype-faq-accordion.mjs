// Transforme la section « FAQ » des articles (H2 commençant par « FAQ »)
// en accordéon <details>/<summary>, sans JavaScript côté navigateur.
const isEl = (n, tag) => n && n.type === 'element' && (!tag || n.tagName === tag);
const text = (n) => (n.type === 'text' ? n.value : (n.children || []).map(text).join(''));

export default function rehypeFaqAccordion() {
  return (tree) => {
    const kids = tree.children;
    const start = kids.findIndex((n) => isEl(n, 'h2') && /^\s*FAQ\b/i.test(text(n)));
    if (start === -1) return;
    let end = kids.findIndex((n, i) => i > start && isEl(n, 'h2'));
    if (end === -1) end = kids.length;

    const items = [];
    let current = null;
    for (const node of kids.slice(start + 1, end)) {
      if (isEl(node, 'h3')) {
        current = { type: 'element', tagName: 'div', properties: { className: ['faq-item__answer'] }, children: [] };
        items.push({
          type: 'element', tagName: 'details', properties: { className: ['faq-item'] },
          children: [
            { type: 'element', tagName: 'summary', properties: {}, children: [{ ...node, properties: { ...node.properties, className: ['faq-item__question'] } }] },
            current,
          ],
        });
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
