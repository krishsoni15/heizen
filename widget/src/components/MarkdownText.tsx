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
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`|\[\d+\])/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={idx}>{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith('`') && part.endsWith('`')) {
      return <code key={idx}>{part.slice(1, -1)}</code>;
    }
    const citeMatch = part.match(/^\[(\d+)\]$/);
    if (citeMatch) {
      const num = parseInt(citeMatch[1], 10);
      const cite = citations?.find((c) => c.index === num);
      if (cite) {
        return (
          <button
            key={idx}
            type="button"
            onClick={() => onSelectCitation?.(cite)}
            className="hz-cite-pill"
            title={`Preview source: ${cite.title} (${Math.round(cite.score * 100)}%)`}
          >
            {num}
          </button>
        );
      }
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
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

