import { NodeViewWrapper } from '@tiptap/react';
import katex from 'katex';
import 'katex/dist/katex.min.css';
import { useMemo } from 'react';

export function MathNodeView({ node, selected }) {
  const latex = node.attrs.latex || '';
  const displayMode = node.attrs.display === 'true' || node.attrs.display === true;

  const html = useMemo(() => {
    try {
      return katex.renderToString(latex || '\\text{?}', {
        displayMode,
        throwOnError: false,
      });
    } catch {
      return latex;
    }
  }, [latex, displayMode]);

  return (
    <NodeViewWrapper
      as={displayMode ? 'div' : 'span'}
      className={`inline-flex items-center px-1.5 py-0.5 mx-0.5 rounded-lg bg-lavender-soft/60 text-ink align-middle ${
        selected ? 'ring-2 ring-ink' : ''
      } ${displayMode ? 'my-2 justify-center w-full py-2' : ''}`}
      data-latex={latex}
      data-display={displayMode ? 'true' : 'false'}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
