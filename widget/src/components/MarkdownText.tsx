import React from 'react';
import { Citation } from '../types';

interface Props {
  content: string;
  citations?: Citation[];
  onSelectCitation?: (cite: Citation) => void;
}

/**
 * XSS-safe lightweight Markdown renderer supporting bold, inline code,
 * bullet lists, paragraphs, and interactive [1] citation preview pills.
 * Never uses dangerouslySetInnerHTML.
 */
function renderInline(
  text: string,
  citations?: Citation[],
  onSelectCitation?: (cite: Citation) => void,
): React.ReactNode[] {
  // Matches **bold**, *italic*, `code`, and single or multi-citation brackets like [1] or [1, 3, 4]
  const parts = text.split(/(\*\*[^*]+\*\*|\*[^*\n]+\*|`[^`]+`|\[\d+(?:\s*,\s*\d+)*\])/g);
  const nodes: React.ReactNode[] = [];

  parts.forEach((part, idx) => {
    if (!part) return;
    if (part.startsWith('**') && part.endsWith('**')) {
      nodes.push(<strong key={idx}>{part.slice(2, -2)}</strong>);
      return;
    }
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      nodes.push(<em key={idx}>{part.slice(1, -1)}</em>);
      return;
    }
    if (part.startsWith('`') && part.endsWith('`')) {
      nodes.push(<code key={idx}>{part.slice(1, -1)}</code>);
      return;
    }
    const citeMatch = part.match(/^\[(\d+(?:\s*,\s*\d+)*)\]$/);
    if (citeMatch) {
      const nums = citeMatch[1]
        .split(',')
        .map((n) => parseInt(n.trim(), 10))
        .filter((n) => !Number.isNaN(n));
      const matched = nums
        .map((num) => ({ num, cite: citations?.find((c) => c.index === num) }))
        .filter((x) => Boolean(x.cite));

      if (matched.length > 0) {
        matched.forEach(({ num, cite }) => {
          nodes.push(
            <button
              key={`${idx}-${num}`}
              type="button"
              onClick={() => onSelectCitation?.(cite!)}
              className="hz-cite-pill"
              title={`Preview source: ${cite!.title}`}
            >
              {num}
            </button>,
          );
        });
        return;
      }
      // If citation index wasn't in the displayed deduplicated subset, keep UI clean instead of raw [2, 3, 4]
      return;
    }
    nodes.push(<React.Fragment key={idx}>{part}</React.Fragment>);
  });

  return nodes;
}

export const MarkdownText: React.FC<Props> = ({ content, citations, onSelectCitation }) => {
  const lines = content.split('\n');
  const blocks: React.ReactNode[] = [];
  let listItems: string[] = [];

  const flushList = (keyPrefix: string) => {
    if (listItems.length > 0) {
      blocks.push(
        <ul key={`${keyPrefix}-ul`}>
          {listItems.map((item, i) => (
            <li key={i}>{renderInline(item, citations, onSelectCitation)}</li>
          ))}
        </ul>,
      );
      listItems = [];
    }
  };

  lines.forEach((rawLine, idx) => {
    const line = rawLine.trim();
    if (!line) {
      flushList(`b-${idx}`);
      return;
    }
    if (/^[-*•]\s+/.test(line)) {
      listItems.push(line.replace(/^[-*•]\s+/, ''));
    } else {
      flushList(`p-${idx}`);
      blocks.push(<p key={`p-${idx}`}>{renderInline(line, citations, onSelectCitation)}</p>);
    }
  });
  flushList('end');

  return <div className="hz-md">{blocks}</div>;
};

