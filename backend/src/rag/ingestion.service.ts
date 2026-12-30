import { Injectable, Logger } from '@nestjs/common';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import * as cheerio from 'cheerio';
import { APP_CONFIG } from '../common/config';
import { DatabaseService } from '../database/database.service';
import { EmbeddingService } from './embedding.service';

export interface ParsedChunk {
  heading: string | null;
  content: string;
  tokenEstimate: number;
  metadata: {
    pagePath: string;
    sectionIndex: number;
    chunkIndex: number;
    category: string;
    documentType: string;
    localUrl: string;
  };
}

export interface IngestionStats {
  pagesProcessed: number;
  pagesSkippedDuplicate: number;
  chunksGenerated: number;
  embeddingsCreated: number;
  failedPages: number;
  storageMode: 'supabase' | 'local-json';
  embeddingStatus: 'generated' | 'skipped-no-gemini-key';
  durationMs: number;
  errors: string[];
}

/** Rough token estimator (~4 chars per token for English prose) */
function estimateTokens(text: string): number {
  return Math.max(1, Math.ceil(text.length / 4));
}

function classifyPageCategory(relPath: string): string {
  const lower = relPath.toLowerCase();
  if (lower === 'index.html' || lower === 'pages/index.html') return 'homepage';
  if (lower.includes('/case-studies')) return 'case-study';
  if (lower.includes('/blogs')) return 'blog';
  if (lower.includes('/whitepapers')) return 'whitepaper';
  if (lower.includes('/glossary')) return 'glossary';
  if (lower.includes('/careers')) return 'careers';
  if (lower.includes('/events')) return 'event';
  if (lower.includes('about')) return 'about';
  if (lower.includes('contact')) return 'contact';
  return 'page';
}

@Injectable()
export class IngestionService {
  private readonly logger = new Logger(IngestionService.name);

  constructor(
    private readonly db: DatabaseService,
    private readonly embeddings: EmbeddingService,
  ) {}

  private collectHtmlFiles(websiteDir: string): string[] {
    const files: string[] = [];
    const rootIndex = path.join(websiteDir, 'index.html');
    if (fs.existsSync(rootIndex)) files.push(rootIndex);

    const pagesDir = path.join(websiteDir, 'pages');
    if (fs.existsSync(pagesDir)) {
      const walk = (dir: string) => {
        for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
          const full = path.join(dir, entry.name);
          if (entry.isDirectory()) {
            walk(full);
          } else if (entry.isFile() && entry.name.endsWith('.html')) {
            // Skip duplicate pagination pages and pages/index.html
            const rel = path.relative(websiteDir, full).replace(/\\/g, '/');
            if (rel === 'pages/index.html') continue;
            if (/\/page\/\d+\.html$/i.test(rel)) continue;
            files.push(full);
          }
        }
      };
      walk(pagesDir);
    }

    return files.sort();
  }

  private extractPageContent(html: string, relPath: string): {
    title: string;
    sourceUrl: string;
    localUrl: string;
    sections: Array<{ heading: string | null; text: string }>;
  } {
    const $ = cheerio.load(html);

    // Strip non-content boilerplate, scripts, styles, nav, repeated footers, media controls, and demo widget elements
    // NOTE: Do NOT remove <button> because Next.js accordions (Security/SOC2/ISO27001/FAQs) wrap <h3>+<p> inside <button>
    $(
      'script, style, noscript, svg, iframe, template, nav, header, footer, aside, form, input, select, textarea, video, audio, source, canvas, [aria-hidden="true"], .sr-only, #heizen-ai-root, .hz-demo-badge',
    ).remove();

    const rawTitle = ($('title').first().text() || $('h1').first().text() || relPath)
      .replace(/\s+/g, ' ')
      .trim();
    const title = rawTitle.replace(/\s*\|\s*Heizen\s*$/i, '').trim() || rawTitle;

    // Build canonical source URL & local preview route
    let route = '/' + relPath.replace(/^pages\//, '').replace(/\.html$/i, '');
    if (route === '/index') route = '/';
    const sourceUrl = `https://www.heizen.work${route}`;
    const localUrl = route;

    // Prefer <main> if present to avoid surrounding boilerplate
    const rootEl = $('main').length > 0 ? $('main').first() : $('body');

    const sections: Array<{ heading: string | null; text: string }> = [];
    let currentHeading: string | null = title;
    let currentParagraphs: string[] = [];
    const seenSentences = new Set<string>();

    const flush = () => {
      const joined = currentParagraphs.join('\n\n').trim();
      if (joined.length >= 40) {
        sections.push({ heading: currentHeading, text: joined });
      }
      currentParagraphs = [];
    };

    // Extract meaningful text from semantic tags, press attributions, compliance badges, FAQ items, and leaf divs/spans
    rootEl.find('h1, h2, h3, h4, p, li, blockquote, figcaption, summary, dt, dd, div, span, a, img').each((_, el) => {
      const tag = (el.tagName || '').toLowerCase();

      // Capture meaningful compliance/press alt labels (e.g., "SOC 2 Type II Compliant")
      if (tag === 'img') {
        const alt = ($(el).attr('alt') || '').replace(/\s+/g, ' ').trim();
        if (
          alt.length >= 10 &&
          alt.length <= 120 &&
          !/(^(logo|icon|image|banner|background|avatar|hero|arrow|close|menu|heizen logo))/i.test(alt)
        ) {
          const normAlt = alt.toLowerCase();
          if (!seenSentences.has(normAlt)) {
            seenSentences.add(normAlt);
            currentParagraphs.push(alt);
          }
        }
        return;
      }

      // For generic containers (div, span, a), extract ONLY leaf nodes (no nested block/content elements)
      // so we capture press cards, attributions ("As reported in Forbes • June 2026"), dates, and badges without duplicating parent containers
      if (tag === 'div' || tag === 'span' || tag === 'a') {
        if ($(el).children('h1, h2, h3, h4, p, li, blockquote, div, section, article, ul, ol').length > 0) {
          return;
        }
        // Skip direct text inside an already-captured p/li/blockquote/heading
        if ($(el).closest('h1, h2, h3, h4, p, li, blockquote, figcaption, summary').length > 0) {
          return;
        }
      }

      const text = $(el).text().replace(/\s+/g, ' ').trim();
      if (!text || text.length < 3) return;

      if (/^h[1-4]$/.test(tag)) {
        flush();
        currentHeading = text;
        return;
      }

      // Skip ultra-short UI fragments, pure button words, or duplicate marquee/boilerplate lines
      if (text.length < 12) return;
      if (/^(read more|learn more|book a call|book a diagnostic|get started|contact us|view all|close|open|next|prev|previous|back to top)$/i.test(text)) {
        return;
      }
      const norm = text.toLowerCase();
      if (seenSentences.has(norm)) return;
      seenSentences.add(norm);

      currentParagraphs.push(tag === 'li' ? `- ${text}` : text);
    });
    flush();

    return { title, sourceUrl, localUrl, sections };
  }

  /** Split sections into semantic chunks (~400 tokens target, ~80 tokens overlap) */
  private chunkSections(
    sections: Array<{ heading: string | null; text: string }>,
    relPath: string,
    localUrl: string,
  ): ParsedChunk[] {
    const targetTokens = APP_CONFIG.rag.targetChunkTokens;
    const overlapTokens = APP_CONFIG.rag.chunkOverlapTokens;
    const category = classifyPageCategory(relPath);
    const chunks: ParsedChunk[] = [];
    let chunkIndex = 0;

    sections.forEach((section, sectionIndex) => {
      const paragraphs = section.text.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);
      let buffer: string[] = [];
      let bufferTokens = 0;

      const emitChunk = (content: string) => {
        const cleaned = content.trim();
        if (cleaned.length < 40) return;
        chunks.push({
          heading: section.heading,
          content: cleaned,
          tokenEstimate: estimateTokens(cleaned),
          metadata: {
            pagePath: relPath,
            sectionIndex,
            chunkIndex: chunkIndex++,
            category,
            documentType: category,
            localUrl,
          },
        });
      };

      for (const para of paragraphs) {
        const paraTokens = estimateTokens(para);

        if (bufferTokens + paraTokens > targetTokens && buffer.length > 0) {
          emitChunk(buffer.join('\n\n'));

          // Build overlap tail (~80 tokens)
          const overlap: string[] = [];
          let overlapCount = 0;
          for (let i = buffer.length - 1; i >= 0; i--) {
            const t = estimateTokens(buffer[i]);
            if (overlapCount + t > overlapTokens && overlap.length > 0) break;
            overlap.unshift(buffer[i]);
            overlapCount += t;
          }
          buffer = overlap;
          bufferTokens = overlapCount;
        }

        buffer.push(para);
        bufferTokens += paraTokens;
      }

      if (buffer.length > 0) {
        emitChunk(buffer.join('\n\n'));
      }
    });

    return chunks;
  }

  async runIngestion(forceReindex = false): Promise<IngestionStats> {
    const startTime = Date.now();
    const websiteDir = APP_CONFIG.websiteDir;
    const files = this.collectHtmlFiles(websiteDir);
    const canEmbed = this.embeddings.isConfigured();

    const stats: IngestionStats = {
      pagesProcessed: 0,
      pagesSkippedDuplicate: 0,
      chunksGenerated: 0,
      embeddingsCreated: 0,
      failedPages: 0,
      storageMode: this.db.getMode(),
      embeddingStatus: canEmbed ? 'generated' : 'skipped-no-gemini-key',
      durationMs: 0,
      errors: [],
    };

    const seenContentHashes = new Set<string>();

    for (const filePath of files) {
      const relPath = path.relative(websiteDir, filePath).replace(/\\/g, '/');
      try {
        const html = fs.readFileSync(filePath, 'utf8');
        const parsed = this.extractPageContent(html, relPath);
        if (parsed.sections.length === 0) {
          stats.pagesSkippedDuplicate++;
          continue;
        }

        const rawTextForHash = parsed.sections.map((s) => `${s.heading || ''}\n${s.text}`).join('\n\n');
        const contentHash = crypto.createHash('sha256').update(rawTextForHash).digest('hex');

        // Deduplicate identical pages inside the same run
        if (seenContentHashes.has(contentHash)) {
          stats.pagesSkippedDuplicate++;
          continue;
        }
        seenContentHashes.add(contentHash);

        // Skip unchanged documents already persisted (unless forceReindex)
        if (!forceReindex) {
          const existing = await this.db.findDocumentBySourceUrl(parsed.sourceUrl);
          if (existing && existing.content_hash === contentHash) {
            stats.pagesSkippedDuplicate++;
            continue;
          }
        }

        const chunks = this.chunkSections(parsed.sections, relPath, parsed.localUrl);
        if (chunks.length === 0) {
          stats.pagesSkippedDuplicate++;
          continue;
        }

        let vectors: Array<number[] | null> = chunks.map(() => null);
        if (canEmbed) {
          const textsToEmbed = chunks.map((c) => `${parsed.title}\n${c.heading || ''}\n${c.content}`);
          vectors = await this.embeddings.embedChunks(textsToEmbed);
          stats.embeddingsCreated += vectors.length;
        }

        await this.db.upsertDocumentWithChunks(
          {
            title: parsed.title,
            source_url: parsed.sourceUrl,
            content_hash: contentHash,
          },
          chunks.map((c, idx) => ({
            content: c.content,
            heading: c.heading,
            embedding: vectors[idx],
            metadata: {
              ...c.metadata,
              tokenEstimate: c.tokenEstimate,
            },
          })),
          canEmbed
            ? { model: this.embeddings.getModelName(), dimensions: this.embeddings.getDimensions() }
            : undefined,
        );

        stats.pagesProcessed++;
        stats.chunksGenerated += chunks.length;
      } catch (err) {
        stats.failedPages++;
        const msg = `${relPath}: ${(err as Error).message}`;
        stats.errors.push(msg);
        this.logger.warn(`Failed ingesting ${msg}`);
      }
    }

    stats.durationMs = Date.now() - startTime;
    return stats;
  }
}

