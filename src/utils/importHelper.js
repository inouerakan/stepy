export const EXAMPLE_JSON_TEMPLATE = `{
  "title": "Hukum Newton & Gerak",
  "description": "Ringkasan konsep dasar mekanika dan contoh soal",
  "difficultyTag": "Fisika",
  "color": "sky",
  "cards": [
    {
      "front": "Tuliskan bunyi dan rumus <b>Hukum II Newton</b>!",
      "back": "Percepatan berbanding lurus dengan gaya total dan berbanding terbalik dengan massa: $$F = m \\\\cdot a$$",
      "hint": "Ingat hubungan gaya (F), massa (m), dan percepatan (a)"
    },
    {
      "front": "Nilai percepatan gravitasi bumi standar adalah {{9,8 m/s²}}.",
      "back": "Sering dibulatkan menjadi $10\\\\text{ m/s}^2$ untuk hitungan cepat.",
      "hint": "Konstanta gravitasi di permukaan bumi"
    }
  ]
}`;

export const EXAMPLE_CSV_TEMPLATE = `front,back,hint
"Berapakah nilai $\\sin 30^\\circ$?","$\\frac{1}{2}$ (setengah)","Sisi depan sudut 30 derajat bernilai 1 dan sisi miring 2"
"Nilai $\\cos 45^\\circ$ adalah {{1/2 √2}}.","$\\frac{1}{2}\\sqrt{2}$ (sama dengan $\\sin 45^\\circ$)","Segitiga siku-siku sama kaki"
"Apa fungsi Hook <code>useState</code> di React?","Menyimpan dan memperbarui state lokal di dalam function component.","Mengembalikan array [nilai, setter]"`;

export function buildAiPrompt(format = 'json', language = 'id') {
  const template = format === 'csv' ? EXAMPLE_CSV_TEMPLATE : EXAMPLE_JSON_TEMPLATE;

  if (language === 'en') {
    if (format === 'csv') {
      return `Generate a set of flashcards about [WRITE YOUR TOPIC HERE] in valid CSV format matching this exact structure.
Rules:
- Keep the exact header row: front,back,hint
- Wrap any cell containing commas or quotes in double quotes ("...")
- For math equations, wrap inline math in $...$ and block math in $$...$$
- For fill-in-the-blank (cloze), wrap the hidden word in {{...}}
- Output ONLY the CSV code block without extra explanation.

Example CSV:
\`\`\`csv
${template}
\`\`\``;
    }
    return `Generate a set of flashcards about [WRITE YOUR TOPIC HERE] in valid JSON format matching this exact structure.
Rules:
- Allowed "color" values: "butter", "lavender", "blossom", "sky", "sage", "lime", "peach", "mint"
- Each item in "cards" must have "front", "back", and optional "hint"
- You may use basic HTML (<b>, <i>, <u>, <ul>, <li>, <code>, <mark>)
- Wrap inline math in $...$ and block math in $$...$$
- Wrap fill-in-the-blank (cloze) answers in {{...}}
- Output ONLY valid JSON without trailing commas or extra commentary.

Example JSON:
\`\`\`json
${template}
\`\`\``;
  }

  if (format === 'csv') {
    return `Buatkan set flashcard tentang [TULIS TOPIK DI SINI] dalam format CSV yang valid persis seperti contoh berikut.
Aturan:
- Gunakan baris header persis: front,back,hint
- Bungkus sel yang mengandung koma atau tanda kutip dengan tanda kutip ganda ("...")
- Untuk rumus matematika, gunakan $...$ (sebaris) atau $$...$$ (blok)
- Untuk isian rumpang (cloze), bungkus kata kunci dengan {{...}}
- Keluarkan HANYA blok CSV tanpa penjelasan tambahan.

Contoh CSV:
\`\`\`csv
${template}
\`\`\``;
  }

  return `Buatkan set flashcard tentang [TULIS TOPIK DI SINI] dalam format JSON yang valid persis seperti contoh berikut.
Aturan:
- Pilihan nilai "color": "butter", "lavender", "blossom", "sky", "sage", "lime", "peach", "mint"
- Setiap item di "cards" wajib memiliki "front", "back", dan opsional "hint"
- Boleh memakai HTML sederhana (<b>, <i>, <u>, <ul>, <li>, <code>, <mark>)
- Untuk rumus matematika, gunakan $...$ (sebaris) atau $$...$$ (blok)
- Untuk isian rumpang (cloze), bungkus jawaban yang disembunyikan dengan {{...}}
- Keluarkan HANYA JSON yang valid tanpa teks tambahan.

Contoh JSON:
\`\`\`json
${template}
\`\`\``;
}

function escapeHtmlAttr(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeHtmlText(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

/**
 * Converts AI-friendly $...$ and $$...$$ math syntax into Stepy <span data-latex="...">
 * nodes and wraps plain text cleanly into <p> tags while preserving HTML formatting.
 */
export function normalizeAiRichText(raw) {
  if (raw == null) return '';
  let text = String(raw).trim();
  if (!text) return '';

  // Protect existing <code> and <pre> blocks from math replacement
  const codePlaceholders = [];
  text = text.replace(/<(pre|code)\b[^>]*>[\s\S]*?<\/\1>/gi, (match) => {
    const idx = codePlaceholders.length;
    codePlaceholders.push(match);
    return `__STEPY_CODE_${idx}__`;
  });

  // Replace block $$...$$ first
  text = text.replace(/\$\$([\s\S]+?)\$\$/g, (_, expr) => {
    const clean = expr.trim();
    return `<span data-latex="${escapeHtmlAttr(clean)}" data-display="true">${escapeHtmlText(clean)}</span>`;
  });

  // Replace inline $...$ (avoid matching prices like $50 or empty $)
  text = text.replace(/\$([^\n$]+?)\$/g, (full, expr) => {
    const clean = expr.trim();
    if (!clean || /^\d+([.,]\d+)?$/.test(clean)) return full;
    return `<span data-latex="${escapeHtmlAttr(clean)}" data-display="false">${escapeHtmlText(clean)}</span>`;
  });

  // Restore protected code blocks
  text = text.replace(/__STEPY_CODE_(\d+)__/g, (_, idx) => codePlaceholders[Number(idx)] || '');

  const hasBlockTag = /<(p|ul|ol|pre|div|h[1-6]|blockquote)\b/i.test(text);
  if (!hasBlockTag) {
    const lines = text.split(/\r?\n/).filter((line) => line.trim().length > 0);
    if (lines.length <= 1) {
      return `<p>${text}</p>`;
    }
    return lines.map((line) => `<p>${line}</p>`).join('');
  }

  return text;
}

function stripMarkdownFence(raw) {
  const trimmed = raw.trim();
  const fenceMatch = trimmed.match(/^```(?:json|csv)?\s*\r?\n([\s\S]*?)\r?\n```$/i);
  return fenceMatch ? fenceMatch[1].trim() : trimmed;
}

function parseCsvRows(csvText) {
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < csvText.length; i += 1) {
    const ch = csvText[i];
    const next = csvText[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        field += '"';
        i += 1;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(field);
      field = '';
    } else if (ch === '\r' && next === '\n') {
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
      i += 1;
    } else if (ch === '\n' || ch === '\r') {
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else {
      field += ch;
    }
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }

  return rows.filter((r) => r.some((cell) => cell.trim() !== ''));
}

function mapCardObject(item) {
  if (!item || typeof item !== 'object') return null;
  const rawFront = item.frontHtml ?? item.front ?? item.question ?? item.term ?? '';
  const rawBack = item.backHtml ?? item.back ?? item.answer ?? item.definition ?? '';
  const rawHint = item.hintHtml ?? item.hint ?? item.note ?? '';

  const frontHtml = normalizeAiRichText(rawFront);
  const backHtml = normalizeAiRichText(rawBack);
  const hintHtml = normalizeAiRichText(rawHint);

  if (!frontHtml && !backHtml) return null;
  return {
    frontHtml: frontHtml || '<p>...</p>',
    backHtml: backHtml || '<p>...</p>',
    hintHtml,
  };
}

export function parseImportInput(rawInput, preferredFormat = 'auto') {
  const cleaned = stripMarkdownFence(rawInput || '');
  if (!cleaned) {
    return { ok: false, error: 'empty', cards: [], meta: {} };
  }

  const looksLikeJson =
    preferredFormat === 'json' ||
    (preferredFormat === 'auto' && (cleaned.startsWith('{') || cleaned.startsWith('[')));

  if (looksLikeJson) {
    try {
      const parsed = JSON.parse(cleaned);
      if (Array.isArray(parsed)) {
        const cards = parsed.map(mapCardObject).filter(Boolean);
        if (cards.length === 0) {
          return { ok: false, error: 'no_cards', cards: [], meta: {} };
        }
        return { ok: true, format: 'json', cards, meta: {} };
      }

      if (parsed && typeof parsed === 'object' && Array.isArray(parsed.cards)) {
        const cards = parsed.cards.map(mapCardObject).filter(Boolean);
        if (cards.length === 0) {
          return { ok: false, error: 'no_cards', cards: [], meta: {} };
        }
        return {
          ok: true,
          format: 'json',
          cards,
          meta: {
            title: typeof parsed.title === 'string' ? parsed.title.trim() : '',
            description: typeof parsed.description === 'string' ? parsed.description.trim() : '',
            difficultyTag:
              typeof parsed.difficultyTag === 'string' ? parsed.difficultyTag.trim() : '',
            color: typeof parsed.color === 'string' ? parsed.color.trim() : '',
          },
        };
      }

      return { ok: false, error: 'invalid_json_shape', cards: [], meta: {} };
    } catch {
      return { ok: false, error: 'invalid_json', cards: [], meta: {} };
    }
  }

  // Parse CSV
  try {
    const rows = parseCsvRows(cleaned);
    if (rows.length === 0) {
      return { ok: false, error: 'no_cards', cards: [], meta: {} };
    }

    const header = rows[0].map((c) => c.trim().toLowerCase());
    const hasHeader =
      header.includes('front') ||
      header.includes('question') ||
      header.includes('back') ||
      header.includes('answer');

    const frontIdx = hasHeader
      ? Math.max(0, header.findIndex((h) => h === 'front' || h === 'question' || h === 'term'))
      : 0;
    const backIdx = hasHeader
      ? Math.max(1, header.findIndex((h) => h === 'back' || h === 'answer' || h === 'definition'))
      : 1;
    const hintIdx = hasHeader
      ? header.findIndex((h) => h === 'hint' || h === 'note')
      : 2;

    const dataRows = hasHeader ? rows.slice(1) : rows;
    const cards = dataRows
      .map((cols) =>
        mapCardObject({
          front: cols[frontIdx] ?? '',
          back: cols[backIdx] ?? '',
          hint: hintIdx >= 0 ? (cols[hintIdx] ?? '') : '',
        })
      )
      .filter(Boolean);

    if (cards.length === 0) {
      return { ok: false, error: 'no_cards', cards: [], meta: {} };
    }
    return { ok: true, format: 'csv', cards, meta: {} };
  } catch {
    return { ok: false, error: 'invalid_csv', cards: [], meta: {} };
  }
}
