// Clean inline SVG illustrations encoded as Data URLs so starter decks work offline immediately
const TRIANGLE_30_60_90_SVG =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(`
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" width="320" height="180">
    <rect width="320" height="180" rx="20" fill="#FAF8F2"/>
    <polygon points="45,148 255,148 255,34" fill="#F6D96B" fill-opacity="0.45" stroke="#111111" stroke-width="3" stroke-linejoin="round"/>
    <polyline points="239,148 239,132 255,132" fill="none" stroke="#111111" stroke-width="2.5"/>
    <text x="72" y="138" font-family="sans-serif" font-size="14" font-weight="700" fill="#111111">30°</text>
    <text x="218" y="72" font-family="sans-serif" font-size="14" font-weight="700" fill="#111111">60°</text>
    <text x="140" y="168" font-family="sans-serif" font-size="14" font-weight="700" fill="#111111">√3</text>
    <text x="266" y="98" font-family="sans-serif" font-size="14" font-weight="700" fill="#111111">1</text>
    <text x="128" y="82" font-family="sans-serif" font-size="14" font-weight="700" fill="#6C5CE7">2 (miring)</text>
  </svg>
`);

const TRIANGLE_45_45_90_SVG =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(`
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 180" width="300" height="180">
    <rect width="300" height="180" rx="20" fill="#FAF8F2"/>
    <polygon points="75,145 215,145 215,35" fill="#A9CEFA" fill-opacity="0.5" stroke="#111111" stroke-width="3" stroke-linejoin="round"/>
    <polyline points="199,145 199,129 215,129" fill="none" stroke="#111111" stroke-width="2.5"/>
    <text x="98" y="136" font-family="sans-serif" font-size="14" font-weight="700" fill="#111111">45°</text>
    <text x="180" y="72" font-family="sans-serif" font-size="14" font-weight="700" fill="#111111">45°</text>
    <text x="140" y="166" font-family="sans-serif" font-size="14" font-weight="700" fill="#111111">1</text>
    <text x="226" y="96" font-family="sans-serif" font-size="14" font-weight="700" fill="#111111">1</text>
    <text x="115" y="82" font-family="sans-serif" font-size="14" font-weight="700" fill="#2563EB">√2</text>
  </svg>
`);

const UNIT_CIRCLE_SVG =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(`
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 260 190" width="260" height="190">
    <rect width="260" height="190" rx="20" fill="#FAF8F2"/>
    <line x1="130" y1="15" x2="130" y2="175" stroke="#5C5B57" stroke-width="1.5" stroke-dasharray="4 4"/>
    <line x1="35" y1="95" x2="225" y2="95" stroke="#5C5B57" stroke-width="1.5" stroke-dasharray="4 4"/>
    <circle cx="130" cy="95" r="62" fill="#B5ACF8" fill-opacity="0.25" stroke="#111111" stroke-width="2.5"/>
    <text x="155" y="64" font-family="sans-serif" font-size="12" font-weight="700" fill="#111111">I: Semua (+)</text>
    <text x="54" y="64" font-family="sans-serif" font-size="12" font-weight="700" fill="#111111">II: Sin (+)</text>
    <text x="54" y="132" font-family="sans-serif" font-size="12" font-weight="700" fill="#111111">III: Tan (+)</text>
    <text x="154" y="132" font-family="sans-serif" font-size="12" font-weight="700" fill="#111111">IV: Cos (+)</text>
  </svg>
`);

export function getDateKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function createStarterData() {
  const now = Date.now();
  const oneDay = 86400000;

  const folders = [
    {
      id: 'folder-math',
      name: 'Matematika & Trigonometri',
      color: 'butter',
      icon: 'compass',
      createdAt: now - oneDay * 5,
      order: 0,
    },
    {
      id: 'folder-code',
      name: 'Coding & Dev Notes',
      color: 'sky',
      icon: 'code',
      createdAt: now - oneDay * 3,
      order: 1,
    },
  ];

  const sets = [
    {
      id: 'set-trig-special',
      folderId: 'folder-math',
      title: 'Sudut Spesial: Sin, Cos, Tan',
      description: 'Hafalan cepat 0°, 30°, 45°, 60°, 90° lengkap dengan segitiga istimewa & rumus.',
      color: 'butter',
      difficultyTag: 'Trig Dasar',
      createdAt: now - oneDay * 4,
      updatedAt: now,
    },
    {
      id: 'set-trig-quadrant',
      folderId: 'folder-math',
      title: 'Kuadran & Identitas Trigonometri',
      description: 'Aturan tanda Kuadran I–IV (ASTC) dan identitas Pythagoras.',
      color: 'lavender',
      difficultyTag: 'Medium',
      createdAt: now - oneDay * 2,
      updatedAt: now,
    },
    {
      id: 'set-react-tips',
      folderId: 'folder-code',
      title: 'React & Tailwind Snippets',
      description: 'Contoh kartu dengan blok kode, inline code, dan highlight.',
      color: 'lime',
      difficultyTag: 'Light',
      createdAt: now - oneDay,
      updatedAt: now,
    },
  ];

  const cards = [
    {
      id: 'card-trig-0',
      setId: 'set-trig-special',
      frontHtml: `<p>Berapakah nilai <strong>sin 0°</strong>, <strong>cos 0°</strong>, dan <strong>tan 0°</strong>?</p>`,
      backHtml: `<ul><li><strong>sin 0°</strong> = <span data-latex="0">0</span></li><li><strong>cos 0°</strong> = <span data-latex="1">1</span></li><li><strong>tan 0°</strong> = <span data-latex="0">0</span></li></ul><p><mark style="background-color: #F6D96B">Ingat:</mark> Pada sudut 0°, koordinat lingkaran satuan adalah <code>(1, 0)</code>.</p>`,
      hintHtml: `<p>Pada sudut 0°, tinggi segitiga = 0 dan alas = 1.</p>`,
      status: 'mastered',
      ease: 2.6,
      interval: 4,
      repetitions: 2,
      dueAt: now + oneDay * 2,
      lastReviewedAt: now - oneDay,
      order: 0,
    },
    {
      id: 'card-trig-30',
      setId: 'set-trig-special',
      frontHtml: `<p>Tentukan nilai <strong>sin 30°</strong>, <strong>cos 30°</strong>, dan <strong>tan 30°</strong> dari segitiga ini:</p><img src="${TRIANGLE_30_60_90_SVG}" alt="Segitiga 30 60 90" />`,
      backHtml: `<ul><li><strong>sin 30°</strong> = <span data-latex="\\frac{1}{2}">1/2</span></li><li><strong>cos 30°</strong> = <span data-latex="\\frac{1}{2}\\sqrt{3}">1/2 √3</span></li><li><strong>tan 30°</strong> = <span data-latex="\\frac{1}{3}\\sqrt{3}">1/3 √3</span></li></ul><p>Rumus cepat: <em>sin = depan/miring</em>, <em>cos = samping/miring</em>.</p>`,
      hintHtml: `<p>Sisi di depan sudut 30° panjangnya 1, miringnya 2.</p>`,
      status: 'learning',
      ease: 2.5,
      interval: 1,
      repetitions: 1,
      dueAt: now,
      lastReviewedAt: now - oneDay,
      order: 1,
    },
    {
      id: 'card-trig-45',
      setId: 'set-trig-special',
      frontHtml: `<p>Berapakah nilai <strong>sin 45°</strong>, <strong>cos 45°</strong>, dan <strong>tan 45°</strong>?</p><img src="${TRIANGLE_45_45_90_SVG}" alt="Segitiga 45 45 90" />`,
      backHtml: `<ul><li><strong>sin 45°</strong> = <span data-latex="\\frac{1}{2}\\sqrt{2}">1/2 √2</span></li><li><strong>cos 45°</strong> = <span data-latex="\\frac{1}{2}\\sqrt{2}">1/2 √2</span></li><li><strong>tan 45°</strong> = <span data-latex="1">1</span></li></ul><p><mark style="background-color: #B9F37E">Tips:</mark> Di 45°, nilai sin dan cos <u>sama persis</u>!</p>`,
      hintHtml: `<p>Segitiga siku-siku sama kaki: depan = samping = 1.</p>`,
      status: 'learning',
      ease: 2.5,
      interval: 1,
      repetitions: 1,
      dueAt: now,
      lastReviewedAt: now - oneDay,
      order: 2,
    },
    {
      id: 'card-trig-60',
      setId: 'set-trig-special',
      frontHtml: `<p>Lengkapi nilai sudut <strong>60°</strong> berikut:</p><p>sin 60° = {{½√3}}, cos 60° = {{½}}, tan 60° = {{√3}}</p>`,
      backHtml: `<ul><li><strong>sin 60°</strong> = <span data-latex="\\frac{1}{2}\\sqrt{3}">1/2 √3</span></li><li><strong>cos 60°</strong> = <span data-latex="\\frac{1}{2}">1/2</span></li><li><strong>tan 60°</strong> = <span data-latex="\\sqrt{3}">√3</span></li></ul><p>Sudut 60° berkebalikan posisi sin &amp; cos dengan sudut 30°.</p>`,
      hintHtml: `<p>sin 60° = cos 30° dan cos 60° = sin 30°.</p>`,
      status: 'new',
      ease: 2.5,
      interval: 0,
      repetitions: 0,
      dueAt: now,
      lastReviewedAt: null,
      order: 3,
    },
    {
      id: 'card-trig-90',
      setId: 'set-trig-special',
      frontHtml: `<p>Berapakah nilai <strong>sin 90°</strong>, <strong>cos 90°</strong>, dan <strong>tan 90°</strong>?</p>`,
      backHtml: `<ul><li><strong>sin 90°</strong> = <span data-latex="1">1</span></li><li><strong>cos 90°</strong> = <span data-latex="0">0</span></li><li><strong>tan 90°</strong> = <span style="color: #E05232"><strong>Tak terdefinisi (∞)</strong></span></li></ul><p>Karena <span data-latex="\\tan 90^\\circ = \\frac{\\sin 90^\\circ}{\\cos 90^\\circ} = \\frac{1}{0}">tan 90° = 1/0</span>.</p>`,
      hintHtml: `<p>Pembagian dengan nol membuat tan 90° tak terdefinisi.</p>`,
      status: 'new',
      ease: 2.5,
      interval: 0,
      repetitions: 0,
      dueAt: now,
      lastReviewedAt: null,
      order: 4,
    },
    {
      id: 'card-trig-trick',
      setId: 'set-trig-special',
      frontHtml: `<p>Bagaimana rumus jari / pola akar untuk menghafal <strong>sin 0°, 30°, 45°, 60°, 90°</strong> berurutan?</p>`,
      backHtml: `<p>Gunakan pola <span data-latex="\\frac{1}{2}\\sqrt{n}">1/2 √n</span> dengan <strong>n = 0, 1, 2, 3, 4</strong>:</p><ol><li>0° → <span data-latex="\\frac{1}{2}\\sqrt{0} = 0">0</span></li><li>30° → <span data-latex="\\frac{1}{2}\\sqrt{1} = \\frac{1}{2}">1/2</span></li><li>45° → <span data-latex="\\frac{1}{2}\\sqrt{2}">1/2 √2</span></li><li>60° → <span data-latex="\\frac{1}{2}\\sqrt{3}">1/2 √3</span></li><li>90° → <span data-latex="\\frac{1}{2}\\sqrt{4} = 1">1</span></li></ol>`,
      hintHtml: `<p>Untuk cos, tinggal balik urutannya dari n = 4 turun ke 0!</p>`,
      status: 'new',
      ease: 2.5,
      interval: 0,
      repetitions: 0,
      dueAt: now,
      lastReviewedAt: null,
      order: 5,
    },
    {
      id: 'card-quad-1',
      setId: 'set-trig-quadrant',
      frontHtml: `<p>Fungsi trigonometri apa saja yang bernilai <strong>positif (+)</strong> di tiap kuadran?</p><img src="${UNIT_CIRCLE_SVG}" alt="Kuadran I sampai IV" />`,
      backHtml: `<ul><li><strong>Kuadran I (0°–90°)</strong>: {{Semua (+)}}</li><li><strong>Kuadran II (90°–180°)</strong>: {{Sin (+)}} &amp; Csc</li><li><strong>Kuadran III (180°–270°)</strong>: {{Tan (+)}} &amp; Cot</li><li><strong>Kuadran IV (270°–360°)</strong>: {{Cos (+)}} &amp; Sec</li></ul><p><mark style="background-color: #D7D2FC">Jembatan keledai:</mark> <em>Semua Sindikat Tangan Kosong</em>.</p>`,
      hintHtml: `<p>Ingat singkatan ASTC / Semua-Sin-Tan-Cos.</p>`,
      status: 'learning',
      ease: 2.5,
      interval: 1,
      repetitions: 1,
      dueAt: now,
      lastReviewedAt: now - oneDay,
      order: 0,
    },
    {
      id: 'card-quad-2',
      setId: 'set-trig-quadrant',
      frontHtml: `<p>Tuliskan <strong>Identitas Pythagoras</strong> utama dalam trigonometri!</p>`,
      backHtml: `<p><span data-latex="\\sin^2\\theta + \\cos^2\\theta = 1" data-display="true">sin²θ + cos²θ = 1</span></p><p>Turunannya: <span data-latex="1 + \\tan^2\\theta = \\sec^2\\theta">1 + tan²θ = sec²θ</span></p>`,
      hintHtml: `<p>Kuadrat sin ditambah kuadrat cos selalu bernilai 1.</p>`,
      status: 'new',
      ease: 2.5,
      interval: 0,
      repetitions: 0,
      dueAt: now,
      lastReviewedAt: null,
      order: 1,
    },
    {
      id: 'card-react-1',
      setId: 'set-react-tips',
      frontHtml: `<p>Bagaimana cara membuat animasi shared-element antar tab dengan <strong>Motion.dev</strong> di React?</p>`,
      backHtml: `<p>Gunakan properti <code>layoutId</code> yang sama pada elemen aktif:</p><pre><code>&lt;motion.div layoutId="active-pill" transition={{ type: "spring" }} /&gt;</code></pre><p>Motion akan otomatis menginterpolasi posisi dan ukuran elemen.</p>`,
      hintHtml: `<p>Properti khusus di <code>motion/react</code> yang menghubungkan dua komponen.</p>`,
      status: 'mastered',
      ease: 2.6,
      interval: 3,
      repetitions: 2,
      dueAt: now + oneDay,
      lastReviewedAt: now - oneDay,
      order: 0,
    },
  ];

  // Seed recent 5-day streak activity
  const activity = {};
  for (let i = 4; i >= 1; i -= 1) {
    const d = new Date(now - oneDay * i);
    activity[getDateKey(d)] = {
      dateKey: getDateKey(d),
      reviewedCount: 4 + (i % 3) * 3,
      createdCount: i === 4 ? 5 : 1,
      quizCorrect: 4,
      quizTotal: 5,
    };
  }
  activity[getDateKey(new Date())] = {
    dateKey: getDateKey(new Date()),
    reviewedCount: 2,
    createdCount: 0,
    quizCorrect: 2,
    quizTotal: 2,
  };

  return { folders, sets, cards, activity };
}
