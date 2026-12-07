const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { execFile } = require('node:child_process');
const { DatabaseSync } = require('node:sqlite');

const PORT = Number(process.env.PORT || 3456);
const HOST = process.env.HOST || '0.0.0.0';
const ROOT_DIR = __dirname;
const DATA_DIR = path.join(ROOT_DIR, 'data');
const PUBLIC_DIR = path.join(ROOT_DIR, 'public');
const PARTICIPANTS_FILE = path.join(DATA_DIR, 'participants.json');
const DB_FILE = path.join(DATA_DIR, 'quiz.db');

fs.mkdirSync(DATA_DIR, { recursive: true });

// Load participants (fokus tab Recap)
let participants = [];
let participantsById = new Map();

function loadParticipants() {
  if (!fs.existsSync(PARTICIPANTS_FILE)) {
    participants = [];
    participantsById = new Map();
    return;
  }
  const raw = fs.readFileSync(PARTICIPANTS_FILE, 'utf8');
  const parsed = JSON.parse(raw);
  const recapOnly = parsed.filter((p) => String(p.source || '').toLowerCase().includes('recap'));
  participants = recapOnly.length > 0 ? recapOnly : parsed;
  participantsById = new Map(participants.map((p) => [p.id, p]));
}
loadParticipants();

function getParticipantKey(p) {
  const nik = String(p.nik || '').trim();
  if (nik && nik !== '0' && nik !== '-') {
    return `nik:${nik}`;
  }
  return `name:${String(p.nama || '').trim().toLowerCase()}|${String(p.store || '').trim().toLowerCase()}`;
}

// Initialize SQLite database
const db = new DatabaseSync(DB_FILE);
db.exec(`
  PRAGMA journal_mode = WAL;

  CREATE TABLE IF NOT EXISTS quiz_config (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    config_json TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS questions (
    id TEXT PRIMARY KEY,
    sort_order INTEGER NOT NULL,
    type TEXT NOT NULL,
    target TEXT NOT NULL DEFAULT 'both',
    prompt TEXT NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    options_json TEXT NOT NULL DEFAULT '[]',
    correct_answers_json TEXT NOT NULL DEFAULT '[]',
    points INTEGER NOT NULL DEFAULT 10,
    required INTEGER NOT NULL DEFAULT 1,
    explanation TEXT NOT NULL DEFAULT ''
  );

  CREATE TABLE IF NOT EXISTS attempt_sessions (
    id TEXT PRIMARY KEY,
    participant_id TEXT NOT NULL,
    participant_key TEXT NOT NULL,
    quiz_type TEXT NOT NULL,
    started_at INTEGER NOT NULL,
    expires_at INTEGER,
    status TEXT NOT NULL DEFAULT 'active'
  );

  CREATE TABLE IF NOT EXISTS submissions (
    id TEXT PRIMARY KEY,
    participant_id TEXT NOT NULL,
    participant_key TEXT NOT NULL,
    participant_json TEXT NOT NULL,
    quiz_type TEXT NOT NULL,
    answers_json TEXT NOT NULL,
    graded_json TEXT NOT NULL,
    score INTEGER NOT NULL,
    max_score INTEGER NOT NULL,
    percentage REAL NOT NULL,
    passed INTEGER NOT NULL,
    duration_seconds INTEGER NOT NULL,
    started_at TEXT NOT NULL,
    submitted_at TEXT NOT NULL
  );

  CREATE INDEX IF NOT EXISTS idx_submissions_pkey_type ON submissions(participant_key, quiz_type);
  CREATE INDEX IF NOT EXISTS idx_sessions_pkey_type ON attempt_sessions(participant_key, quiz_type, status);
`);

const DEFAULT_CONFIG = {
  title: 'Kuis Test Digimap Knowledege Staff',
  description:
    'Lengkapi identitas Anda dengan mengetik nama lengkap pada kolom pencarian di bawah. Data store, NIK, dan atasan akan terisi otomatis. Selesaikan Pre-Test terlebih dahulu untuk membuka Post-Test.',
  themeColor: '#0a84ff',
  adminPin: '1234',
  preTestEnabled: true,
  postTestEnabled: true,
  requirePreTestForPostTest: true,
  allowRetakePre: false,
  allowRetakePost: false,
  timerEnabled: true,
  preTestDurationMinutes: 15,
  postTestDurationMinutes: 15,
  autoSubmitOnTimeout: true,
  shuffleQuestions: false,
  shuffleOptions: false,
  showScoreAfterSubmit: true,
  showCorrectAnswers: true,
  passingScore: 75,
  preTestStartAt: '',
  preTestEndAt: '',
  postTestStartAt: '',
  postTestEndAt: '',
};

const DEFAULT_QUESTIONS = [
  {
    id: 'q-1',
    sort_order: 1,
    type: 'multiple_choice',
    target: 'both',
    prompt: 'Apa langkah pertama yang wajib dilakukan saat menyapa pelanggan yang baru masuk ke dalam store?',
    description: 'Pilih satu jawaban yang paling sesuai dengan standar pelayanan store.',
    options: [
      { id: 'opt-1a', text: 'Menyambut dengan salam, senyum, dan kontak mata dalam 5 detik pertama' },
      { id: 'opt-1b', text: 'Langsung menawarkan promo kartu kredit sebelum pelanggan melihat produk' },
      { id: 'opt-1c', text: 'Menunggu pelanggan mendekati meja kasir terlebih dahulu' },
      { id: 'opt-1d', text: 'Meminta pelanggan mengisi buku tamu sebelum melihat unit demo' },
    ],
    correctAnswers: ['opt-1a'],
    points: 20,
    required: true,
    explanation: 'Greeting hangat dengan senyum dan kontak mata menciptakan kesan pertama yang profesional.',
  },
  {
    id: 'q-2',
    sort_order: 2,
    type: 'multiple_choice',
    target: 'both',
    prompt: 'Dalam proses probing kebutuhan pelanggan, pertanyaan apa yang paling efektif digunakan?',
    description: '',
    options: [
      { id: 'opt-2a', text: 'Pertanyaan terbuka (Open-ended) seputar aktivitas dan kebutuhan penggunaan' },
      { id: 'opt-2b', text: 'Pertanyaan tertutup yang hanya bisa dijawab Ya atau Tidak' },
      { id: 'opt-2c', text: 'Langsung menyebutkan harga termahal agar terlihat premium' },
      { id: 'opt-2d', text: 'Menanyakan apakah pelanggan hanya melihat-lihat saja' },
    ],
    correctAnswers: ['opt-2a'],
    points: 20,
    required: true,
    explanation: 'Pertanyaan terbuka membantu menggali kebutuhan nyata pelanggan sehingga rekomendasi lebih akurat.',
  },
  {
    id: 'q-3',
    sort_order: 3,
    type: 'checkbox',
    target: 'both',
    prompt: 'Manakah hal-hal di bawah ini yang termasuk dalam persiapan pembukaan store (Opening Store Checklist)?',
    description: 'Boleh memilih lebih dari satu jawaban.',
    options: [
      { id: 'opt-3a', text: 'Memastikan seluruh unit demo bersih, menyala, dan terhubung daya' },
      { id: 'opt-3b', text: 'Mengecek kesiapan sistem kasir (POS) dan koneksi internet' },
      { id: 'opt-3c', text: 'Memastikan penampilan dan grooming seluruh tim sesuai standar' },
      { id: 'opt-3d', text: 'Menutup akses pintu masuk hingga pukul 12.00 siang' },
    ],
    correctAnswers: ['opt-3a', 'opt-3b', 'opt-3c'],
    points: 20,
    required: true,
    explanation: 'Kebersihan unit demo, kesiapan POS/internet, dan grooming tim wajib dicek sebelum toko beroperasi.',
  },
  {
    id: 'q-4',
    sort_order: 4,
    type: 'true_false',
    target: 'both',
    prompt: 'Pencatatan registrasi email SEED dan pemadanan data karyawan di store harus selalu diperbarui sesuai penempatan aktual.',
    description: '',
    options: [
      { id: 'true', text: 'Benar' },
      { id: 'false', text: 'Salah' },
    ],
    correctAnswers: ['true'],
    points: 20,
    required: true,
    explanation: 'Data pemadanan dan email SEED yang akurat memastikan tracking training dan pelaporan tepat sasaran.',
  },
  {
    id: 'q-5',
    sort_order: 5,
    type: 'short_answer',
    target: 'both',
    prompt: 'Sebutkan istilah metode penjualan dengan menawarkan produk pelengkap (seperti casing, proteksi, atau aksesori) yang relevan dengan perangkat utama pelanggan!',
    description: 'Contoh jawaban singkat (1-2 kata), misal: Cross selling / Upselling.',
    options: [],
    correctAnswers: ['cross selling', 'cross-selling', 'crosseling', 'add on', 'add-on'],
    points: 20,
    required: true,
    explanation: 'Cross-selling adalah menawarkan produk pelengkap yang sesuai dengan kebutuhan produk utama pelanggan.',
  },
];

function initDbSeed() {
  const cfgRow = db.prepare('SELECT config_json FROM quiz_config WHERE id = 1').get();
  if (!cfgRow) {
    db.prepare('INSERT INTO quiz_config (id, config_json, updated_at) VALUES (1, ?, ?)').run(
      JSON.stringify(DEFAULT_CONFIG),
      new Date().toISOString()
    );
  } else {
    const existing = JSON.parse(cfgRow.config_json);
    let changed = false;
    if (existing.title === 'Kuis Pemadanan & Product Knowledge') {
      existing.title = DEFAULT_CONFIG.title;
      changed = true;
    }
    if (existing.description && existing.description.includes('database Pemadanan static')) {
      existing.description = DEFAULT_CONFIG.description;
      changed = true;
    }
    if (existing.themeColor === '#673ab7' || existing.themeColor === '#4f46e5') {
      existing.themeColor = DEFAULT_CONFIG.themeColor;
      changed = true;
    }
    if (changed) {
      db.prepare('UPDATE quiz_config SET config_json = ?, updated_at = ? WHERE id = 1').run(
        JSON.stringify(existing),
        new Date().toISOString()
      );
    }
  }
  const qCount = db.prepare('SELECT COUNT(*) as c FROM questions').get().c;
  if (qCount === 0) {
    const stmt = db.prepare(`
      INSERT INTO questions (id, sort_order, type, target, prompt, description, options_json, correct_answers_json, points, required, explanation)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const q of DEFAULT_QUESTIONS) {
      stmt.run(
        q.id,
        q.sort_order,
        q.type,
        q.target,
        q.prompt,
        q.description,
        JSON.stringify(q.options),
        JSON.stringify(q.correctAnswers),
        q.points,
        q.required ? 1 : 0,
        q.explanation
      );
    }
  }
}
initDbSeed();

function getConfig() {
  const row = db.prepare('SELECT config_json FROM quiz_config WHERE id = 1').get();
  const parsed = row ? JSON.parse(row.config_json) : {};
  return { ...DEFAULT_CONFIG, ...parsed };
}

function getQuestions(includeAnswers = false, targetFilter = null) {
  const rows = db.prepare('SELECT * FROM questions ORDER BY sort_order ASC').all();
  let list = rows.map((r) => {
    const item = {
      id: r.id,
      sortOrder: r.sort_order,
      type: r.type,
      target: r.target,
      prompt: r.prompt,
      description: r.description,
      options: JSON.parse(r.options_json || '[]'),
      points: r.points,
      required: Boolean(r.required),
    };
    if (includeAnswers) {
      item.correctAnswers = JSON.parse(r.correct_answers_json || '[]');
      item.explanation = r.explanation || '';
    }
    return item;
  });

  if (targetFilter === 'pre' || targetFilter === 'post') {
    list = list.filter((q) => q.target === 'both' || q.target === targetFilter);
  }
  return list;
}

function checkAvailability(config, quizType) {
  const now = Date.now();
  if (quizType === 'pre') {
    if (!config.preTestEnabled) return { open: false, reason: 'Pre-Test sedang ditutup oleh Trainer.' };
    if (config.preTestStartAt && now < new Date(config.preTestStartAt).getTime()) {
      return { open: false, reason: `Pre-Test baru dibuka pada ${formatDateId(config.preTestStartAt)}.` };
    }
    if (config.preTestEndAt && now > new Date(config.preTestEndAt).getTime()) {
      return { open: false, reason: `Batas waktu Pre-Test telah berakhir pada ${formatDateId(config.preTestEndAt)}.` };
    }
  } else {
    if (!config.postTestEnabled) return { open: false, reason: 'Post-Test sedang ditutup oleh Trainer.' };
    if (config.postTestStartAt && now < new Date(config.postTestStartAt).getTime()) {
      return { open: false, reason: `Post-Test baru dibuka pada ${formatDateId(config.postTestStartAt)}.` };
    }
    if (config.postTestEndAt && now > new Date(config.postTestEndAt).getTime()) {
      return { open: false, reason: `Batas waktu Post-Test telah berakhir pada ${formatDateId(config.postTestEndAt)}.` };
    }
  }
  return { open: true, reason: '' };
}

function formatDateId(iso) {
  try {
    return new Date(iso).toLocaleString('id-ID', {
      dateStyle: 'medium',
      timeStyle: 'short',
    });
  } catch {
    return iso;
  }
}

function shuffleArray(arr) {
  const copy = arr.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function getParticipantStatus(participantKey, config) {
  const preSub = db
    .prepare('SELECT id, score, max_score, percentage, passed, duration_seconds, submitted_at FROM submissions WHERE participant_key = ? AND quiz_type = ? ORDER BY submitted_at DESC LIMIT 1')
    .get(participantKey, 'pre');
  const postSub = db
    .prepare('SELECT id, score, max_score, percentage, passed, duration_seconds, submitted_at FROM submissions WHERE participant_key = ? AND quiz_type = ? ORDER BY submitted_at DESC LIMIT 1')
    .get(participantKey, 'post');

  const preAvail = checkAvailability(config, 'pre');
  const postAvail = checkAvailability(config, 'post');

  const preCompleted = Boolean(preSub);
  const postCompleted = Boolean(postSub);

  let canTakePre = preAvail.open && (!preCompleted || config.allowRetakePre);
  let preBlockReason = !preAvail.open
    ? preAvail.reason
    : preCompleted && !config.allowRetakePre
      ? 'Anda sudah menyelesaikan Pre-Test ini.'
      : '';

  let canTakePost = true;
  let postBlockReason = '';

  if (!postAvail.open) {
    canTakePost = false;
    postBlockReason = postAvail.reason;
  } else if (config.requirePreTestForPostTest && !preCompleted) {
    canTakePost = false;
    postBlockReason = 'Anda belum mengerjakan Pre-Test. Selesaikan Pre-Test terlebih dahulu sebelum dapat mengerjakan Post-Test.';
  } else if (postCompleted && !config.allowRetakePost) {
    canTakePost = false;
    postBlockReason = 'Anda sudah menyelesaikan Post-Test ini.';
  }

  return {
    participantKey,
    preCompleted,
    postCompleted,
    preSummary: preSub || null,
    postSummary: postSub || null,
    canTakePre,
    preBlockReason,
    canTakePost,
    postBlockReason,
  };
}

function gradeSubmission(questions, answersMap, passingScore) {
  let totalScore = 0;
  let maxScore = 0;
  const breakdown = [];

  for (const q of questions) {
    const pts = Number(q.points || 0);
    maxScore += pts;
    const rawAns = answersMap[q.id];
    let isCorrect = false;
    let earned = 0;

    if (q.type === 'multiple_choice' || q.type === 'true_false') {
      const val = typeof rawAns === 'string' ? rawAns : '';
      isCorrect = q.correctAnswers.length > 0 && q.correctAnswers.includes(val);
    } else if (q.type === 'checkbox') {
      const selected = Array.isArray(rawAns) ? [...new Set(rawAns)].sort() : [];
      const expected = [...new Set(q.correctAnswers)].sort();
      isCorrect =
        expected.length > 0 &&
        selected.length === expected.length &&
        selected.every((v, idx) => v === expected[idx]);
    } else if (q.type === 'short_answer') {
      const val = String(rawAns || '').trim().toLowerCase();
      if (q.correctAnswers.length === 0) {
        isCorrect = val.length > 0;
      } else {
        isCorrect = q.correctAnswers.some((k) => String(k).trim().toLowerCase() === val);
      }
    }

    if (isCorrect) {
      earned = pts;
      totalScore += pts;
    }

    breakdown.push({
      questionId: q.id,
      prompt: q.prompt,
      type: q.type,
      userAnswer: rawAns ?? null,
      correctAnswers: q.correctAnswers,
      options: q.options,
      isCorrect,
      earned,
      maxPoints: pts,
      explanation: q.explanation,
    });
  }

  const percentage = maxScore > 0 ? Math.round((totalScore / maxScore) * 1000) / 10 : 100;
  const passed = percentage >= Number(passingScore || 0);
  return { totalScore, maxScore, percentage, passed, breakdown };
}

function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  res.end(body);
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', (chunk) => {
      data += chunk;
      if (data.length > 5 * 1024 * 1024) {
        reject(new Error('Payload too large'));
        req.destroy();
      }
    });
    req.on('end', () => {
      try {
        resolve(data ? JSON.parse(data) : {});
      } catch (e) {
        reject(new Error('Invalid JSON'));
      }
    });
    req.on('error', reject);
  });
}

function isAdminAuthorized(req, urlObj, config) {
  const headerPin = req.headers['x-admin-pin'];
  const queryPin = urlObj.searchParams.get('pin');
  const pin = headerPin || queryPin || '';
  return String(pin) === String(config.adminPin);
}

function csvEscape(val) {
  const s = String(val ?? '');
  if (/[",\n\r]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
};

const server = http.createServer(async (req, res) => {
  try {
    const urlObj = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
    const pathname = urlObj.pathname;

    // API routes
    if (pathname === '/api/health' && req.method === 'GET') {
      return sendJson(res, 200, { ok: true, participantsCount: participants.length });
    }

    if (pathname === '/api/participants/search' && req.method === 'GET') {
      const q = (urlObj.searchParams.get('q') || '').trim().toLowerCase();
      const limit = Math.min(Number(urlObj.searchParams.get('limit') || 12), 30);
      if (!q) {
        return sendJson(res, 200, { results: [], total: participants.length });
      }
      const scored = [];
      for (const p of participants) {
        const namaLower = p.nama.toLowerCase();
        const nikLower = (p.nik || '').toLowerCase();
        const storeLower = (p.store || '').toLowerCase();
        let rank = 99;
        if (namaLower.startsWith(q)) rank = 0;
        else if (namaLower.split(/\s+/).some((w) => w.startsWith(q))) rank = 1;
        else if (namaLower.includes(q)) rank = 2;
        else if (nikLower.includes(q)) rank = 3;
        else if (storeLower.includes(q)) rank = 4;

        if (rank < 99) {
          scored.push({ rank, p });
        }
      }
      scored.sort((a, b) => a.rank - b.rank || a.p.nama.localeCompare(b.p.nama));
      const results = scored.slice(0, limit).map(({ p }) => ({
        ...p,
        participantKey: getParticipantKey(p),
      }));
      return sendJson(res, 200, { results, total: scored.length });
    }

    if (pathname === '/api/quiz/public' && req.method === 'GET') {
      const config = getConfig();
      const { adminPin, ...publicConfig } = config;
      const preQs = getQuestions(false, 'pre');
      const postQs = getQuestions(false, 'post');
      return sendJson(res, 200, {
        config: publicConfig,
        participantsCount: participants.length,
        counts: {
          pre: preQs.length,
          post: postQs.length,
        },
        availability: {
          pre: checkAvailability(config, 'pre'),
          post: checkAvailability(config, 'post'),
        },
      });
    }

    if (pathname === '/api/submissions/status' && req.method === 'GET') {
      const config = getConfig();
      const participantId = urlObj.searchParams.get('participantId') || '';
      let participantKey = urlObj.searchParams.get('participantKey') || '';
      const found = participantsById.get(participantId);
      if (found) {
        participantKey = getParticipantKey(found);
      }
      if (!participantKey) {
        return sendJson(res, 400, { error: 'Data staff tidak ditemukan.' });
      }
      const status = getParticipantStatus(participantKey, config);
      const activePre = db
        .prepare('SELECT id, started_at, expires_at FROM attempt_sessions WHERE participant_key = ? AND quiz_type = ? AND status = ?')
        .get(participantKey, 'pre', 'active');
      const activePost = db
        .prepare('SELECT id, started_at, expires_at FROM attempt_sessions WHERE participant_key = ? AND quiz_type = ? AND status = ?')
        .get(participantKey, 'post', 'active');
      return sendJson(res, 200, {
        ...status,
        activeSessions: {
          pre: activePre || null,
          post: activePost || null,
        },
      });
    }

    if (pathname === '/api/attempts/start' && req.method === 'POST') {
      const body = await readJsonBody(req);
      const config = getConfig();
      const quizType = body.quizType === 'post' ? 'post' : 'pre';
      const participant = participantsById.get(body.participantId);
      if (!participant) {
        return sendJson(res, 404, { error: 'Data staff tidak ditemukan di tab Recap.' });
      }
      const participantKey = getParticipantKey(participant);
      const status = getParticipantStatus(participantKey, config);

      if (quizType === 'pre' && !status.canTakePre) {
        return sendJson(res, 403, { error: status.preBlockReason, code: 'PRE_BLOCKED', status });
      }
      if (quizType === 'post' && !status.canTakePost) {
        const code = config.requirePreTestForPostTest && !status.preCompleted ? 'PRETEST_REQUIRED' : 'POST_BLOCKED';
        return sendJson(res, 403, { error: status.postBlockReason, code, status });
      }

      let session = db
        .prepare('SELECT * FROM attempt_sessions WHERE participant_key = ? AND quiz_type = ? AND status = ?')
        .get(participantKey, quizType, 'active');

      const nowMs = Date.now();
      const durationMin =
        quizType === 'pre' ? Number(config.preTestDurationMinutes || 0) : Number(config.postTestDurationMinutes || 0);

      if (!session) {
        const sessionId = crypto.randomUUID();
        const expiresAt = config.timerEnabled && durationMin > 0 ? nowMs + durationMin * 60 * 1000 : null;
        db.prepare(
          'INSERT INTO attempt_sessions (id, participant_id, participant_key, quiz_type, started_at, expires_at, status) VALUES (?, ?, ?, ?, ?, ?, ?)'
        ).run(sessionId, participant.id, participantKey, quizType, nowMs, expiresAt, 'active');
        session = { id: sessionId, started_at: nowMs, expires_at: expiresAt, status: 'active' };
      }

      let qs = getQuestions(false, quizType);
      if (config.shuffleQuestions) {
        qs = shuffleArray(qs);
      }
      if (config.shuffleOptions) {
        qs = qs.map((q) => ({
          ...q,
          options: q.type === 'multiple_choice' || q.type === 'checkbox' ? shuffleArray(q.options) : q.options,
        }));
      }

      return sendJson(res, 200, {
        session: {
          id: session.id,
          startedAt: session.started_at,
          expiresAt: session.expires_at,
          serverNow: nowMs,
          timerEnabled: config.timerEnabled && durationMin > 0,
          durationMinutes: durationMin,
          autoSubmitOnTimeout: config.autoSubmitOnTimeout,
        },
        questions: qs,
      });
    }

    if (pathname === '/api/submissions' && req.method === 'POST') {
      const body = await readJsonBody(req);
      const config = getConfig();
      const quizType = body.quizType === 'post' ? 'post' : 'pre';
      const participant = participantsById.get(body.participantId);
      if (!participant) {
        return sendJson(res, 404, { error: 'Data staff tidak valid.' });
      }
      const participantKey = getParticipantKey(participant);
      const status = getParticipantStatus(participantKey, config);

      if (quizType === 'pre' && !status.canTakePre) {
        return sendJson(res, 403, { error: status.preBlockReason });
      }
      if (quizType === 'post' && !status.canTakePost) {
        return sendJson(res, 403, { error: status.postBlockReason });
      }

      const questions = getQuestions(true, quizType);
      const answersMap = body.answers && typeof body.answers === 'object' ? body.answers : {};
      const graded = gradeSubmission(questions, answersMap, config.passingScore);

      const session = body.sessionId
        ? db.prepare('SELECT * FROM attempt_sessions WHERE id = ? AND participant_key = ?').get(body.sessionId, participantKey)
        : null;

      const nowMs = Date.now();
      const startedMs = session ? session.started_at : nowMs;
      const durationSeconds = Math.max(0, Math.round((nowMs - startedMs) / 1000));
      const submissionId = crypto.randomUUID();
      const submittedAtIso = new Date(nowMs).toISOString();
      const startedAtIso = new Date(startedMs).toISOString();

      db.prepare(`
        INSERT INTO submissions (
          id, participant_id, participant_key, participant_json, quiz_type,
          answers_json, graded_json, score, max_score, percentage, passed,
          duration_seconds, started_at, submitted_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        submissionId,
        participant.id,
        participantKey,
        JSON.stringify(participant),
        quizType,
        JSON.stringify(answersMap),
        JSON.stringify(graded.breakdown),
        graded.totalScore,
        graded.maxScore,
        graded.percentage,
        graded.passed ? 1 : 0,
        durationSeconds,
        startedAtIso,
        submittedAtIso
      );

      if (session) {
        db.prepare('UPDATE attempt_sessions SET status = ? WHERE id = ?').run('completed', session.id);
      } else {
        db.prepare('UPDATE attempt_sessions SET status = ? WHERE participant_key = ? AND quiz_type = ? AND status = ?').run(
          'completed',
          participantKey,
          quizType,
          'active'
        );
      }

      const updatedStatus = getParticipantStatus(participantKey, config);

      return sendJson(res, 200, {
        submissionId,
        quizType,
        submittedAt: submittedAtIso,
        durationSeconds,
        showScoreAfterSubmit: config.showScoreAfterSubmit,
        showCorrectAnswers: config.showCorrectAnswers,
        result: config.showScoreAfterSubmit
          ? {
              score: graded.totalScore,
              maxScore: graded.maxScore,
              percentage: graded.percentage,
              passed: graded.passed,
              breakdown: config.showCorrectAnswers ? graded.breakdown : [],
            }
          : null,
        status: updatedStatus,
      });
    }

    // Admin routes
    if (pathname === '/api/admin/verify' && req.method === 'POST') {
      const body = await readJsonBody(req);
      const config = getConfig();
      if (String(body.pin || '') !== String(config.adminPin)) {
        return sendJson(res, 401, { ok: false, error: 'PIN Trainer salah.' });
      }
      return sendJson(res, 200, { ok: true });
    }

    if (pathname.startsWith('/api/admin/')) {
      const config = getConfig();
      if (!isAdminAuthorized(req, urlObj, config)) {
        return sendJson(res, 401, { error: 'Akses ditolak. Masukkan PIN Trainer yang benar.' });
      }

      if (pathname === '/api/admin/state' && req.method === 'GET') {
        return sendJson(res, 200, {
          config,
          questions: getQuestions(true),
          participantsCount: participants.length,
        });
      }

      if (pathname === '/api/admin/config' && req.method === 'PUT') {
        const body = await readJsonBody(req);
        const merged = {
          ...config,
          ...body,
          preTestDurationMinutes: Math.max(1, Number(body.preTestDurationMinutes ?? config.preTestDurationMinutes)),
          postTestDurationMinutes: Math.max(1, Number(body.postTestDurationMinutes ?? config.postTestDurationMinutes)),
          passingScore: Math.min(100, Math.max(0, Number(body.passingScore ?? config.passingScore))),
        };
        if (!String(merged.adminPin || '').trim()) {
          merged.adminPin = config.adminPin;
        }
        db.prepare('UPDATE quiz_config SET config_json = ?, updated_at = ? WHERE id = 1').run(
          JSON.stringify(merged),
          new Date().toISOString()
        );
        return sendJson(res, 200, { ok: true, config: merged });
      }

      if (pathname === '/api/admin/questions' && req.method === 'PUT') {
        const body = await readJsonBody(req);
        const list = Array.isArray(body.questions) ? body.questions : [];
        db.exec('BEGIN TRANSACTION');
        try {
          db.exec('DELETE FROM questions');
          const stmt = db.prepare(`
            INSERT INTO questions (id, sort_order, type, target, prompt, description, options_json, correct_answers_json, points, required, explanation)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
          `);
          list.forEach((q, idx) => {
            stmt.run(
              String(q.id || `q-${Date.now()}-${idx}`),
              idx + 1,
              String(q.type || 'multiple_choice'),
              String(q.target || 'both'),
              String(q.prompt || 'Pertanyaan Baru'),
              String(q.description || ''),
              JSON.stringify(Array.isArray(q.options) ? q.options : []),
              JSON.stringify(Array.isArray(q.correctAnswers) ? q.correctAnswers : []),
              Math.max(0, Number(q.points ?? 10)),
              q.required === false ? 0 : 1,
              String(q.explanation || '')
            );
          });
          db.exec('COMMIT');
        } catch (err) {
          db.exec('ROLLBACK');
          throw err;
        }
        return sendJson(res, 200, { ok: true, questions: getQuestions(true) });
      }

      if (pathname === '/api/admin/results' && req.method === 'GET') {
        const rows = db.prepare('SELECT * FROM submissions ORDER BY submitted_at DESC').all();
        const submissions = rows.map((r) => ({
          id: r.id,
          participantId: r.participant_id,
          participantKey: r.participant_key,
          participant: JSON.parse(r.participant_json),
          quizType: r.quiz_type,
          score: r.score,
          maxScore: r.max_score,
          percentage: r.percentage,
          passed: Boolean(r.passed),
          durationSeconds: r.duration_seconds,
          startedAt: r.started_at,
          submittedAt: r.submitted_at,
          breakdown: JSON.parse(r.graded_json || '[]'),
        }));

        const pairedMap = new Map();
        for (const sub of submissions) {
          if (!pairedMap.has(sub.participantKey)) {
            pairedMap.set(sub.participantKey, {
              participantKey: sub.participantKey,
              participant: sub.participant,
              pre: null,
              post: null,
            });
          }
          const entry = pairedMap.get(sub.participantKey);
          if (sub.quizType === 'pre' && !entry.pre) entry.pre = sub;
          if (sub.quizType === 'post' && !entry.post) entry.post = sub;
        }
        const paired = Array.from(pairedMap.values()).map((row) => ({
          ...row,
          gainPercentage:
            row.pre && row.post ? Math.round((row.post.percentage - row.pre.percentage) * 10) / 10 : null,
        }));

        return sendJson(res, 200, { submissions, paired });
      }

      if (pathname.startsWith('/api/admin/results/') && req.method === 'DELETE') {
        const id = pathname.slice('/api/admin/results/'.length);
        db.prepare('DELETE FROM submissions WHERE id = ?').run(id);
        return sendJson(res, 200, { ok: true });
      }

      if (pathname === '/api/admin/results' && req.method === 'DELETE') {
        db.exec('DELETE FROM submissions; DELETE FROM attempt_sessions;');
        return sendJson(res, 200, { ok: true });
      }

      if (pathname === '/api/admin/export.csv' && req.method === 'GET') {
        const rows = db.prepare('SELECT * FROM submissions ORDER BY submitted_at DESC').all();
        const pairedMap = new Map();
        for (const r of rows) {
          const p = JSON.parse(r.participant_json);
          if (!pairedMap.has(r.participant_key)) {
            pairedMap.set(r.participant_key, { participant: p, pre: null, post: null });
          }
          const entry = pairedMap.get(r.participant_key);
          if (r.quiz_type === 'pre' && !entry.pre) entry.pre = r;
          if (r.quiz_type === 'post' && !entry.post) entry.post = r;
        }

        const headers = [
          'Nama',
          'NIK',
          'Store',
          'Type Store',
          'Positions',
          'Work Experience',
          'SEED Registered Email',
          'Trainer HO',
          'AM',
          'RH',
          'Sub Region',
          'Region',
          'Source',
          'Status Pre-Test',
          'Skor Pre-Test',
          'Nilai Pre-Test (%)',
          'Durasi Pre-Test (dtk)',
          'Waktu Submit Pre-Test',
          'Status Post-Test',
          'Skor Post-Test',
          'Nilai Post-Test (%)',
          'Durasi Post-Test (dtk)',
          'Waktu Submit Post-Test',
          'Selisih / Peningkatan (%)',
        ];
        const lines = [headers.map(csvEscape).join(',')];
        for (const entry of pairedMap.values()) {
          const p = entry.participant;
          const pre = entry.pre;
          const post = entry.post;
          const gain = pre && post ? (Math.round((post.percentage - pre.percentage) * 10) / 10).toString() : '';
          lines.push(
            [
              p.nama,
              p.nik,
              p.store,
              p.typeStore,
              p.positions,
              p.workExperience,
              p.seedEmail,
              p.trainerHo,
              p.am,
              p.rh,
              p.subRegion,
              p.region,
              p.source,
              pre ? 'Selesai' : 'Belum',
              pre ? `${pre.score}/${pre.max_score}` : '',
              pre ? pre.percentage : '',
              pre ? pre.duration_seconds : '',
              pre ? pre.submitted_at : '',
              post ? 'Selesai' : 'Belum',
              post ? `${post.score}/${post.max_score}` : '',
              post ? post.percentage : '',
              post ? post.duration_seconds : '',
              post ? post.submitted_at : '',
              gain,
            ]
              .map(csvEscape)
              .join(',')
          );
        }

        const csvContent = '\uFEFF' + lines.join('\r\n');
        res.writeHead(200, {
          'Content-Type': 'text/csv; charset=utf-8',
          'Content-Disposition': 'attachment; filename="rekap-pre-post-test.csv"',
        });
        return res.end(csvContent);
      }

      if (pathname === '/api/admin/sync-sheet' && req.method === 'POST') {
        const scriptPath = path.join(ROOT_DIR, 'scripts', 'sync_participants.py');
        execFile('python3', [scriptPath], { timeout: 30000 }, (err, stdout, stderr) => {
          if (err) {
            return sendJson(res, 500, {
              ok: false,
              error: `Gagal sinkronisasi dari tab Recap: ${stderr || err.message}`,
            });
          }
          loadParticipants();
          return sendJson(res, 200, {
            ok: true,
            participantsCount: participants.length,
            log: stdout.trim(),
          });
        });
        return;
      }
    }

    // Serve static frontend
    let relPath = pathname === '/' ? 'index.html' : pathname.replace(/^\/+/, '');
    const safePath = path.normalize(path.join(PUBLIC_DIR, relPath));
    if (!safePath.startsWith(PUBLIC_DIR)) {
      res.writeHead(403);
      return res.end('Forbidden');
    }
    if (!fs.existsSync(safePath) || fs.statSync(safePath).isDirectory()) {
      const fallback = path.join(PUBLIC_DIR, 'index.html');
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      return fs.createReadStream(fallback).pipe(res);
    }
    const ext = path.extname(safePath).toLowerCase();
    res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
    fs.createReadStream(safePath).pipe(res);
  } catch (err) {
    console.error(err);
    sendJson(res, 500, { error: err.message || 'Internal server error' });
  }
});

server.listen(PORT, HOST, () => {
  console.log(`Kuis Pemadanan server running at http://localhost:${PORT}`);
});