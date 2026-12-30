import React from 'react';
import { Citation } from '../types';

interface Props {
  content: string;
  citations?: Citation[];
  onSelectCitation?: (cite: Citation) => void;
}

function isSafeHref(url: string): boolean {
  return /^(https?:\/\/|\/)/i.test(url.trim());
}

/**
 * XSS-safe ChatGPT-quality Markdown renderer supporting:
 * headings, tables (scrollable), ordered/unordered lists, bold, italic,
 * inline code, fenced code blocks, blockquotes, safe links, and clickable [1] citations.
 * Never uses dangerouslySetInnerHTML.
 */
function renderInline(
  text: string,
  citations?: Citation[],
  onSelectCitation?: (cite: Citation) => void,
): React.ReactNode[] {
  const tokenRegex =
    /(\*\*[^*]+\*\*|\*[^*\n]+\*|`[^`]+`|\[[^\]]+\]\([^)]+\)|\[\d+(?:\s*,\s*\d+)*\])/g;
  const parts = text.split(tokenRegex);
  const nodes: React.ReactNode[] = [];

  parts.forEach((part, idx) => {
    if (!part) return;

    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      nodes.push(<strong key={idx}>{part.slice(2, -2)}</strong>);
      return;
    }
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      nodes.push(<em key={idx}>{part.slice(1, -1)}</em>);
      return;
    }
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      nodes.push(<code key={idx}>{part.slice(1, -1)}</code>);
      return;
    }

    const linkMatch = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (linkMatch) {
      const [, label, href] = linkMatch;
      if (isSafeHref(href)) {
        nodes.push(
          <a key={idx} href={href} className="hz-md-link" target={href.startsWith('http') ? '_blank' : undefined} rel="noreferrer">
            {label}
          </a>,
        );
        return;
      }
      nodes.push(<React.Fragment key={idx}>{label}</React.Fragment>);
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
      return;
    }

    nodes.push(<React.Fragment key={idx}>{part}</React.Fragment>);
  });

  return nodes;
}

function parseTableRow(line: string): string[] {
  return line
    .trim()
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split('|')
    .map((cell) => cell.trim());
}

function isTableSeparator(line: string): boolean {
  return /^\|?[\s:-]+\|[\s|:-]+\|?$/.test(line.trim());
}

export const MarkdownText: React.FC<Props> = ({ content, citations, onSelectCitation }) => {
  const lines = content.split('\n');
  const blocks: React.ReactNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const rawLine = lines[i];
    const line = rawLine.trim();

    if (!line) {
      i++;
      continue;
    }

    // Fenced code block ```...```
    if (line.startsWith('```')) {
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i++;
      }
      i++; // skip closing fence
      blocks.push(
        <pre key={`code-${i}`} className="hz-md-pre">
          <code>{codeLines.join('\n')}</code>
        </pre>,
      );
      continue;
    }

    // Markdown table
    if (line.includes('|') && i + 1 < lines.length && isTableSeparator(lines[i + 1])) {
      const headerCells = parseTableRow(line);
      const bodyRows: string[][] = [];
      i += 2;
      while (i < lines.length && lines[i].trim().includes('|') && lines[i].trim() !== '') {
        bodyRows.push(parseTableRow(lines[i]));
        i++;
      }
      blocks.push(
        <div key={`tbl-${i}`} className="hz-md-table-wrap">
          <table className="hz-md-table">
            <thead>
              <tr>
                {headerCells.map((cell, ci) => (
                  <th key={ci}>{renderInline(cell, citations, onSelectCitation)}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {bodyRows.map((row, ri) => (
                <tr key={ri}>
                  {headerCells.map((_, ci) => (
                    <td key={ci}>{renderInline(row[ci] || '', citations, onSelectCitation)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>,
      );
      continue;
    }

    // Heading (#, ##, ###, ####)
    const headingMatch = line.match(/^(#{1,4})\s+(.+)$/);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const text = headingMatch[2];
      const cls = `hz-md-h hz-md-h${level}`;
      blocks.push(
        <div key={`h-${i}`} className={cls} role="heading" aria-level={level}>
          {renderInline(text, citations, onSelectCitation)}
        </div>,
      );
      i++;
      continue;
    }

    // Blockquote (>)
    if (line.startsWith('>')) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('>')) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ''));
        i++;
      }
      blocks.push(
        <blockquote key={`bq-${i}`} className="hz-md-blockquote">
          {renderInline(quoteLines.join(' '), citations, onSelectCitation)}
        </blockquote>,
      );
      continue;
    }

    // Unordered list (-, *, •)
    if (/^[-*•]\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^[-*•]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^[-*•]\s+/, ''));
        i++;
      }
      blocks.push(
        <ul key={`ul-${i}`} className="hz-md-ul">
          {items.map((item, idx) => (
            <li key={idx}>{renderInline(item, citations, onSelectCitation)}</li>
          ))}
        </ul>,
      );
      continue;
    }

    // Ordered list (1. 2. 3.)
    if (/^\d+\.\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, ''));
        i++;
      }
      blocks.push(
        <ol key={`ol-${i}`} className="hz-md-ol">
          {items.map((item, idx) => (
            <li key={idx}>{renderInline(item, citations, onSelectCitation)}</li>
          ))}
        </ol>,
      );
      continue;
    }

    // Horizontal rule
    if (/^[-*_]{3,}$/.test(line)) {
      blocks.push(<hr key={`hr-${i}`} className="hz-md-hr" />);
      i++;
      continue;
    }

    // Paragraph (gather consecutive non-special lines)
    const paraLines: string[] = [line];
    i++;
    while (
      i < lines.length &&
      lines[i].trim() !== '' &&
      !/^(#{1,4}\s|```|>|[-*•]\s|\d+\.\s|[-*_]{3,}$)/.test(lines[i].trim()) &&
      !(lines[i].trim().includes('|') && i + 1 < lines.length && isTableSeparator(lines[i + 1]))
    ) {
      paraLines.push(lines[i].trim());
      i++;
    }
    blocks.push(
      <p key={`p-${i}`} className="hz-md-p">
        {renderInline(paraLines.join(' '), citations, onSelectCitation)}
      </p>,
    );
  }

  return <div className="hz-md">{blocks}</div>;
};
