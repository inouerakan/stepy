import katex from 'katex';
import 'katex/dist/katex.min.css';
import { useEffect, useMemo, useRef, useState } from 'react';

/**
 * Safely renders rich HTML produced by TipTap, including:
 * - <span data-latex="..."> KaTeX equations
 * - {{cloze}} interactive reveal chips
 * - Clickable <img> tags that trigger onImageClick(src)
 */
export function CardContentRenderer({
  html = '',
  revealAllCloze = false,
  onImageClick,
  className = '',
  darkSurface = false,
}) {
  const containerRef = useRef(null);
  const [revealedState, setRevealedState] = useState({ forHtml: html, keys: {} });

  const activeKeys = useMemo(
    () => (revealedState.forHtml === html ? revealedState.keys : {}),
    [revealedState, html]
  );

  // Transform raw HTML to inject rendered KaTeX and cloze chip placeholders
  const processedHtml = useMemo(() => {
    if (!html) return '';
    if (typeof window === 'undefined') return html;

    const parser = new DOMParser();
    const doc = parser.parseFromString(html, 'text/html');

    // Render KaTeX inside <span data-latex="...">
    const mathSpans = doc.querySelectorAll('span[data-latex]');
    mathSpans.forEach((span) => {
      const latex = span.getAttribute('data-latex') || span.textContent || '';
      const displayMode = span.getAttribute('data-display') === 'true';
      try {
        span.innerHTML = katex.renderToString(latex, {
          displayMode,
          throwOnError: false,
        });
        span.className = displayMode
          ? 'block my-2 text-center overflow-x-auto'
          : 'inline-block align-middle mx-0.5';
      } catch {
        span.textContent = latex;
      }
    });

    // Replace {{cloze}} in text nodes (skipping code/pre/math)
    let clozeIndex = 0;
    const walkTextNodes = (node) => {
      if (node.nodeType === Node.TEXT_NODE) {
        const val = node.nodeValue || '';
        if (val.includes('{{') && val.includes('}}')) {
          const frag = doc.createDocumentFragment();
          const regex = /\{\{([^}]+)\}\}/g;
          let lastIdx = 0;
          let match;
          while ((match = regex.exec(val)) !== null) {
            if (match.index > lastIdx) {
              frag.appendChild(doc.createTextNode(val.slice(lastIdx, match.index)));
            }
            const chip = doc.createElement('button');
            chip.type = 'button';
            chip.setAttribute('data-cloze-id', String(clozeIndex));
            chip.setAttribute('data-cloze-answer', match[1]);
            chip.className = 'cloze-chip mx-0.5';
            chip.textContent = '[ ... ]';
            clozeIndex += 1;
            frag.appendChild(chip);
            lastIdx = regex.lastIndex;
          }
          if (lastIdx < val.length) {
            frag.appendChild(doc.createTextNode(val.slice(lastIdx)));
          }
          node.parentNode?.replaceChild(frag, node);
        }
        return;
      }
      if (node.nodeType === Node.ELEMENT_NODE) {
        const tag = node.tagName;
        if (tag === 'PRE' || tag === 'CODE' || node.hasAttribute('data-latex')) return;
        Array.from(node.childNodes).forEach(walkTextNodes);
      }
    };
    walkTextNodes(doc.body);

    return doc.body.innerHTML;
  }, [html]);

  // Sync cloze chip labels cleanly
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const chips = el.querySelectorAll('button[data-cloze-id]');
    chips.forEach((chip) => {
      const id = chip.getAttribute('data-cloze-id');
      const answer = chip.getAttribute('data-cloze-answer') || '';
      const isOpen = revealAllCloze || Boolean(activeKeys[id]);
      chip.textContent = isOpen ? answer : '[ ... ]';
      if (isOpen) {
        chip.classList.add('revealed');
      } else {
        chip.classList.remove('revealed');
      }
    });
  }, [processedHtml, revealAllCloze, activeKeys]);

  const handleClick = (e) => {
    const target = e.target;
    if (!(target instanceof HTMLElement)) return;

    const clozeBtn = target.closest('button[data-cloze-id]');
    if (clozeBtn) {
      e.stopPropagation();
      const id = clozeBtn.getAttribute('data-cloze-id');
      if (id) {
        setRevealedState((prev) => {
          const baseKeys = prev.forHtml === html ? prev.keys : {};
          return {
            forHtml: html,
            keys: { ...baseKeys, [id]: !baseKeys[id] },
          };
        });
      }
      return;
    }

    if (target.tagName === 'IMG' && onImageClick) {
      e.stopPropagation();
      const src = target.getAttribute('src');
      if (src) onImageClick(src);
    }
  };

  return (
    <div
      ref={containerRef}
      onClick={handleClick}
      className={`stepy-rich-content ${darkSurface ? 'dark-card-surface text-white' : 'text-ink'} ${className}`}
      dangerouslySetInnerHTML={{ __html: processedHtml }}
    />
  );
}
