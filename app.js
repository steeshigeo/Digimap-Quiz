(() => {
  'use strict';

  const EMBEDDED_GAS_URL = 'https://script.google.com/macros/s/AKfycbwZkne6u-vbdD_w5I3uR9AUHbx3peKIuu3yDG_59noP28lAEOCQ7_J761S_keCEAj4fqA/exec';

  const LS_KEYS = {
    SESSIONS: 'digimap_quiz_sessions_v2',
    ACTIVE_SESSION: 'digimap_quiz_active_session_v2',
    SUBMISSIONS: 'digimap_quiz_submissions_v2',
    LEGACY_CONFIG: 'digimap_quiz_config_v1',
    LEGACY_QUESTIONS: 'digimap_quiz_questions_v1',
    LEGACY_SUBS: 'digimap_quiz_submissions_v1',
  };

  function todayIso() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function formatDateId(iso) {
    if (!iso) return 'Tanpa Tanggal';
    const [y, m, d] = String(iso).split('-');
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
    if (!y || !m || !d) return iso;
    return `${Number(d)} ${months[Number(m) - 1] || m} ${y}`;
  }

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
    gasUrl: EMBEDDED_GAS_URL,
  };

  const DEFAULT_QUESTIONS = [
    {
      id: 'q-1',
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

  const state = {
    activeTab: 'form',
    quizType: 'pre',
    participants: [],
    sessions: [],
    activeSessionId: 'sess-default',
    config: null,
    questions: [],
    submissions: [],
    resultsSessionFilter: 'current',
    selectedParticipant: null,
    participantStatus: null,
    activeAttempt: null,
    timerInterval: null,
    submitting: false,
    suggestResults: [],
    suggestIndex: -1,
    searchDebounce: null,
    adminPin: sessionStorage.getItem('kuis_admin_pin') || '',
    adminVerified: false,
    builderDirty: false,
    pendingAdminTab: null,
  };

  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));

  const ICONS = {
    clock: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
    lock: '<rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
    target: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
    checkCircle: '<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>',
    ban: '<circle cx="12" cy="12" r="10"/><line x1="4.93" y1="4.93" x2="19.07" y2="19.07"/>',
    bookOpen: '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>',
    gradCap: '<path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/>',
    play: '<polygon points="5 3 19 12 5 21 5 3"/>',
    arrowRight: '<line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>',
    arrowUp: '<line x1="12" y1="19" x2="12" y2="5"/><polyline points="5 12 12 5 19 12"/>',
    arrowDown: '<line x1="12" y1="5" x2="12" y2="19"/><polyline points="19 12 12 19 5 12"/>',
    fileText: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/>',
    lightbulb: '<path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/>',
    plus: '<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>',
    x: '<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>',
    copy: '<rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
    trash: '<polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
    alert: '<circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>',
    shieldCheck: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>',
    calendar: '<rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>',
    share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/>',
  };

  function svgIcon(name, size = 16, extraClass = '') {
    return `<svg class="ui-icon ${extraClass}" viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ''}</svg>`;
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getInitials(name) {
    const parts = String(name || '').trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return 'ST';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  function showToast(msg, duration = 2800) {
    const el = $('#toast');
    el.textContent = msg;
    el.classList.remove('hidden');
    clearTimeout(el._t);
    el._t = setTimeout(() => el.classList.add('hidden'), duration);
  }

  function toggleColorMode() {
    const current = document.documentElement.getAttribute('data-theme') || 'dark';
    const next = current === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    document.documentElement.style.colorScheme = next;
    try { localStorage.setItem('kuis_theme', next); } catch {}
    if (state.config?.themeColor) applyTheme(state.config.themeColor);
  }

  function applyTheme(hex) {
    const isLight = document.documentElement.getAttribute('data-theme') === 'light';
    const fallback = isLight ? '#0071e3' : '#0a84ff';
    const color = /^#[0-9a-fA-F]{6}$/.test(hex || '') ? hex : fallback;
    const root = document.documentElement;
    root.style.setProperty('--accent', color);
    root.style.setProperty('--accent-dark', shadeHex(color, -18));
    root.style.setProperty('--accent-soft', hexToRgba(color, isLight ? 0.1 : 0.16));
    root.style.setProperty('--accent-border', hexToRgba(color, isLight ? 0.28 : 0.35));
  }

  function shadeHex(hex, percent) {
    const num = parseInt(hex.slice(1), 16);
    const r = Math.max(0, Math.min(255, ((num >> 16) & 0xff) + percent));
    const g = Math.max(0, Math.min(255, ((num >> 8) & 0xff) + percent));
    const b = Math.max(0, Math.min(255, (num & 0xff) + percent));
    return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
  }

  function hexToRgba(hex, alpha) {
    const num = parseInt(hex.slice(1), 16);
    return `rgba(${(num >> 16) & 0xff}, ${(num >> 8) & 0xff}, ${num & 0xff}, ${alpha})`;
  }

  function getParticipantKey(p) {
    const nik = String(p.nik || '').trim();
    if (nik && nik !== '0' && nik !== '-') return `nik:${nik}`;
    return `name:${String(p.nama || '').trim().toLowerCase()}|${String(p.store || '').trim().toLowerCase()}`;
  }

  function getGlobalAdminPin() {
    for (const s of state.sessions) {
      if (s.config && s.config.adminPin) return String(s.config.adminPin);
    }
    return '1234';
  }

  function getActiveSession() {
    let found = state.sessions.find((s) => s.id === state.activeSessionId);
    if (!found && state.sessions.length) {
      found = state.sessions[0];
      state.activeSessionId = found.id;
    }
    return found;
  }

  function bindActiveSessionRefs() {
    const sess = getActiveSession();
    if (!sess) return;
    sess.config = { ...DEFAULT_CONFIG, ...(sess.config || {}), gasUrl: EMBEDDED_GAS_URL };
    sess.questions = Array.isArray(sess.questions) ? sess.questions : [];
    state.config = sess.config;
    state.questions = sess.questions;
  }

  function loadLocalStore() {
    try {
      let sessions = JSON.parse(localStorage.getItem(LS_KEYS.SESSIONS) || 'null');
      let subs = JSON.parse(localStorage.getItem(LS_KEYS.SUBMISSIONS) || 'null');

      if (!Array.isArray(sessions) || !sessions.length) {
        const legCfg = JSON.parse(localStorage.getItem(LS_KEYS.LEGACY_CONFIG) || 'null');
        const legQs = JSON.parse(localStorage.getItem(LS_KEYS.LEGACY_QUESTIONS) || 'null');
        const legSubs = JSON.parse(localStorage.getItem(LS_KEYS.LEGACY_SUBS) || '[]');
        sessions = [
          {
            id: 'sess-default',
            date: todayIso(),
            config: { ...DEFAULT_CONFIG, ...(legCfg || {}), gasUrl: EMBEDDED_GAS_URL },
            questions: Array.isArray(legQs) && legQs.length ? legQs : JSON.parse(JSON.stringify(DEFAULT_QUESTIONS)),
            createdAt: new Date().toISOString(),
          },
        ];
        if (!Array.isArray(subs)) {
          subs = (legSubs || []).map((s) => ({
            ...s,
            sessionId: s.sessionId || 'sess-default',
            sessionDate: s.sessionDate || todayIso(),
            sessionTitle: s.sessionTitle || sessions[0].config.title,
          }));
        }
      }

      state.sessions = sessions;
      state.submissions = Array.isArray(subs) ? subs : [];

      const params = new URLSearchParams(window.location.search);
      const urlSessId = params.get('session');
      const savedSessId = localStorage.getItem(LS_KEYS.ACTIVE_SESSION);
      if (urlSessId && state.sessions.some((s) => s.id === urlSessId)) {
        state.activeSessionId = urlSessId;
      } else if (savedSessId && state.sessions.some((s) => s.id === savedSessId)) {
        state.activeSessionId = savedSessId;
      } else {
        state.activeSessionId = state.sessions[0].id;
      }
      bindActiveSessionRefs();
    } catch {
      state.sessions = [
        {
          id: 'sess-default',
          date: todayIso(),
          config: { ...DEFAULT_CONFIG },
          questions: JSON.parse(JSON.stringify(DEFAULT_QUESTIONS)),
          createdAt: new Date().toISOString(),
        },
      ];
      state.activeSessionId = 'sess-default';
      state.submissions = [];
      bindActiveSessionRefs();
    }
  }

  function saveLocalStore() {
    try {
      localStorage.setItem(LS_KEYS.SESSIONS, JSON.stringify(state.sessions));
      localStorage.setItem(LS_KEYS.ACTIVE_SESSION, state.activeSessionId);
      localStorage.setItem(LS_KEYS.SUBMISSIONS, JSON.stringify(state.submissions));
    } catch {}
  }

  async function gasPost(payload) {
    const url = EMBEDDED_GAS_URL;
    if (!url) return null;
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload),
    });
    return res.json();
  }

  async function loadParticipantsData() {
    try {
      const res = await fetch('./data/participants.json', { cache: 'no-store' });
      const list = await res.json();
      const recapOnly = list.filter((p) => String(p.source || '').toLowerCase().includes('recap'));
      state.participants = (recapOnly.length ? recapOnly : list).map((p) => ({
        ...p,
        participantKey: getParticipantKey(p),
      }));
    } catch (err) {
      console.error('Gagal memuat participants.json lokal:', err);
    }
  }

  async function syncFromCloud(silent = true) {
    const url = EMBEDDED_GAS_URL;
    if (!url) return;
    try {
      const [initRes, recapRes] = await Promise.all([
        fetch(`${url}?action=init`),
        fetch(`${url}?action=recap`),
      ]);
      const data = await initRes.json();
      const recapData = await recapRes.json();

      if (data.ok) {
        if (Array.isArray(data.sessions) && data.sessions.length) {
          state.sessions = data.sessions.map((s) => ({
            ...s,
            config: { ...DEFAULT_CONFIG, ...(s.config || {}), gasUrl: url },
          }));
          const params = new URLSearchParams(window.location.search);
          const urlSessId = params.get('session');
          if (urlSessId && state.sessions.some((s) => s.id === urlSessId)) {
            state.activeSessionId = urlSessId;
          } else if (!state.sessions.some((s) => s.id === state.activeSessionId)) {
            state.activeSessionId = state.sessions[0].id;
          }
          bindActiveSessionRefs();
        }
        if (Array.isArray(data.submissions)) {
          state.submissions = data.submissions.map((s) => ({
            ...s,
            sessionId: s.sessionId || 'sess-default',
          }));
        }
      }

      if (recapData.ok && Array.isArray(recapData.participants) && recapData.participants.length) {
        state.participants = recapData.participants.map((p) => ({
          ...p,
          participantKey: getParticipantKey(p),
        }));
      }

      saveLocalStore();
      renderSessionBar();
      applyHeaderUI();
      if (!silent) showToast(`Sinkronisasi berhasil (${state.sessions.length} sesi kuis, ${state.participants.length} staff)!`);
    } catch (err) {
      if (!silent) showToast('Gagal terhubung ke Apps Script: ' + err.message);
    }
  }

  function injectSessionBarUI() {
    const p = new URLSearchParams(window.location.search);
    if (document.body.classList.contains('student-only') || p.get('mode') === 'staff' || p.get('mode') === 'student') {
      document.querySelector('#session-manager-bar')?.remove();
      return;
    }
    if ($('#session-manager-bar')) return;
    const tabsNav =
      document.querySelector('.tabs-nav, .nav-tabs, [role="tablist"], nav.tabs, #tabs-nav, .tab-bar') ||
      document.querySelector('#tab-form')?.parentElement ||
      document.querySelector('main') ||
      document.body;
    if (!tabsNav) return;

    const bar = document.createElement('section');
    bar.id = 'session-manager-bar';
    bar.className = 'session-bar-wrap';
    bar.innerHTML = `
      <div class="session-bar-inner">
        <div class="session-bar-left">
          <span class="session-bar-label">${svgIcon('calendar', 15)} <span>Sesi &amp; Tanggal Kuis:</span></span>
          <select id="session-selector" class="std-input session-select" aria-label="Pilih Sesi Kuis"></select>
          <span id="session-date-pill" class="badge badge-muted"></span>
        </div>
        <div class="session-bar-right admin-only-controls">
          <button type="button" class="btn btn-glass btn-xs" id="btn-share-session">${svgIcon('share', 14)}<span>Share Sesi Ini</span></button>
          <button type="button" class="btn btn-accent btn-xs" id="btn-open-new-session">${svgIcon('plus', 14)}<span>Buat Sesi Tanggal Baru</span></button>
        </div>
      </div>
    `;
    const formPanel = document.querySelector('#tab-form');
    if (formPanel && formPanel.parentNode) {
      formPanel.parentNode.insertBefore(bar, formPanel);
    } else if (tabsNav.nextSibling && tabsNav.parentNode) {
      tabsNav.parentNode.insertBefore(bar, tabsNav.nextSibling);
    } else {
      tabsNav.prepend(bar);
    }

    const modal = document.createElement('div');
    modal.id = 'new-session-modal';
    modal.className = 'modal-backdrop hidden';
    modal.innerHTML = `
      <div class="modal-card" style="max-width:480px;">
        <h3 style="margin:0 0 6px;">Buat Sesi Kuis Baru</h3>
        <p style="margin:0 0 14px;font-size:13.5px;color:var(--text-muted);">
          Setiap sesi memiliki tanggal, materi soal, pengaturan waktu, dan link share sendiri. Sesi tanggal sebelumnya tetap tersimpan.
        </p>
        <div class="input-group" style="margin-bottom:12px;">
          <label for="new-sess-date">Tanggal Pelaksanaan Kuis</label>
          <input type="date" id="new-sess-date" class="std-input" />
        </div>
        <div class="input-group" style="margin-bottom:12px;">
          <label for="new-sess-title">Judul / Materi Kuis</label>
          <input type="text" id="new-sess-title" class="std-input" placeholder="Misal: Kuis Product Knowledge iPhone 17 &amp; Promo" />
        </div>
        <div class="input-group" style="margin-bottom:16px;">
          <label for="new-sess-template">Template Soal Awal</label>
          <select id="new-sess-template" class="std-input">
            <option value="empty">Kosong (Mulai buat soal baru dari awal)</option>
            <option value="clone">Salin soal &amp; aturan dari sesi yang sedang aktif</option>
          </select>
        </div>
        <div style="display:flex;justify-content:flex-end;gap:8px;">
          <button type="button" class="btn btn-ghost" id="btn-cancel-new-session">Batal</button>
          <button type="button" class="btn btn-accent" id="btn-confirm-new-session">Buat &amp; Buka Sesi</button>
        </div>
      </div>
    `;
    document.body.appendChild(modal);

    const settingsHeader = $('#tab-settings .panel-header-row > div:last-child');
    if (settingsHeader && !$('#btn-delete-session')) {
      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.id = 'btn-delete-session';
      delBtn.className = 'btn btn-danger-outline';
      delBtn.style.marginRight = '8px';
      delBtn.innerHTML = `${svgIcon('trash', 15)}<span>Hapus Sesi Ini</span>`;
      settingsHeader.insertBefore(delBtn, settingsHeader.firstChild);
    }

    const titleInputGroup = $('#set-title')?.closest('.input-group');
    if (titleInputGroup && !$('#set-sessionDate')) {
      const dateDiv = document.createElement('div');
      dateDiv.className = 'input-group';
      dateDiv.innerHTML = `
        <label for="set-sessionDate">Tanggal Pelaksanaan Sesi Ini</label>
        <input type="date" id="set-sessionDate" class="std-input" />
      `;
      titleInputGroup.parentNode.insertBefore(dateDiv, titleInputGroup);
    }
  }

  function renderSessionBar() {
    const sel = $('#session-selector');
    const pill = $('#session-date-pill');
    if (!sel) return;

    const sorted = [...state.sessions].sort((a, b) => (b.date || '').localeCompare(a.date || ''));
    sel.innerHTML = sorted
      .map(
        (s) =>
          `<option value="${escapeHtml(s.id)}" ${s.id === state.activeSessionId ? 'selected' : ''}>${escapeHtml(formatDateId(s.date))} — ${escapeHtml(s.config?.title || 'Kuis Tanpa Judul')}</option>`
      )
      .join('');

    const active = getActiveSession();
    if (pill && active) {
      pill.textContent = `${formatDateId(active.date)} • ${(active.questions || []).length} Soal`;
    }
  }

  function getSessionShareUrl(sessionId) {
    const base = `${window.location.origin}${window.location.pathname}`;
    return `${base}?mode=staff&session=${encodeURIComponent(sessionId)}`;
  }

  function copySessionShareLink(sessionId = state.activeSessionId) {
    const sess = state.sessions.find((s) => s.id === sessionId) || getActiveSession();
    const url = getSessionShareUrl(sess.id);
    const label = `${formatDateId(sess.date)} (${sess.config?.title || 'Kuis'})`;
    navigator.clipboard?.writeText(url).then(
      () => showToast(`Link sesi "${label}" berhasil disalin!`),
      () => showToast('Salin link ini: ' + url)
    );
  }

  function switchActiveSession(nextId) {
    if (nextId === state.activeSessionId) return;
    if (state.activeAttempt) {
      if (!confirm('Anda sedang mengerjakan kuis. Pindah sesi akan membatalkan sesi aktif. Lanjutkan?')) {
        renderSessionBar();
        return;
      }
      stopActiveAttempt();
    }
    state.activeSessionId = nextId;
    bindActiveSessionRefs();
    saveLocalStore();
    renderSessionBar();
    applyHeaderUI();
    renderQuizModePills();

    $('#result-card').classList.add('hidden');
    if (state.selectedParticipant) refreshParticipantStatus();
    if (state.activeTab === 'builder') renderBuilder();
    if (state.activeTab === 'settings') renderSettingsForm();
    if (state.activeTab === 'results') renderResultsView();
  }

  async function createNewSession() {
    const dateVal = $('#new-sess-date').value || todayIso();
    const titleVal = $('#new-sess-title').value.trim();
    const tplVal = $('#new-sess-template').value;

    if (!titleVal) {
      showToast('Masukkan judul atau materi kuis terlebih dahulu.');
      $('#new-sess-title').focus();
      return;
    }

    const current = getActiveSession();
    const newId = 'sess-' + dateVal.replace(/-/g, '') + '-' + Math.random().toString(36).slice(2, 6);
    const baseCfg = tplVal === 'clone' && current ? JSON.parse(JSON.stringify(current.config)) : { ...DEFAULT_CONFIG };
    baseCfg.title = titleVal;
    baseCfg.adminPin = getGlobalAdminPin();
    baseCfg.gasUrl = EMBEDDED_GAS_URL;

    const baseQs =
      tplVal === 'clone' && current
        ? JSON.parse(JSON.stringify(current.questions || []))
        : [];

    const newSession = {
      id: newId,
      date: dateVal,
      config: baseCfg,
      questions: baseQs,
      createdAt: new Date().toISOString(),
    };

    state.sessions.unshift(newSession);
    state.activeSessionId = newId;
    bindActiveSessionRefs();
    saveLocalStore();

    $('#new-session-modal').classList.add('hidden');
    renderSessionBar();
    applyHeaderUI();
    renderQuizModePills();

    await gasPost({ action: 'saveSession', session: newSession }).catch(() => {});
    showToast(`Sesi "${formatDateId(dateVal)} — ${titleVal}" dibuat!`);
    switchTab('builder');
  }

  async function deleteActiveSession() {
    if (state.sessions.length <= 1) {
      showToast('Minimal harus ada 1 sesi kuis yang tersimpan.');
      return;
    }
    const active = getActiveSession();
    if (!confirm(`Hapus sesi "${formatDateId(active.date)} — ${active.config.title}"? Soal di sesi ini akan ikut terhapus.`)) return;

    const deletedId = active.id;
    state.sessions = state.sessions.filter((s) => s.id !== deletedId);
    state.activeSessionId = state.sessions[0].id;
    bindActiveSessionRefs();
    saveLocalStore();

    renderSessionBar();
    applyHeaderUI();
    renderSettingsForm();
    await gasPost({ action: 'deleteSession', id: deletedId }).catch(() => {});
    showToast('Sesi kuis berhasil dihapus.');
  }

  function applyHeaderUI() {
    const cfg = state.config;
    const sess = getActiveSession();
    applyTheme(cfg.themeColor);
    document.title = cfg.title;
    $('#topbar-title').textContent = cfg.title;
    $('#form-title').textContent = `${cfg.title}${sess?.date ? ` (${formatDateId(sess.date)})` : ''}`;
    $('#form-description').textContent = cfg.description;
    renderFormHeaderChips();
  }

  async function init() {
    const params = new URLSearchParams(window.location.search);
    const isStaffMode = params.get('mode') === 'student' || params.get('mode') === 'staff';
    if (isStaffMode) {
      document.body.classList.add('student-only');
      document.querySelector('#session-manager-bar')?.remove();
    }
    if (params.get('quiz') === 'post') state.quizType = 'post';

    injectSessionBarUI();
    loadLocalStore();
    renderSessionBar();
    bindEvents();
    applyHeaderUI();
    renderQuizModePills();

    await loadParticipantsData();
    await syncFromCloud(true);
    renderFormHeaderChips();
  }

  function getQuestionsForType(type) {
    return state.questions.filter((q) => q.target === 'both' || q.target === type);
  }

  function renderQuizModePills() {
    $$('.mode-pill').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.quizType === state.quizType);
    });
    renderFormHeaderChips();
  }

  function renderFormHeaderChips() {
    const cfg = state.config;
    const sess = getActiveSession();
    if (!cfg) return;
    const isPre = state.quizType === 'pre';
    const count = getQuestionsForType(state.quizType).length;
    $('#form-question-count').textContent = `${count} Pertanyaan`;

    const chips = [];
    if (sess?.date) {
      chips.push({ icon: 'calendar', text: `Tanggal: ${formatDateId(sess.date)}` });
    }
    if (cfg.timerEnabled) {
      const mins = isPre ? cfg.preTestDurationMinutes : cfg.postTestDurationMinutes;
      chips.push({ icon: 'clock', text: `Waktu: ${mins} Menit` });
    } else {
      chips.push({ icon: 'clock', text: 'Tanpa Batas Waktu' });
    }
    if (cfg.requirePreTestForPostTest) {
      chips.push({ icon: 'lock', text: 'Wajib Pre-Test sebelum Post-Test' });
    }
    chips.push({ icon: 'target', text: `KKM: ${cfg.passingScore}%` });

    $('#form-info-chips').innerHTML = chips
      .map((c) => `<span class="info-chip">${svgIcon(c.icon, 14)}${escapeHtml(c.text)}</span>`)
      .join('');
  }

  function bindEvents() {
    $$('.tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    });

    $('#btn-theme-toggle')?.addEventListener('click', toggleColorMode);

    $('#btn-copy-student-link').addEventListener('click', () => copySessionShareLink());
    $('#btn-share-session')?.addEventListener('click', () => copySessionShareLink());

    $('#session-selector')?.addEventListener('change', (e) => {
      switchActiveSession(e.target.value);
    });

    $('#btn-open-new-session')?.addEventListener('click', () => {
      if (!state.adminVerified && state.adminPin !== getGlobalAdminPin()) {
        state.pendingAdminTab = '__new_session__';
        $('#pin-input').value = '';
        $('#pin-error').classList.add('hidden');
        $('#pin-modal').classList.remove('hidden');
        setTimeout(() => $('#pin-input').focus(), 50);
        return;
      }
      $('#new-sess-date').value = todayIso();
      $('#new-sess-title').value = '';
      $('#new-session-modal').classList.remove('hidden');
      setTimeout(() => $('#new-sess-title').focus(), 50);
    });

    $('#btn-cancel-new-session')?.addEventListener('click', () => {
      $('#new-session-modal').classList.add('hidden');
    });
    $('#btn-confirm-new-session')?.addEventListener('click', createNewSession);
    $('#btn-delete-session')?.addEventListener('click', deleteActiveSession);

    $$('.mode-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextType = btn.dataset.quizType;
        if (nextType === state.quizType) return;
        if (state.activeAttempt) {
          if (!confirm('Anda sedang mengerjakan kuis. Yakin ingin keluar dari sesi saat ini?')) return;
          stopActiveAttempt();
        }
        state.quizType = nextType;
        $('#result-card').classList.add('hidden');
        renderQuizModePills();
        if (state.selectedParticipant) refreshParticipantStatus();
      });
    });

    const searchInput = $('#name-search-input');
    searchInput.addEventListener('input', () => {
      const val = searchInput.value.trim();
      $('#btn-clear-participant').classList.toggle('hidden', !val);
      clearTimeout(state.searchDebounce);
      if (!val) {
        hideSuggestDropdown();
        return;
      }
      state.searchDebounce = setTimeout(() => searchLocalParticipants(val), 60);
    });

    searchInput.addEventListener('keydown', (e) => {
      const dd = $('#suggest-dropdown');
      if (dd.classList.contains('hidden') || !state.suggestResults.length) return;
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        state.suggestIndex = Math.min(state.suggestResults.length - 1, state.suggestIndex + 1);
        highlightSuggestItem();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        state.suggestIndex = Math.max(0, state.suggestIndex - 1);
        highlightSuggestItem();
      } else if (e.key === 'Enter') {
        if (state.suggestIndex >= 0 && state.suggestResults[state.suggestIndex]) {
          e.preventDefault();
          selectParticipant(state.suggestResults[state.suggestIndex]);
        }
      } else if (e.key === 'Escape') {
        hideSuggestDropdown();
      }
    });

    document.addEventListener('click', (e) => {
      if (!e.target.closest('#autocomplete-wrap')) hideSuggestDropdown();
    });

    $('#btn-clear-participant').addEventListener('click', clearSelectedParticipant);
    $('#btn-change-name').addEventListener('click', clearSelectedParticipant);

    $('#quiz-form').addEventListener('submit', (e) => {
      e.preventDefault();
      submitQuiz(false);
    });

    $('#quiz-form').addEventListener('input', updateProgressTracker);
    $('#quiz-form').addEventListener('change', updateProgressTracker);

    $('#btn-reset-answers').addEventListener('click', () => {
      if (confirm('Kosongkan semua jawaban yang sudah dipilih?')) {
        $('#quiz-form').reset();
        $$('.question-card.has-error').forEach((c) => c.classList.remove('has-error'));
        $$('.q-error-msg').forEach((m) => m.remove());
        updateProgressTracker();
      }
    });

    $('#btn-pin-cancel').addEventListener('click', () => {
      $('#pin-modal').classList.add('hidden');
      state.pendingAdminTab = null;
    });
    $('#btn-pin-submit').addEventListener('click', verifyAdminPin);
    $('#pin-input').addEventListener('keydown', (e) => {
      if (e.key === 'Enter') verifyAdminPin();
    });

    $('#btn-add-question').addEventListener('click', addNewQuestion);
    $('#btn-add-question-bottom').addEventListener('click', addNewQuestion);
    $('#btn-save-questions').addEventListener('click', saveBuilderQuestions);
    $('#btn-save-questions-inline').addEventListener('click', saveBuilderQuestions);

    $('#btn-save-settings').addEventListener('click', saveSettings);
    $('#btn-sync-sheet').addEventListener('click', async () => {
      const btn = $('#btn-sync-sheet');
      const prev = btn.innerHTML;
      btn.disabled = true;
      btn.textContent = 'Menyinkronkan...';
      await syncFromCloud(false);
      $('#sync-status-desc').textContent = `Terhubung ke Pemadanan Server.`;
      btn.disabled = false;
      btn.innerHTML = prev;
    });

    $$('.swatch').forEach((btn) => {
      btn.addEventListener('click', () => {
        $$('.swatch').forEach((s) => s.classList.remove('active'));
        btn.classList.add('active');
        applyTheme(btn.dataset.color);
      });
    });

    $('#btn-refresh-results').addEventListener('click', async () => {
      await syncFromCloud(false);
      renderResultsView();
    });
    const exportToggle = $('#btn-export-toggle');
    const exportModal = $('#export-popup-modal');
    const closeExportModal = () => {
      exportModal?.classList.add('hidden');
      exportToggle?.setAttribute('aria-expanded', 'false');
    };
    exportToggle?.addEventListener('click', (e) => {
      e.stopPropagation();
      if (!exportModal) return;
      exportModal.classList.remove('hidden');
      exportToggle.setAttribute('aria-expanded', 'true');
    });
    $('#btn-close-export-popup')?.addEventListener('click', closeExportModal);
    exportModal?.addEventListener('click', (e) => {
      if (e.target === exportModal) closeExportModal();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && exportModal && !exportModal.classList.contains('hidden')) {
        closeExportModal();
      }
    });
    $('#btn-export-xlsx')?.addEventListener('click', () => {
      closeExportModal();
      exportResultsXlsx();
    });
    $('#btn-export-csv')?.addEventListener('click', () => {
      closeExportModal();
      exportResultsCsv();
    });
    $('#btn-clear-results').addEventListener('click', clearAllResults);
    $('#results-filter-q').addEventListener('input', renderResultsTable);
    $('#results-filter-status').addEventListener('change', renderResultsTable);
    $('#results-filter-trainer').addEventListener('change', renderResultsTable);

    $('#btn-detail-close').addEventListener('click', () => $('#detail-modal').classList.add('hidden'));
    $('#detail-modal').addEventListener('click', (e) => {
      if (e.target.id === 'detail-modal') $('#detail-modal').classList.add('hidden');
    });
}

  async function switchTab(tab) {
    const activePin = getGlobalAdminPin();
    if (tab !== 'form' && !state.adminVerified) {
      if (state.adminPin && state.adminPin === activePin) {
        state.adminVerified = true;
      } else {
        state.pendingAdminTab = tab;
        $('#pin-input').value = '';
        $('#pin-error').classList.add('hidden');
        $('#pin-modal').classList.remove('hidden');
        setTimeout(() => $('#pin-input').focus(), 50);
        return;
      }
    }

    state.activeTab = tab;
    $$('.tab-btn').forEach((b) => b.classList.toggle('active', b.dataset.tab === tab));
    $$('.tab-panel').forEach((p) => p.classList.toggle('active', p.id === `tab-${tab}`));

    if (tab === 'form') {
      applyHeaderUI();
      if (state.selectedParticipant && !state.activeAttempt) refreshParticipantStatus();
    } else if (tab === 'builder') {
      renderBuilder();
    } else if (tab === 'settings') {
      renderSettingsForm();
    } else if (tab === 'results') {
      await syncFromCloud(true);
      renderResultsView();
    }
  }

  function verifyAdminPin() {
    const pin = $('#pin-input').value.trim();
    const activePin = getGlobalAdminPin();
    if (pin === activePin) {
      state.adminPin = pin;
      state.adminVerified = true;
      sessionStorage.setItem('kuis_admin_pin', pin);
      $('#pin-modal').classList.add('hidden');
      const target = state.pendingAdminTab || 'builder';
      state.pendingAdminTab = null;
      if (target === '__new_session__') {
        $('#new-sess-date').value = todayIso();
        $('#new-sess-title').value = '';
        $('#new-session-modal').classList.remove('hidden');
        setTimeout(() => $('#new-sess-title').focus(), 50);
      } else {
        switchTab(target);
      }
    } else {
      $('#pin-error').classList.remove('hidden');
    }
  }

  function searchLocalParticipants(query) {
    const q = query.toLowerCase();
    const scored = [];
    for (const p of state.participants) {
      const namaLower = (p.nama || '').toLowerCase();
      const nikLower = (p.nik || '').toLowerCase();
      const storeLower = (p.store || '').toLowerCase();
      let rank = 99;
      if (namaLower.startsWith(q)) rank = 0;
      else if (namaLower.split(/\s+/).some((w) => w.startsWith(q))) rank = 1;
      else if (namaLower.includes(q)) rank = 2;
      else if (nikLower.includes(q)) rank = 3;
      else if (storeLower.includes(q)) rank = 4;
      if (rank < 99) scored.push({ rank, p });
    }
    scored.sort((a, b) => a.rank - b.rank || a.p.nama.localeCompare(b.p.nama));
    state.suggestResults = scored.slice(0, 15).map((s) => s.p);
    state.suggestIndex = state.suggestResults.length ? 0 : -1;
    renderSuggestDropdown(query);
  }

  function highlightMatch(text, query) {
    const safe = escapeHtml(text);
    const q = query.trim();
    if (!q) return safe;
    const escapedQ = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return safe.replace(new RegExp(`(${escapedQ})`, 'ig'), '<mark>$1</mark>');
  }

  function renderSuggestDropdown(query) {
    const dd = $('#suggest-dropdown');
    if (!state.suggestResults.length) {
      dd.innerHTML = `<div class="suggest-empty">Nama "<strong>${escapeHtml(query)}</strong>" tidak ditemukan di data Recap staff.</div>`;
      dd.classList.remove('hidden');
      return;
    }

    dd.innerHTML = state.suggestResults
      .map(
        (p, idx) => `
          <div class="suggest-item ${idx === state.suggestIndex ? 'active' : ''}" data-idx="${idx}" role="option">
            <div class="suggest-top">
              <span class="suggest-name">${highlightMatch(p.nama, query)}</span>
              <span class="suggest-pos">${escapeHtml(p.positions || 'Staff')}</span>
            </div>
            <div class="suggest-meta">
              NIK: <strong>${escapeHtml(p.nik || '-')}</strong> • ${escapeHtml(p.store || '-')} • ${escapeHtml(p.trainerHo || '-')}
            </div>
          </div>
        `
      )
      .join('');

    dd.querySelectorAll('.suggest-item').forEach((el) => {
      el.addEventListener('click', () => selectParticipant(state.suggestResults[Number(el.dataset.idx)]));
    });
    dd.classList.remove('hidden');
  }

  function highlightSuggestItem() {
    const items = $$('#suggest-dropdown .suggest-item');
    items.forEach((el, i) => {
      el.classList.toggle('active', i === state.suggestIndex);
      if (i === state.suggestIndex) el.scrollIntoView({ block: 'nearest' });
    });
  }

  function hideSuggestDropdown() {
    $('#suggest-dropdown').classList.add('hidden');
  }

  function selectParticipant(p) {
    if (!p) return;
    if (state.activeAttempt) {
      if (!confirm('Mengganti nama staff akan membatalkan sesi kuis aktif. Lanjutkan?')) {
        hideSuggestDropdown();
        return;
      }
      stopActiveAttempt();
    }
    state.selectedParticipant = p;
    $('#name-search-input').value = p.nama;
    $('#name-search-input').readOnly = true;
    $('#btn-clear-participant').classList.remove('hidden');
    hideSuggestDropdown();

    renderAutofillPanel(p);
    $('#result-card').classList.add('hidden');
    refreshParticipantStatus();
  }

  function clearSelectedParticipant() {
    if (state.activeAttempt) {
      if (!confirm('Membatalkan pilihan staff akan menghentikan sesi kuis saat ini. Lanjutkan?')) return;
      stopActiveAttempt();
    }
    state.selectedParticipant = null;
    state.participantStatus = null;
    const input = $('#name-search-input');
    input.value = '';
    input.readOnly = false;
    $('#btn-clear-participant').classList.add('hidden');
    $('#autofill-panel').classList.add('hidden');
    $('#gate-card').classList.add('hidden');
    $('#quiz-form').classList.add('hidden');
    $('#result-card').classList.add('hidden');
    input.focus();
  }

  function renderAutofillPanel(p) {
    $('#autofill-avatar').textContent = getInitials(p.nama);
    $('#autofill-hero-name').textContent = p.nama;
    $('#autofill-source-badge').innerHTML = `${svgIcon('shieldCheck', 13)} <span>Detail Staff</span>`;

    const fields = [
      { label: 'Nama Lengkap', val: p.nama, span2: false },
      { label: 'NIK', val: p.nik || '-', span2: false },
      { label: 'Positions', val: p.positions || '-', span2: false },
      { label: 'Store', val: p.store || '-', span2: true },
      { label: 'Type Store', val: p.typeStore || '-', span2: false },
      { label: 'Work Experience', val: p.workExperience || '-', span2: false },
      { label: 'SEED Registered Email', val: p.seedEmail || '-', span2: true },
      { label: 'Trainer HO', val: p.trainerHo || '-', span2: false },
      { label: 'AM', val: p.am || '-', span2: false },
      { label: 'RH', val: p.rh || '-', span2: false },
      { label: 'Sub Region', val: p.subRegion || '-', span2: false },
      { label: 'Region', val: p.region || '-', span2: true },
    ];

    $('#autofill-grid').innerHTML = fields
      .map(
        (f) => `
        <div class="detail-field ${f.span2 ? 'span-2' : ''}">
          <div class="detail-field-label">${escapeHtml(f.label)}</div>
          <div class="detail-field-val">${escapeHtml(f.val)}</div>
        </div>
      `
      )
      .join('');
    $('#autofill-panel').classList.remove('hidden');
  }

  function checkAvailability(quizType) {
    const cfg = state.config;
    const now = Date.now();
    if (quizType === 'pre') {
      if (!cfg.preTestEnabled) return { open: false, reason: 'Pre-Test pada sesi ini sedang ditutup oleh Trainer.' };
      if (cfg.preTestStartAt && now < new Date(cfg.preTestStartAt).getTime()) return { open: false, reason: 'Pre-Test belum dibuka.' };
      if (cfg.preTestEndAt && now > new Date(cfg.preTestEndAt).getTime()) return { open: false, reason: 'Batas waktu Pre-Test telah berakhir.' };
    } else {
      if (!cfg.postTestEnabled) return { open: false, reason: 'Post-Test pada sesi ini sedang ditutup oleh Trainer.' };
      if (cfg.postTestStartAt && now < new Date(cfg.postTestStartAt).getTime()) return { open: false, reason: 'Post-Test belum dibuka.' };
      if (cfg.postTestEndAt && now > new Date(cfg.postTestEndAt).getTime()) return { open: false, reason: 'Batas waktu Post-Test telah berakhir.' };
    }
    return { open: true, reason: '' };
  }

  function computeParticipantStatus(participantKey) {
    const cfg = state.config;
    const sessId = state.activeSessionId;
    const subs = state.submissions.filter(
      (s) => s.participantKey === participantKey && (s.sessionId || 'sess-default') === sessId
    );
    const preSub = subs.filter((s) => s.quizType === 'pre').sort((a, b) => b.submittedAt.localeCompare(a.submittedAt))[0] || null;
    const postSub = subs.filter((s) => s.quizType === 'post').sort((a, b) => b.submittedAt.localeCompare(a.submittedAt))[0] || null;

    const preAvail = checkAvailability('pre');
    const postAvail = checkAvailability('post');
    const preCompleted = Boolean(preSub);
    const postCompleted = Boolean(postSub);

    const canTakePre = preAvail.open && (!preCompleted || cfg.allowRetakePre);
    const preBlockReason = !preAvail.open
      ? preAvail.reason
      : preCompleted && !cfg.allowRetakePre
        ? 'Anda sudah menyelesaikan Pre-Test pada sesi tanggal ini.'
        : '';

    let canTakePost = true;
    let postBlockReason = '';
    if (!postAvail.open) {
      canTakePost = false;
      postBlockReason = postAvail.reason;
    } else if (cfg.requirePreTestForPostTest && !preCompleted) {
      canTakePost = false;
      postBlockReason = 'Anda belum mengerjakan Pre-Test sesi ini. Selesaikan Pre-Test terlebih dahulu.';
    } else if (postCompleted && !cfg.allowRetakePost) {
      canTakePost = false;
      postBlockReason = 'Anda sudah menyelesaikan Post-Test pada sesi tanggal ini.';
    }

    return {
      preCompleted,
      postCompleted,
      preSummary: preSub,
      postSummary: postSub,
      canTakePre,
      preBlockReason,
      canTakePost,
      postBlockReason,
    };
  }

  function refreshParticipantStatus() {
    if (!state.selectedParticipant) return;
    const status = computeParticipantStatus(state.selectedParticipant.participantKey);
    state.participantStatus = status;
    renderGateCard(status);
  }

  function renderGateCard(status) {
    const card = $('#gate-card');
    const body = $('#gate-card-body');
    const isPre = state.quizType === 'pre';
    const cfg = state.config;
    const canTake = isPre ? status.canTakePre : status.canTakePost;
    const blockReason = isPre ? status.preBlockReason : status.postBlockReason;

    $('#quiz-form').classList.add('hidden');
    card.classList.remove('hidden');

    if (!canTake) {
      const needsPre = !isPre && cfg.requirePreTestForPostTest && !status.preCompleted;
      const alreadyDone = isPre ? status.preCompleted : status.postCompleted;

      if (needsPre) {
        body.innerHTML = `
          <div class="gate-box">
            <div class="gate-banner locked">
              <div class="gate-icon-wrap">${svgIcon('lock', 20)}</div>
              <div>
                <div class="gate-title">Post-Test Terkunci — Wajib Pre-Test Terlebih Dahulu</div>
                <div class="gate-desc">Halo <strong>${escapeHtml(state.selectedParticipant.nama)}</strong>, Anda belum mengerjakan <strong>Pre-Test</strong> untuk sesi ini.</div>
              </div>
            </div>
            <div class="gate-actions">
              <button type="button" class="btn btn-accent" id="btn-go-pretest">${svgIcon('bookOpen', 16)}<span>Kerjakan Pre-Test Sekarang</span>${svgIcon('arrowRight', 16)}</button>
            </div>
          </div>
        `;
        $('#btn-go-pretest').addEventListener('click', () => {
          state.quizType = 'pre';
          renderQuizModePills();
          refreshParticipantStatus();
        });
        return;
      }

      const summary = isPre ? status.preSummary : status.postSummary;
      body.innerHTML = `
        <div class="gate-box">
          <div class="gate-banner ${alreadyDone ? 'done' : 'locked'}">
            <div class="gate-icon-wrap">${svgIcon(alreadyDone ? 'checkCircle' : 'ban', 20)}</div>
            <div>
              <div class="gate-title">${alreadyDone ? `Anda Sudah Menyelesaikan ${isPre ? 'Pre-Test' : 'Post-Test'}` : 'Akses Kuis Ditutup'}</div>
              <div class="gate-desc">${escapeHtml(blockReason)}</div>
              ${
                alreadyDone && summary && cfg.showScoreAfterSubmit
                  ? `<div class="gate-desc" style="margin-top:6px;">Skor tercatat: <strong>${summary.score}/${summary.maxScore} (${summary.percentage}%)</strong></div>`
                  : ''
              }
            </div>
          </div>
          ${
            isPre && status.preCompleted && cfg.postTestEnabled
              ? `<div class="gate-actions"><button type="button" class="btn btn-accent" id="btn-go-posttest">${svgIcon('gradCap', 16)}<span>Lanjut ke Post-Test</span>${svgIcon('arrowRight', 16)}</button></div>`
              : ''
          }
        </div>
      `;
      $('#btn-go-posttest')?.addEventListener('click', () => {
        state.quizType = 'post';
        renderQuizModePills();
        refreshParticipantStatus();
      });
      return;
    }

    const qs = getQuestionsForType(state.quizType);
    if (!qs.length) {
      body.innerHTML = `
        <div class="gate-banner locked">
          <div class="gate-icon-wrap">${svgIcon('fileText', 20)}</div>
          <div>
            <div class="gate-title">Belum Ada Pertanyaan di Sesi Ini</div>
            <div class="gate-desc">Trainer belum menambahkan soal untuk ${isPre ? 'Pre-Test' : 'Post-Test'} pada sesi tanggal ini.</div>
          </div>
        </div>
      `;
      return;
    }

    const durMin = isPre ? cfg.preTestDurationMinutes : cfg.postTestDurationMinutes;
    body.innerHTML = `
      <div class="gate-box">
        <div class="gate-banner ready">
          <div class="gate-icon-wrap">${svgIcon(isPre ? 'bookOpen' : 'gradCap', 20)}</div>
          <div>
            <div class="gate-title">Siap Mengerjakan ${isPre ? 'Pre-Test' : 'Post-Test'}</div>
            <div class="gate-desc">
              Terdapat <strong>${qs.length} pertanyaan</strong>.
              ${cfg.timerEnabled ? `Timer akan berjalan selama <strong>${durMin} menit</strong> setelah Anda menekan tombol mulai.` : 'Tidak ada batas waktu.'}
            </div>
          </div>
        </div>
        <div class="gate-actions">
          <button type="button" class="btn btn-accent btn-lg" id="btn-start-attempt">${svgIcon('play', 16)}<span>Mulai ${isPre ? 'Pre-Test' : 'Post-Test'} Sekarang</span></button>
        </div>
      </div>
    `;
    $('#btn-start-attempt').addEventListener('click', startAttempt);
  }

  function shuffleArray(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function startAttempt() {
    if (!state.selectedParticipant) return;
    const cfg = state.config;
    const durationMin = state.quizType === 'pre' ? Number(cfg.preTestDurationMinutes || 15) : Number(cfg.postTestDurationMinutes || 15);
    const nowMs = Date.now();
    const expiresAt = cfg.timerEnabled && durationMin > 0 ? nowMs + durationMin * 60 * 1000 : null;

    let qs = JSON.parse(JSON.stringify(getQuestionsForType(state.quizType)));
    if (cfg.shuffleQuestions) qs = shuffleArray(qs);
    if (cfg.shuffleOptions) {
      qs = qs.map((q) => ({
        ...q,
        options: q.type === 'multiple_choice' || q.type === 'checkbox' ? shuffleArray(q.options) : q.options,
      }));
    }

    state.activeAttempt = {
      session: { id: 'attempt-' + nowMs, startedAt: nowMs, expiresAt, timerEnabled: cfg.timerEnabled && durationMin > 0, autoSubmitOnTimeout: cfg.autoSubmitOnTimeout },
      questions: qs,
    };

    $('#gate-card').classList.add('hidden');
    $('#result-card').classList.add('hidden');
    renderStudentQuestions(qs);
    $('#quiz-form').classList.remove('hidden');
    updateProgressTracker();

    if (state.activeAttempt.session.timerEnabled) {
      startTimer(state.activeAttempt.session);
    } else {
      $('#timer-bar').classList.remove('hidden', 'warning', 'critical');
      $('#timer-quiz-badge').textContent = state.quizType === 'pre' ? 'PRE-TEST' : 'POST-TEST';
      $('#timer-participant-name').textContent = state.selectedParticipant?.nama || '';
      $('#timer-clock').classList.add('hidden');
    }
    $('#quiz-form').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function updateProgressTracker() {
    if (!state.activeAttempt) return;
    const qs = state.activeAttempt.questions;
    let answeredCount = 0;
    for (const q of qs) {
      const card = document.querySelector(`.question-card[data-qid="${CSS.escape(q.id)}"]`);
      if (!card) continue;
      if (q.type === 'multiple_choice' || q.type === 'true_false') {
        if (card.querySelector(`input[name="q_${CSS.escape(q.id)}"]:checked`)) answeredCount++;
      } else if (q.type === 'checkbox') {
        if (card.querySelectorAll(`input[name="q_${CSS.escape(q.id)}"]:checked`).length > 0) answeredCount++;
      } else {
        const inp = card.querySelector(`input[name="q_${CSS.escape(q.id)}"]`);
        if (inp && inp.value.trim()) answeredCount++;
      }
    }
    const pct = qs.length ? Math.round((answeredCount / qs.length) * 100) : 0;
    $('#timer-progress-text').textContent = `${answeredCount} / ${qs.length} terjawab`;
    $('#timer-progress-fill').style.width = `${pct}%`;
  }

  function stopActiveAttempt() {
    clearInterval(state.timerInterval);
    state.timerInterval = null;
    state.activeAttempt = null;
    $('#timer-bar').classList.add('hidden');
    $('#timer-bar').classList.remove('warning', 'critical');
    $('#timer-clock').classList.remove('hidden');
    $('#quiz-form').classList.add('hidden');
  }

  function startTimer(session) {
    clearInterval(state.timerInterval);
    const bar = $('#timer-bar');
    const disp = $('#timer-display');
    $('#timer-quiz-badge').textContent = state.quizType === 'pre' ? 'PRE-TEST' : 'POST-TEST';
    $('#timer-participant-name').textContent = state.selectedParticipant?.nama || '';
    $('#timer-clock').classList.remove('hidden');
    bar.classList.remove('hidden', 'warning', 'critical');

    const tick = () => {
      const remainingMs = Math.max(0, session.expiresAt - Date.now());
      const totalSec = Math.ceil(remainingMs / 1000);
      const mins = Math.floor(totalSec / 60);
      const secs = totalSec % 60;
      disp.textContent = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
      bar.classList.toggle('warning', totalSec <= 120 && totalSec > 60);
      bar.classList.toggle('critical', totalSec <= 60);

      if (remainingMs <= 0) {
        clearInterval(state.timerInterval);
        state.timerInterval = null;
        if (session.autoSubmitOnTimeout && !state.submitting) {
          showToast('Waktu habis! Jawaban dikirim otomatis.');
          submitQuiz(true);
        }
      }
    };
    tick();
    state.timerInterval = setInterval(tick, 500);
  }

  function renderStudentQuestions(questions) {
    $('#questions-render-list').innerHTML = questions
      .map((q, idx) => {
        let inputHtml = '';
        if (q.type === 'multiple_choice' || q.type === 'true_false') {
          inputHtml = `<div class="q-options">${q.options
            .map((opt) => `<label class="q-option-label"><input type="radio" name="q_${escapeHtml(q.id)}" value="${escapeHtml(opt.id)}" /><span>${escapeHtml(opt.text)}</span></label>`)
            .join('')}</div>`;
        } else if (q.type === 'checkbox') {
          inputHtml = `<div class="q-options">${q.options
            .map((opt) => `<label class="q-option-label"><input type="checkbox" name="q_${escapeHtml(q.id)}" value="${escapeHtml(opt.id)}" /><span>${escapeHtml(opt.text)}</span></label>`)
            .join('')}</div>`;
        } else {
          inputHtml = `<input type="text" class="std-input" name="q_${escapeHtml(q.id)}" placeholder="Tulis jawaban Anda di sini..." />`;
        }
        return `
          <div class="question-card" data-qid="${escapeHtml(q.id)}">
            <div class="q-top-meta">
              <span class="q-num">Pertanyaan ${idx + 1}</span>
              <span class="q-pts">${q.points} Poin</span>
            </div>
            <p class="q-prompt">${escapeHtml(q.prompt)} ${q.required ? '<span class="req">*</span>' : ''}</p>
            ${q.description ? `<p class="q-desc">${escapeHtml(q.description)}</p>` : ''}
            ${inputHtml}
          </div>
        `;
      })
      .join('');
  }

  async function submitQuiz(isAutoTimeout) {
    if (!state.activeAttempt || state.submitting) return;
    const questions = state.activeAttempt.questions;
    const answers = {};
    let firstInvalidCard = null;

    $$('.question-card').forEach((card) => {
      card.classList.remove('has-error');
      card.querySelector('.q-error-msg')?.remove();
    });

    for (const q of questions) {
      const card = document.querySelector(`.question-card[data-qid="${CSS.escape(q.id)}"]`);
      let answered = false;
      if (q.type === 'multiple_choice' || q.type === 'true_false') {
        const checked = card.querySelector(`input[name="q_${CSS.escape(q.id)}"]:checked`);
        if (checked) { answers[q.id] = checked.value; answered = true; }
      } else if (q.type === 'checkbox') {
        const checkedList = Array.from(card.querySelectorAll(`input[name="q_${CSS.escape(q.id)}"]:checked`)).map((el) => el.value);
        if (checkedList.length > 0) { answers[q.id] = checkedList; answered = true; }
      } else {
        const val = card.querySelector(`input[name="q_${CSS.escape(q.id)}"]`)?.value.trim() || '';
        if (val) { answers[q.id] = val; answered = true; }
      }

      if (!isAutoTimeout && q.required && !answered) {
        card.classList.add('has-error');
        const msg = document.createElement('div');
        msg.className = 'q-error-msg';
        msg.innerHTML = `${svgIcon('alert', 14)}<span>Pertanyaan ini wajib diisi.</span>`;
        card.appendChild(msg);
        if (!firstInvalidCard) firstInvalidCard = card;
      }
    }

    if (firstInvalidCard) {
      firstInvalidCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
      showToast('Mohon lengkapi semua pertanyaan wajib.');
      return;
    }

    state.submitting = true;
    const submitBtn = $('#btn-submit-quiz');
    const prevHtml = submitBtn.innerHTML;
    submitBtn.disabled = true;
    submitBtn.textContent = 'Mengirim...';

    try {
      let totalScore = 0;
      let maxScore = 0;
      const breakdown = questions.map((q) => {
        const pts = Number(q.points || 0);
        maxScore += pts;
        const rawAns = answers[q.id];
        let isCorrect = false;
        if (q.type === 'multiple_choice' || q.type === 'true_false') {
          isCorrect = (q.correctAnswers || []).includes(rawAns);
        } else if (q.type === 'checkbox') {
          const sel = Array.isArray(rawAns) ? [...new Set(rawAns)].sort() : [];
          const exp = [...new Set(q.correctAnswers || [])].sort();
          isCorrect = exp.length > 0 && sel.length === exp.length && sel.every((v, i) => v === exp[i]);
        } else {
          const val = String(rawAns || '').trim().toLowerCase();
          isCorrect = (q.correctAnswers || []).length === 0 ? val.length > 0 : q.correctAnswers.some((k) => String(k).trim().toLowerCase() === val);
        }
        const earned = isCorrect ? pts : 0;
        totalScore += earned;
        return {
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
        };
      });

      const percentage = maxScore > 0 ? Math.round((totalScore / maxScore) * 1000) / 10 : 100;
      const passed = percentage >= Number(state.config.passingScore || 75);
      const durationSeconds = Math.max(1, Math.round((Date.now() - state.activeAttempt.session.startedAt) / 1000));
      const activeSess = getActiveSession();

      const submission = {
        id: 'sub-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
        sessionId: activeSess.id,
        sessionDate: activeSess.date || '',
        sessionTitle: activeSess.config?.title || '',
        participantId: state.selectedParticipant.id,
        participantKey: state.selectedParticipant.participantKey,
        participant: state.selectedParticipant,
        quizType: state.quizType,
        score: totalScore,
        maxScore,
        percentage,
        passed,
        durationSeconds,
        submittedAt: new Date().toISOString(),
        breakdown,
      };

      state.submissions.unshift(submission);
      saveLocalStore();
      await gasPost({ action: 'submitQuiz', submission }).catch(() => {});

      stopActiveAttempt();
      state.participantStatus = computeParticipantStatus(state.selectedParticipant.participantKey);
      renderResultCard(submission);
    } finally {
      state.submitting = false;
      submitBtn.disabled = false;
      submitBtn.innerHTML = prevHtml;
    }
  }

  function renderResultCard(sub) {
    const isPre = sub.quizType === 'pre';
    const cfg = state.config;
    const card = $('#result-card');
    const body = $('#result-card-body');

    const scoreHtml = cfg.showScoreAfterSubmit
      ? `
        <div class="score-circle ${sub.passed ? 'passed' : 'failed'}">
          <div class="score-pct">${sub.percentage}%</div>
          <div class="score-raw">${sub.score} / ${sub.maxScore} Poin</div>
        </div>
        <div style="margin-bottom:10px;">
          <span class="badge ${sub.passed ? 'badge-success' : 'badge-warn'}">
            ${svgIcon(sub.passed ? 'checkCircle' : 'alert', 13)}
            <span>${sub.passed ? 'LULUS KKM' : 'PERLU PENINGKATAN'}</span>
          </span>
        </div>
      `
      : '';

    const breakdownHtml =
      cfg.showScoreAfterSubmit && cfg.showCorrectAnswers && sub.breakdown?.length
        ? `<div class="breakdown-list">${sub.breakdown
            .map(
              (b, i) => `
              <div class="breakdown-item ${b.isCorrect ? 'ok' : 'bad'}">
                <div class="breakdown-q">${i + 1}. ${escapeHtml(b.prompt)} (${b.earned}/${b.maxPoints} poin)</div>
                <div class="breakdown-meta">
                  Jawaban Anda: <strong>${escapeHtml(formatAnswerDisplay(b.userAnswer, b.options) || '(Kosong)')}</strong>
                  ${!b.isCorrect ? ` • Kunci: <strong>${escapeHtml(formatAnswerDisplay(b.correctAnswers, b.options) || '-')}</strong>` : ''}
                </div>
                ${b.explanation ? `<div class="breakdown-exp">${svgIcon('lightbulb', 15)}<span>${escapeHtml(b.explanation)}</span></div>` : ''}
              </div>
            `
            )
            .join('')}</div>`
        : '';

    const canGoPost = isPre && cfg.postTestEnabled;
    body.innerHTML = `
      <div class="result-summary">
        ${scoreHtml}
        <h2 style="margin:0 0 6px;">${isPre ? 'Pre-Test' : 'Post-Test'} Berhasil Dikirim</h2>
        <p style="margin:0;color:var(--text-muted);font-size:14px;">
          Terima kasih, <strong>${escapeHtml(sub.participant.nama)}</strong> (${escapeHtml(sub.participant.store || '-')}).
          Durasi pengerjaan: ${formatDuration(sub.durationSeconds)}.
        </p>
        <div style="margin-top:20px;display:flex;justify-content:center;gap:10px;flex-wrap:wrap;">
          ${canGoPost ? `<button type="button" class="btn btn-accent" id="btn-after-pre-go-post">${svgIcon('gradCap', 16)}<span>Lanjut Kerjakan Post-Test</span>${svgIcon('arrowRight', 16)}</button>` : ''}
          <button type="button" class="btn btn-glass" id="btn-done-reset">Selesai / Staff Berikutnya</button>
        </div>
        ${breakdownHtml}
      </div>
    `;

    card.classList.remove('hidden');
    card.scrollIntoView({ behavior: 'smooth', block: 'start' });

    $('#btn-after-pre-go-post')?.addEventListener('click', () => {
      state.quizType = 'post';
      renderQuizModePills();
      card.classList.add('hidden');
      refreshParticipantStatus();
    });
    $('#btn-done-reset').addEventListener('click', clearSelectedParticipant);
  }

  function formatAnswerDisplay(ans, options) {
    if (ans === null || ans === undefined || ans === '') return '';
    const optMap = new Map((options || []).map((o) => [o.id, o.text]));
    if (Array.isArray(ans)) return ans.map((v) => optMap.get(v) || v).join(', ');
    return optMap.get(ans) || String(ans);
  }

  function formatDuration(sec) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return m > 0 ? `${m} menit ${s} detik` : `${s} detik`;
  }

  function markBuilderDirty() {
    state.builderDirty = true;
    $('#builder-unsaved-banner').classList.remove('hidden');
  }

  function addNewQuestion() {
    const id = 'q-' + Date.now();
    state.questions.push({
      id,
      type: 'multiple_choice',
      target: 'both',
      prompt: 'Pertanyaan Baru',
      description: '',
      options: [
        { id: id + '-a', text: 'Pilihan A' },
        { id: id + '-b', text: 'Pilihan B' },
      ],
      correctAnswers: [id + '-a'],
      points: 10,
      required: true,
      explanation: '',
    });
    markBuilderDirty();
    renderBuilder();
  }

  function renderBuilder() {
    const list = $('#builder-list');
    if (!state.questions.length) {
      list.innerHTML = `<div class="panel-card" style="padding:36px;text-align:center;color:var(--text-muted);">Belum ada pertanyaan untuk sesi ini. Klik <strong>Tambah Pertanyaan</strong>.</div>`;
      return;
    }

    list.innerHTML = state.questions
      .map((q, idx) => {
        const isChoice = q.type === 'multiple_choice' || q.type === 'checkbox' || q.type === 'true_false';
        const bodyHtml = isChoice
          ? `
            <div class="builder-options-list">
              ${(q.options || [])
                .map((opt, oIdx) => {
                  const isCorrect = (q.correctAnswers || []).includes(opt.id);
                  const inputType = q.type === 'checkbox' ? 'checkbox' : 'radio';
                  return `
                    <div class="builder-opt-row">
                      <input type="${inputType}" name="correct_${escapeHtml(q.id)}" class="b-correct-toggle" data-qidx="${idx}" data-optid="${escapeHtml(opt.id)}" ${isCorrect ? 'checked' : ''} />
                      <input type="text" class="std-input b-opt-text" data-qidx="${idx}" data-oidx="${oIdx}" value="${escapeHtml(opt.text)}" ${q.type === 'true_false' ? 'readonly' : ''} />
                      ${q.type !== 'true_false' && q.options.length > 2 ? `<button type="button" class="btn btn-ghost btn-xs b-del-opt" data-qidx="${idx}" data-oidx="${oIdx}">${svgIcon('x', 14)}</button>` : ''}
                    </div>
                  `;
                })
                .join('')}
            </div>
            ${q.type !== 'true_false' ? `<button type="button" class="btn btn-ghost btn-xs b-add-opt" data-qidx="${idx}">${svgIcon('plus', 14)}<span>Tambah Pilihan Jawaban</span></button>` : ''}
          `
          : `
            <div class="input-group" style="margin-top:8px;">
              <label>Kata Kunci Jawaban Benar (pisahkan dengan koma)</label>
              <input type="text" class="std-input b-short-keys" data-qidx="${idx}" value="${escapeHtml((q.correctAnswers || []).join(', '))}" />
            </div>
          `;

        return `
          <div class="builder-card" data-qidx="${idx}">
            <div class="builder-card-top">
              <div style="display:flex;flex-direction:column;gap:8px;">
                <input type="text" class="std-input b-prompt" data-qidx="${idx}" value="${escapeHtml(q.prompt)}" style="font-weight:600;font-size:15px;" />
                <input type="text" class="std-input b-desc" data-qidx="${idx}" value="${escapeHtml(q.description || '')}" placeholder="Keterangan tambahan (opsional)..." style="font-size:13px;" />
              </div>
              <span class="badge badge-muted">#${idx + 1}</span>
            </div>
            <div class="builder-controls-row">
              <select class="std-input b-type" data-qidx="${idx}">
                <option value="multiple_choice" ${q.type === 'multiple_choice' ? 'selected' : ''}>Pilihan Ganda (1 Jawaban)</option>
                <option value="checkbox" ${q.type === 'checkbox' ? 'selected' : ''}>Kotak Centang (Banyak Jawaban)</option>
                <option value="true_false" ${q.type === 'true_false' ? 'selected' : ''}>Benar / Salah</option>
                <option value="short_answer" ${q.type === 'short_answer' ? 'selected' : ''}>Jawaban Singkat</option>
              </select>
              <select class="std-input b-target" data-qidx="${idx}">
                <option value="both" ${q.target === 'both' ? 'selected' : ''}>Muncul di Pre &amp; Post-Test</option>
                <option value="pre" ${q.target === 'pre' ? 'selected' : ''}>Khusus Pre-Test</option>
                <option value="post" ${q.target === 'post' ? 'selected' : ''}>Khusus Post-Test</option>
              </select>
              <label style="font-size:13px;display:inline-flex;align-items:center;gap:6px;">Poin: <input type="number" min="0" max="100" class="std-input b-points" data-qidx="${idx}" value="${Number(q.points ?? 10)}" style="width:78px;" /></label>
              <label style="font-size:13px;display:inline-flex;align-items:center;gap:6px;cursor:pointer;"><input type="checkbox" class="b-required" data-qidx="${idx}" ${q.required ? 'checked' : ''} /> Wajib diisi</label>
            </div>
            ${bodyHtml}
            <div class="input-group" style="margin-top:10px;">
              <input type="text" class="std-input b-explanation" data-qidx="${idx}" value="${escapeHtml(q.explanation || '')}" placeholder="Pembahasan jawaban (opsional)..." style="font-size:12.5px;" />
            </div>
            <div class="builder-card-footer">
              <div style="display:flex;gap:6px;">
                <button type="button" class="btn btn-glass btn-xs b-move-up" data-qidx="${idx}" ${idx === 0 ? 'disabled' : ''}>${svgIcon('arrowUp', 13)}<span>Naik</span></button>
                <button type="button" class="btn btn-glass btn-xs b-move-down" data-qidx="${idx}" ${idx === state.questions.length - 1 ? 'disabled' : ''}>${svgIcon('arrowDown', 13)}<span>Turun</span></button>
              </div>
              <div style="display:flex;gap:6px;">
                <button type="button" class="btn btn-glass btn-xs b-dup" data-qidx="${idx}">${svgIcon('copy', 13)}<span>Duplikat</span></button>
                <button type="button" class="btn btn-danger-outline btn-xs b-del" data-qidx="${idx}">${svgIcon('trash', 13)}<span>Hapus</span></button>
              </div>
            </div>
          </div>
        `;
      })
      .join('');

    list.querySelectorAll('.b-prompt').forEach((el) => el.addEventListener('input', () => { state.questions[Number(el.dataset.qidx)].prompt = el.value; markBuilderDirty(); }));
    list.querySelectorAll('.b-desc').forEach((el) => el.addEventListener('input', () => { state.questions[Number(el.dataset.qidx)].description = el.value; markBuilderDirty(); }));
    list.querySelectorAll('.b-explanation').forEach((el) => el.addEventListener('input', () => { state.questions[Number(el.dataset.qidx)].explanation = el.value; markBuilderDirty(); }));
    list.querySelectorAll('.b-points').forEach((el) => el.addEventListener('input', () => { state.questions[Number(el.dataset.qidx)].points = Number(el.value || 0); markBuilderDirty(); }));
    list.querySelectorAll('.b-required').forEach((el) => el.addEventListener('change', () => { state.questions[Number(el.dataset.qidx)].required = el.checked; markBuilderDirty(); }));
    list.querySelectorAll('.b-target').forEach((el) => el.addEventListener('change', () => { state.questions[Number(el.dataset.qidx)].target = el.value; markBuilderDirty(); }));
    list.querySelectorAll('.b-type').forEach((el) =>
      el.addEventListener('change', () => {
        const q = state.questions[Number(el.dataset.qidx)];
        q.type = el.value;
        if (el.value === 'true_false') {
          q.options = [{ id: 'true', text: 'Benar' }, { id: 'false', text: 'Salah' }];
          q.correctAnswers = ['true'];
        } else if (el.value === 'short_answer') {
          q.options = [];
          q.correctAnswers = [];
        } else if (!q.options || q.options.length < 2 || q.options[0]?.id === 'true') {
          q.options = [{ id: `${q.id}-a`, text: 'Pilihan A' }, { id: `${q.id}-b`, text: 'Pilihan B' }];
          q.correctAnswers = [`${q.id}-a`];
        }
        markBuilderDirty();
        renderBuilder();
      })
    );
    list.querySelectorAll('.b-opt-text').forEach((el) => el.addEventListener('input', () => { state.questions[Number(el.dataset.qidx)].options[Number(el.dataset.oidx)].text = el.value; markBuilderDirty(); }));
    list.querySelectorAll('.b-correct-toggle').forEach((el) =>
      el.addEventListener('change', () => {
        const q = state.questions[Number(el.dataset.qidx)];
        const optId = el.dataset.optid;
        if (q.type === 'checkbox') {
          const set = new Set(q.correctAnswers || []);
          el.checked ? set.add(optId) : set.delete(optId);
          q.correctAnswers = Array.from(set);
        } else {
          q.correctAnswers = [optId];
        }
        markBuilderDirty();
      })
    );
    list.querySelectorAll('.b-short-keys').forEach((el) => el.addEventListener('input', () => { state.questions[Number(el.dataset.qidx)].correctAnswers = el.value.split(',').map((s) => s.trim()).filter(Boolean); markBuilderDirty(); }));
    list.querySelectorAll('.b-add-opt').forEach((el) =>
      el.addEventListener('click', () => {
        const q = state.questions[Number(el.dataset.qidx)];
        q.options.push({ id: `opt-${Date.now()}`, text: `Pilihan ${q.options.length + 1}` });
        markBuilderDirty();
        renderBuilder();
      })
    );
    list.querySelectorAll('.b-del-opt').forEach((el) =>
      el.addEventListener('click', () => {
        const q = state.questions[Number(el.dataset.qidx)];
        const removed = q.options.splice(Number(el.dataset.oidx), 1)[0];
        q.correctAnswers = (q.correctAnswers || []).filter((id) => id !== removed.id);
        markBuilderDirty();
        renderBuilder();
      })
    );
    list.querySelectorAll('.b-move-up').forEach((el) =>
      el.addEventListener('click', () => {
        const idx = Number(el.dataset.qidx);
        if (idx > 0) {
          [state.questions[idx - 1], state.questions[idx]] = [state.questions[idx], state.questions[idx - 1]];
          markBuilderDirty();
          renderBuilder();
        }
      })
    );
    list.querySelectorAll('.b-move-down').forEach((el) =>
      el.addEventListener('click', () => {
        const idx = Number(el.dataset.qidx);
        if (idx < state.questions.length - 1) {
          [state.questions[idx], state.questions[idx + 1]] = [state.questions[idx + 1], state.questions[idx]];
          markBuilderDirty();
          renderBuilder();
        }
      })
    );
    list.querySelectorAll('.b-dup').forEach((el) =>
      el.addEventListener('click', () => {
        const idx = Number(el.dataset.qidx);
        const orig = JSON.parse(JSON.stringify(state.questions[idx]));
        orig.id = `q-${Date.now()}`;
        state.questions.splice(idx + 1, 0, orig);
        markBuilderDirty();
        renderBuilder();
      })
    );
    list.querySelectorAll('.b-del').forEach((el) =>
      el.addEventListener('click', () => {
        const idx = Number(el.dataset.qidx);
        if (confirm(`Hapus pertanyaan #${idx + 1}?`)) {
          state.questions.splice(idx, 1);
          markBuilderDirty();
          renderBuilder();
        }
      })
    );
  }

  async function saveBuilderQuestions() {
    const sess = getActiveSession();
    sess.questions = state.questions;
    saveLocalStore();
    state.builderDirty = false;
    $('#builder-unsaved-banner').classList.add('hidden');
    renderSessionBar();
    renderFormHeaderChips();
    await gasPost({ action: 'saveSession', session: sess }).catch(() => {});
    showToast(`Soal sesi "${formatDateId(sess.date)}" berhasil disimpan!`);
  }

  function renderSettingsForm() {
    const c = state.config;
    const sess = getActiveSession();
    $('#set-timerEnabled').checked = Boolean(c.timerEnabled);
    $('#set-preTestDurationMinutes').value = c.preTestDurationMinutes;
    $('#set-postTestDurationMinutes').value = c.postTestDurationMinutes;
    $('#set-autoSubmitOnTimeout').checked = Boolean(c.autoSubmitOnTimeout);
    $('#set-preTestEnabled').checked = Boolean(c.preTestEnabled);
    $('#set-postTestEnabled').checked = Boolean(c.postTestEnabled);
    $('#set-preTestStartAt').value = c.preTestStartAt || '';
    $('#set-preTestEndAt').value = c.preTestEndAt || '';
    $('#set-postTestStartAt').value = c.postTestStartAt || '';
    $('#set-postTestEndAt').value = c.postTestEndAt || '';
    $('#set-requirePreTestForPostTest').checked = Boolean(c.requirePreTestForPostTest);
    $('#set-allowRetakePre').checked = Boolean(c.allowRetakePre);
    $('#set-allowRetakePost').checked = Boolean(c.allowRetakePost);
    $('#set-shuffleQuestions').checked = Boolean(c.shuffleQuestions);
    $('#set-shuffleOptions').checked = Boolean(c.shuffleOptions);
    $('#set-showScoreAfterSubmit').checked = Boolean(c.showScoreAfterSubmit);
    $('#set-showCorrectAnswers').checked = Boolean(c.showCorrectAnswers);
    $('#set-passingScore').value = c.passingScore;
    if ($('#set-sessionDate')) $('#set-sessionDate').value = sess?.date || todayIso();
    $('#set-title').value = c.title;
    $('#set-description').value = c.description;
    $('#set-adminPin').value = c.adminPin;
    $('#sync-status-desc').textContent = `Terhubung ke Pemadanan Server.`;
    $$('.swatch').forEach((s) => s.classList.toggle('active', s.dataset.color === c.themeColor));
  }

  async function saveSettings() {
    const activeSwatch = $('.swatch.active');
    const sess = getActiveSession();
    const newPin = $('#set-adminPin').value.trim() || state.adminPin || '1234';
    const newDate = $('#set-sessionDate')?.value || sess.date || todayIso();

    sess.date = newDate;
    sess.config = {
      ...state.config,
      timerEnabled: $('#set-timerEnabled').checked,
      preTestDurationMinutes: Number($('#set-preTestDurationMinutes').value || 15),
      postTestDurationMinutes: Number($('#set-postTestDurationMinutes').value || 15),
      autoSubmitOnTimeout: $('#set-autoSubmitOnTimeout').checked,
      preTestEnabled: $('#set-preTestEnabled').checked,
      postTestEnabled: $('#set-postTestEnabled').checked,
      preTestStartAt: $('#set-preTestStartAt').value,
      preTestEndAt: $('#set-preTestEndAt').value,
      postTestStartAt: $('#set-postTestStartAt').value,
      postTestEndAt: $('#set-postTestEndAt').value,
      requirePreTestForPostTest: $('#set-requirePreTestForPostTest').checked,
      allowRetakePre: $('#set-allowRetakePre').checked,
      allowRetakePost: $('#set-allowRetakePost').checked,
      shuffleQuestions: $('#set-shuffleQuestions').checked,
      shuffleOptions: $('#set-shuffleOptions').checked,
      showScoreAfterSubmit: $('#set-showScoreAfterSubmit').checked,
      showCorrectAnswers: $('#set-showCorrectAnswers').checked,
      passingScore: Number($('#set-passingScore').value || 75),
      title: $('#set-title').value.trim() || 'Kuis Test Digimap Knowledege Staff',
      description: $('#set-description').value,
      adminPin: newPin,
      gasUrl: EMBEDDED_GAS_URL,
      themeColor: activeSwatch ? activeSwatch.dataset.color : state.config.themeColor,
    };

    state.sessions.forEach((s) => {
      if (s.config) s.config.adminPin = newPin;
    });

    bindActiveSessionRefs();
    state.adminPin = newPin;
    sessionStorage.setItem('kuis_admin_pin', newPin);
    saveLocalStore();
    renderSessionBar();
    applyHeaderUI();
    await gasPost({ action: 'saveSession', session: sess }).catch(() => {});
    showToast(`Pengaturan sesi "${formatDateId(newDate)}" berhasil disimpan!`);
  }

  function getFilteredSessionSubmissions() {
    if (state.resultsSessionFilter === 'all') return state.submissions;
    const targetId = state.resultsSessionFilter === 'current' ? state.activeSessionId : state.resultsSessionFilter;
    return state.submissions.filter((s) => (s.sessionId || 'sess-default') === targetId);
  }

  function buildPairedResults() {
    const subs = getFilteredSessionSubmissions();
    const pairedMap = new Map();
    for (const sub of subs) {
      const sId = sub.sessionId || 'sess-default';
      const key = `${sId}::${sub.participantKey || getParticipantKey(sub.participant)}`;
      if (!pairedMap.has(key)) {
        pairedMap.set(key, {
          participantKey: key,
          sessionId: sId,
          sessionDate: sub.sessionDate || '',
          sessionTitle: sub.sessionTitle || '',
          participant: sub.participant,
          pre: null,
          post: null,
        });
      }
      const entry = pairedMap.get(key);
      if (sub.quizType === 'pre' && !entry.pre) entry.pre = sub;
      if (sub.quizType === 'post' && !entry.post) entry.post = sub;
    }
    return Array.from(pairedMap.values()).map((row) => ({
      ...row,
      gainPercentage: row.pre && row.post ? Math.round((row.post.percentage - row.pre.percentage) * 10) / 10 : null,
    }));
  }

  function renderResultsView() {
    const toolbar = $('#tab-results .filter-row') || $('#results-filter-trainer')?.parentElement;
    if (toolbar && !$('#results-filter-session')) {
      const sessSel = document.createElement('select');
      sessSel.id = 'results-filter-session';
      sessSel.className = 'std-input';
      sessSel.addEventListener('change', () => {
        state.resultsSessionFilter = sessSel.value;
        renderResultsView();
      });
      toolbar.insertBefore(sessSel, toolbar.firstChild);
    }

    const sessSel = $('#results-filter-session');
    if (sessSel) {
      const sorted = [...state.sessions].sort((a, b) => (b.date || '').localeCompare(a.date || ''));
      sessSel.innerHTML =
        `<option value="current" ${state.resultsSessionFilter === 'current' ? 'selected' : ''}>Sesi Aktif (${formatDateId(getActiveSession()?.date)})</option>` +
        `<option value="all" ${state.resultsSessionFilter === 'all' ? 'selected' : ''}>Semua Sesi &amp; Tanggal</option>` +
        sorted
          .map(
            (s) =>
              `<option value="${escapeHtml(s.id)}" ${state.resultsSessionFilter === s.id ? 'selected' : ''}>${escapeHtml(formatDateId(s.date))} — ${escapeHtml(s.config?.title || 'Kuis')}</option>`
          )
          .join('');
    }

    const paired = buildPairedResults();
    const sel = $('#results-filter-trainer');
    const prev = sel.value;
    const trainers = [...new Set(paired.map((r) => r.participant.trainerHo).filter(Boolean))].sort();
    sel.innerHTML = '<option value="all">Semua Trainer HO</option>' + trainers.map((t) => `<option value="${escapeHtml(t)}">${escapeHtml(t)}</option>`).join('');
    if (trainers.includes(prev)) sel.value = prev;

    const preDone = paired.filter((r) => r.pre);
    const postDone = paired.filter((r) => r.post);
    const avgPre = preDone.length ? (preDone.reduce((s, r) => s + r.pre.percentage, 0) / preDone.length).toFixed(1) : '-';
    const avgPost = postDone.length ? (postDone.reduce((s, r) => s + r.post.percentage, 0) / postDone.length).toFixed(1) : '-';
    const withGain = paired.filter((r) => r.gainPercentage !== null);
    const avgGain = withGain.length ? (withGain.reduce((s, r) => s + r.gainPercentage, 0) / withGain.length).toFixed(1) : '-';

    $('#kpi-grid').innerHTML = `
      <div class="kpi-card"><div class="kpi-label">Total Staff</div><div class="kpi-val">${paired.length}</div></div>
      <div class="kpi-card"><div class="kpi-label">Selesai Pre-Test</div><div class="kpi-val">${preDone.length}</div></div>
      <div class="kpi-card"><div class="kpi-label">Selesai Post-Test</div><div class="kpi-val">${postDone.length}</div></div>
      <div class="kpi-card"><div class="kpi-label">Rata-rata Pre / Post</div><div class="kpi-val">${avgPre}% / ${avgPost}%</div></div>
      <div class="kpi-card"><div class="kpi-label">Rata-rata Kenaikan</div><div class="kpi-val">${avgGain !== '-' && Number(avgGain) > 0 ? '+' + avgGain : avgGain}%</div></div>
    `;
    renderResultsTable();
  }

  function renderResultsTable() {
    const paired = buildPairedResults();
    const q = $('#results-filter-q').value.trim().toLowerCase();
    const statusFilter = $('#results-filter-status').value;
    const trainerFilter = $('#results-filter-trainer').value;

    const filtered = paired.filter((row) => {
      const p = row.participant;
      if (q && !`${p.nama} ${p.nik} ${p.store} ${p.seedEmail} ${row.sessionTitle}`.toLowerCase().includes(q)) return false;
      if (statusFilter === 'both' && !(row.pre && row.post)) return false;
      if (statusFilter === 'pre_only' && !(row.pre && !row.post)) return false;
      if (trainerFilter !== 'all' && p.trainerHo !== trainerFilter) return false;
      return true;
    });

    const tbody = $('#results-tbody');
    if (!filtered.length) {
      tbody.innerHTML = `<tr><td colspan="7" style="text-align:center;color:var(--text-muted);padding:28px;">Belum ada data submission pada sesi/filter ini.</td></tr>`;
      return;
    }

    tbody.innerHTML = filtered
      .map((row) => {
        const p = row.participant;
        const preCell = row.pre
          ? `<div><span class="badge ${row.pre.passed ? 'badge-success' : 'badge-warn'}">${row.pre.percentage}% (${row.pre.score}/${row.pre.maxScore})</span></div><div style="font-size:11.5px;color:var(--text-muted);margin-top:4px;">${formatDuration(row.pre.durationSeconds)}</div>`
          : `<span class="badge badge-muted">Belum</span>`;
        const postCell = row.post
          ? `<div><span class="badge ${row.post.passed ? 'badge-success' : 'badge-warn'}">${row.post.percentage}% (${row.post.score}/${row.post.maxScore})</span></div><div style="font-size:11.5px;color:var(--text-muted);margin-top:4px;">${formatDuration(row.post.durationSeconds)}</div>`
          : `<span class="badge badge-muted">Terkunci / Belum</span>`;
        const gainCell = row.gainPercentage === null ? '-' : `<span class="badge ${row.gainPercentage >= 0 ? 'badge-success' : 'badge-warn'}">${row.gainPercentage > 0 ? '+' : ''}${row.gainPercentage}%</span>`;
        const sessBadge = state.resultsSessionFilter === 'all'
          ? `<div style="font-size:11px;color:var(--accent);margin-top:3px;">${escapeHtml(formatDateId(row.sessionDate))} • ${escapeHtml(row.sessionTitle || '')}</div>`
          : '';

        return `
          <tr>
            <td><strong>${escapeHtml(p.nama)}</strong><div style="font-size:12px;color:var(--text-muted);">NIK: ${escapeHtml(p.nik || '-')} • ${escapeHtml(p.seedEmail || '-')}</div>${sessBadge}</td>
            <td><div>${escapeHtml(p.store || '-')}</div><div style="font-size:12px;color:var(--text-muted);">${escapeHtml(p.positions || '-')} (${escapeHtml(p.typeStore || '-')})</div></td>
            <td><div>${escapeHtml(p.trainerHo || '-')}</div><div style="font-size:12px;color:var(--text-muted);">AM: ${escapeHtml(p.am || '-')}</div></td>
            <td>${preCell}</td>
            <td>${postCell}</td>
            <td>${gainCell}</td>
            <td>
              <div style="display:flex;flex-direction:column;gap:4px;">
                ${row.pre ? `<button type="button" class="btn btn-glass btn-xs r-view" data-id="${escapeHtml(row.pre.id)}">Detail Pre</button>` : ''}
                ${row.post ? `<button type="button" class="btn btn-glass btn-xs r-view" data-id="${escapeHtml(row.post.id)}">Detail Post</button>` : ''}
                ${row.pre ? `<button type="button" class="btn btn-danger-outline btn-xs r-del" data-id="${escapeHtml(row.pre.id)}">Reset Pre</button>` : ''}
                ${row.post ? `<button type="button" class="btn btn-danger-outline btn-xs r-del" data-id="${escapeHtml(row.post.id)}">Reset Post</button>` : ''}
              </div>
            </td>
          </tr>
        `;
      })
      .join('');

    tbody.querySelectorAll('.r-view').forEach((btn) => btn.addEventListener('click', () => openSubmissionDetail(btn.dataset.id)));
    tbody.querySelectorAll('.r-del').forEach((btn) => btn.addEventListener('click', () => deleteSubmission(btn.dataset.id)));
  }

  function openSubmissionDetail(subId) {
    const sub = state.submissions.find((s) => s.id === subId);
    if (!sub) return;
    $('#detail-modal-title').textContent = `${sub.quizType === 'pre' ? 'Pre-Test' : 'Post-Test'} — ${sub.participant.nama}`;
    $('#detail-modal-body').innerHTML = `
      <div style="margin-bottom:12px;font-size:13.5px;color:var(--text-muted);">
        Sesi: <strong>${escapeHtml(formatDateId(sub.sessionDate))} — ${escapeHtml(sub.sessionTitle || '')}</strong><br/>
        Store: <strong>${escapeHtml(sub.participant.store)}</strong> • NIK: <strong>${escapeHtml(sub.participant.nik || '-')}</strong><br/>
        Skor: <strong>${sub.score}/${sub.maxScore} (${sub.percentage}%)</strong> • Durasi: <strong>${formatDuration(sub.durationSeconds)}</strong>
      </div>
      <div class="breakdown-list">
        ${(sub.breakdown || [])
          .map(
            (b, i) => `
          <div class="breakdown-item ${b.isCorrect ? 'ok' : 'bad'}">
            <div class="breakdown-q">${i + 1}. ${escapeHtml(b.prompt)} (${b.earned}/${b.maxPoints} poin)</div>
            <div class="breakdown-meta">Jawaban: <strong>${escapeHtml(formatAnswerDisplay(b.userAnswer, b.options) || '(Kosong)')}</strong> • Kunci: <strong>${escapeHtml(formatAnswerDisplay(b.correctAnswers, b.options) || '-')}</strong></div>
          </div>
        `
          )
          .join('')}
      </div>
    `;
    $('#detail-modal').classList.remove('hidden');
  }

  async function deleteSubmission(id) {
    if (!confirm('Hapus submission ini agar staff dapat mengulang?')) return;
    state.submissions = state.submissions.filter((s) => s.id !== id);
    saveLocalStore();
    await gasPost({ action: 'deleteSubmission', id }).catch(() => {});
    renderResultsView();
    showToast('Submission dihapus.');
  }

  async function clearAllResults() {
    const isAll = state.resultsSessionFilter === 'all';
    const targetId = isAll ? 'all' : (state.resultsSessionFilter === 'current' ? state.activeSessionId : state.resultsSessionFilter);
    const msg = isAll
      ? 'Yakin ingin menghapus SEMUA hasil kuis dari seluruh tanggal sesi?'
      : 'Yakin ingin menghapus semua hasil kuis pada sesi tanggal yang dipilih ini?';
    if (!confirm(msg)) return;

    if (isAll) {
      state.submissions = [];
    } else {
      state.submissions = state.submissions.filter((s) => (s.sessionId || 'sess-default') !== targetId);
    }
    saveLocalStore();
    await gasPost({ action: 'clearResults', sessionId: targetId }).catch(() => {});
    renderResultsView();
    showToast('Hasil kuis berhasil direset.');
  }


  function buildExportRows() {
    const paired = buildPairedResults();
    const headers = [
      'Tanggal Sesi',
      'Materi Kuis',
      'Nama',
      'NIK',
      'Store',
      'Type Store',
      'Positions',
      'Trainer HO',
      'AM',
      'RH',
      'Pre-Test (%)',
      'Post-Test (%)',
      'Peningkatan (%)',
    ];
    const rows = paired.map((r) => {
      const p = r.participant || {};
      return [
        r.sessionDate || '',
        r.sessionTitle || '',
        p.nama || '',
        p.nik || '',
        p.store || '',
        p.typeStore || '',
        p.positions || '',
        p.trainerHo || '',
        p.am || '',
        p.rh || '',
        r.pre ? r.pre.percentage : '',
        r.post ? r.post.percentage : '',
        r.gainPercentage ?? '',
      ];
    });
    return { headers, rows };
  }

  function exportResultsXlsx() {
    const { headers, rows } = buildExportRows();
    const xmlEsc = (v) =>
      String(v ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');

    const toCell = (val, isHeader = false) => {
      if (!isHeader && typeof val === 'number' && Number.isFinite(val)) {
        return `<Cell><Data ss:Type="Number">${val}</Data></Cell>`;
      }
      const styleAttr = isHeader ? ' ss:StyleID="HeaderStyle"' : '';
      return `<Cell${styleAttr}><Data ss:Type="String">${xmlEsc(val)}</Data></Cell>`;
    };

    const headerRowXml = `<Row ss:StyleID="HeaderRow">${headers.map((h) => toCell(h, true)).join('')}</Row>`;
    const dataRowsXml = rows
      .map((r) => `<Row>${r.map((c) => toCell(c, false)).join('')}</Row>`)
      .join('');

    const workbookXml = `<?xml version="1.0" encoding="UTF-8"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"
  xmlns:o="urn:schemas-microsoft-com:office:office"
  xmlns:x="urn:schemas-microsoft-com:office:excel"
  xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet"
  xmlns:html="http://www.w3.org/TR/REC-html40">
  <Styles>
    <Style ss:ID="Default" ss:Name="Normal">
      <Alignment ss:Vertical="Center"/>
      <Font ss:FontName="Calibri" ss:Size="11"/>
    </Style>
    <Style ss:ID="HeaderRow">
      <Font ss:FontName="Calibri" ss:Size="11" ss:Bold="1" ss:Color="#FFFFFF"/>
      <Interior ss:Color="#0A84FF" ss:Pattern="Solid"/>
    </Style>
    <Style ss:ID="HeaderStyle">
      <Font ss:FontName="Calibri" ss:Size="11" ss:Bold="1" ss:Color="#FFFFFF"/>
      <Interior ss:Color="#0A84FF" ss:Pattern="Solid"/>
    </Style>
  </Styles>
  <Worksheet ss:Name="Hasil Kuis">
    <Table>
      ${headerRowXml}
      ${dataRowsXml}
    </Table>
  </Worksheet>
</Workbook>`;

    const blob = new Blob([workbookXml], { type: 'application/vnd.ms-excel;charset=utf-8;' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `rekap-digimap-quiz-${todayIso()}.xlsx`;
    a.click();
    showToast('File rekap (.xlsx) berhasil diunduh!');
  }

  function exportResultsCsv() {
    const paired = buildPairedResults();
    const esc = (v) => (/[",\n\r]/.test(String(v ?? '')) ? `"${String(v ?? '').replace(/"/g, '""')}"` : String(v ?? ''));
    const headers = ['Tanggal Sesi', 'Materi Kuis', 'Nama', 'NIK', 'Store', 'Type Store', 'Positions', 'Trainer HO', 'AM', 'RH', 'Pre-Test (%)', 'Post-Test (%)', 'Peningkatan (%)'];
    const lines = [headers.map(esc).join(',')];
    for (const r of paired) {
      const p = r.participant;
      lines.push([r.sessionDate, r.sessionTitle, p.nama, p.nik, p.store, p.typeStore, p.positions, p.trainerHo, p.am, p.rh, r.pre ? r.pre.percentage : '', r.post ? r.post.percentage : '', r.gainPercentage ?? ''].map(esc).join(','));
    }
    const blob = new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `rekap-digimap-quiz-${todayIso()}.csv`;
    a.click();
  }
  window.exportResultsXlsx = exportResultsXlsx;
  window.exportResultsCsv = exportResultsCsv;

    document.addEventListener('click', (e) => {
      const el = e.target instanceof Element ? e.target : null;
      if (!el) return;
      const modal = document.querySelector('#export-popup-modal');
      const toggle = document.querySelector('#btn-export-toggle');
      if (el.closest('#btn-export-toggle')) {
        e.preventDefault();
        e.stopPropagation();
        if (modal) {
          modal.classList.remove('hidden');
          modal.style.display = 'flex';
          toggle?.setAttribute('aria-expanded', 'true');
        }
        return;
      }
      if (el.closest('#btn-close-export-popup') || (modal && el === modal)) {
        e.preventDefault();
        if (modal) {
          modal.classList.add('hidden');
          modal.style.display = '';
          toggle?.setAttribute('aria-expanded', 'false');
        }
        return;
      }
      if (el.closest('#btn-export-xlsx')) {
        e.preventDefault();
        if (modal) {
          modal.classList.add('hidden');
          modal.style.display = '';
          toggle?.setAttribute('aria-expanded', 'false');
        }
        if (typeof window.exportResultsXlsx === 'function') window.exportResultsXlsx();
        return;
      }
      if (el.closest('#btn-export-csv')) {
        e.preventDefault();
        if (modal) {
          modal.classList.add('hidden');
          modal.style.display = '';
          toggle?.setAttribute('aria-expanded', 'false');
        }
        if (typeof window.exportResultsCsv === 'function') window.exportResultsCsv();
      }
    });


  

// --- EXPORT CAPTURE CLICK HANDLER START ---
document.addEventListener('click', (e) => {
  const el = e.target instanceof Element ? e.target : null;
  if (!el) return;

  const modal = document.querySelector('#export-popup-modal');
  const toggle = document.querySelector('#btn-export-toggle');

  if (el.closest('#btn-export-toggle')) {
    e.preventDefault();
    if (modal) {
      modal.classList.remove('hidden');
      modal.style.setProperty('display', 'flex', 'important');
      modal.style.setProperty('opacity', '1', 'important');
      modal.style.setProperty('visibility', 'visible', 'important');
      toggle?.setAttribute('aria-expanded', 'true');
    }
    return;
  }

  if (el.closest('#btn-close-export-popup') || (modal && el === modal)) {
    e.preventDefault();
    if (modal) {
      modal.classList.add('hidden');
      modal.style.removeProperty('display');
      modal.style.removeProperty('opacity');
      modal.style.removeProperty('visibility');
      toggle?.setAttribute('aria-expanded', 'false');
    }
    return;
  }

  if (el.closest('#btn-export-xlsx')) {
    e.preventDefault();
    if (modal) {
      modal.classList.add('hidden');
      modal.style.removeProperty('display');
      modal.style.removeProperty('opacity');
      modal.style.removeProperty('visibility');
      toggle?.setAttribute('aria-expanded', 'false');
    }
    if (typeof window.exportResultsXlsx === 'function') window.exportResultsXlsx();
    return;
  }

  if (el.closest('#btn-export-csv')) {
    e.preventDefault();
    if (modal) {
      modal.classList.add('hidden');
      modal.style.removeProperty('display');
      modal.style.removeProperty('opacity');
      modal.style.removeProperty('visibility');
      toggle?.setAttribute('aria-expanded', 'false');
    }
    if (typeof window.exportResultsCsv === 'function') window.exportResultsCsv();
  }
}, true);
// --- EXPORT CAPTURE CLICK HANDLER END ---


// --- REALTIME SYNC MONITOR START ---
(() => {
  let syncTimer = null;
  let currentPct = 0;

  function formatTimeNow() {
    const now = new Date();
    return now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  }

  function cleanupRecapSyncSectionAndRelocateBtn() {
    const prefTab =
      document.querySelector('#tab-settings') ||
      document.querySelector('#tab-preferences') ||
      document.querySelector('[data-tab-panel="settings"]');
    if (!prefTab) return;

    // Cari tombol "Sinkronisasi Sekarang"
    const allBtns = Array.from(prefTab.querySelectorAll('button'));
    const syncNowBtn =
      document.querySelector('#btn-sync-now') ||
      document.querySelector('#btn-sync-participants') ||
      allBtns.find((b) => /sinkronisasi sekarang/i.test(b.textContent || ''));

    // Cari blok/card "Sinkronisasi Data Staff"
    const headings = Array.from(prefTab.querySelectorAll('h1, h2, h3, h4, .card-title, .section-title, strong, label'));
    const recapHeading = headings.find((el) => /sinkronisasi data staff/i.test(el.textContent || ''));
    const recapCard = recapHeading
      ? recapHeading.closest('.card, .panel-card, .settings-card, .box, section, .form-group, div')
      : null;

    // Pindahkan tombol "Sinkronisasi Sekarang" ke sebelah kanan atas #rt-sync-banner (samping sync status)
    const actionsSlot = document.querySelector('#rt-sync-actions');
    if (syncNowBtn && actionsSlot && !actionsSlot.contains(syncNowBtn)) {
      syncNowBtn.classList.add('rt-sync-now-btn');
      actionsSlot.appendChild(syncNowBtn);
    }

    // Hapus section/card "Sinkronisasi Data Staff" yang di bawah
    if (recapCard && recapCard !== prefTab && !recapCard.contains(document.querySelector('#rt-sync-banner'))) {
      recapCard.remove();
    } else if (recapHeading) {
      // Fallback jika recapHeading berada di dalam card yang sama dengan setting lain
      let node = recapHeading.parentElement;
      if (node && node !== prefTab && !node.contains(document.querySelector('#rt-sync-banner'))) {
        node.remove();
      } else {
        recapHeading.remove();
      }
    }
  }

  function ensureSyncWidgets() {
    const prefTab =
      document.querySelector('#tab-settings') ||
      document.querySelector('#tab-preferences') ||
      document.querySelector('[data-tab-panel="settings"]');

    if (prefTab && !document.querySelector('#rt-sync-banner')) {
      const targetAnchor = prefTab.querySelector('.card, .panel-card, .settings-card') || prefTab;
      const banner = document.createElement('div');
      banner.id = 'rt-sync-banner';
      banner.className = 'rt-sync-banner';
      banner.innerHTML = `
        <div class="rt-sync-top">
          <div class="rt-sync-status-left">
            <span class="rt-sync-dot"></span>
            <div class="rt-sync-text-group">
              <span id="rt-sync-label">Siap sinkronisasi dengan Google Sheets</span>
              <span class="rt-sync-meta" id="rt-sync-time">Belum ada aktivitas sync</span>
            </div>
          </div>
          <div class="rt-sync-actions" id="rt-sync-actions"></div>
        </div>
        <div class="rt-sync-track">
          <div class="rt-sync-fill" id="rt-sync-fill"></div>
        </div>
      `;
      targetAnchor.appendChild(banner);
    }

    cleanupRecapSyncSectionAndRelocateBtn();

    // Pill status real-time di sebelah tombol Refresh pada Hasil & Rekap
    const refreshBtn = document.querySelector('#btn-refresh-results');
    if (refreshBtn && refreshBtn.parentElement && !document.querySelector('#rt-sync-pill-mini')) {
      const mini = document.createElement('span');
      mini.id = 'rt-sync-pill-mini';
      mini.className = 'rt-sync-pill-mini';
      mini.innerHTML = `<span class="rt-sync-dot"></span><span id="rt-sync-mini-text">Idle</span>`;
      refreshBtn.parentElement.insertBefore(mini, refreshBtn);
    }
  }

  function updateSyncState(state, labelText, metaText, pct) {
    ensureSyncWidgets();
    const banner = document.querySelector('#rt-sync-banner');
    const label = document.querySelector('#rt-sync-label');
    const meta = document.querySelector('#rt-sync-time');
    const fill = document.querySelector('#rt-sync-fill');
    const mini = document.querySelector('#rt-sync-pill-mini');
    const miniText = document.querySelector('#rt-sync-mini-text');

    if (banner) {
      banner.classList.remove('is-syncing', 'is-success', 'is-error');
      if (state) banner.classList.add(`is-${state}`);
    }
    if (mini) {
      mini.classList.remove('is-syncing', 'is-success', 'is-error');
      if (state) mini.classList.add(`is-${state}`);
    }
    if (label && labelText) label.textContent = labelText;
    if (meta && metaText) meta.textContent = metaText;
    if (fill && typeof pct === 'number') fill.style.width = `${Math.min(100, Math.max(0, pct))}%`;
    if (miniText) {
      if (state === 'syncing') miniText.textContent = `Syncing ${Math.round(pct || 0)}%...`;
      else if (state === 'success') miniText.textContent = `Synced • ${formatTimeNow()}`;
      else if (state === 'error') miniText.textContent = 'Sync Gagal';
    }
  }

  function startSyncProgress(actionLabel) {
    clearInterval(syncTimer);
    currentPct = 14;
    updateSyncState('syncing', actionLabel || 'Menghubungkan ke server Google Sheets...', `Mulai ${formatTimeNow()}`, currentPct);
    syncTimer = setInterval(() => {
      if (currentPct < 88) {
        currentPct += (90 - currentPct) * 0.18;
        const stage = currentPct < 45
          ? 'Mengirim permintaan ke Apps Script...'
          : currentPct < 72
            ? 'Memproses data Recap, Sesi & Hasil Kuis...'
            : 'Memvalidasi respons server...';
        updateSyncState('syncing', stage, `Berjalan • ${Math.round(currentPct)}%`, currentPct);
      }
    }, 280);
  }

  function finishSyncSuccess(detail) {
    clearInterval(syncTimer);
    currentPct = 100;
    const info = detail ? `Sync Berhasil (${detail})` : 'Sync Berhasil dengan Google Sheets';
    updateSyncState('success', info, `Terakhir sukses: ${formatTimeNow()}`, 100);
  }

  function finishSyncError(errMsg) {
    clearInterval(syncTimer);
    currentPct = 100;
    updateSyncState('error', `Sync Gagal: ${errMsg || 'Tidak dapat terhubung ke server'}`, `Gagal pada: ${formatTimeNow()}`, 100);
  }

  const origFetch = window.fetch.bind(window);
  window.fetch = async function (...args) {
    const urlStr = typeof args[0] === 'string' ? args[0] : (args[0]?.url || '');
    const isGasCall = urlStr.includes('script.google.com') || urlStr.includes('macros/s/');
    if (!isGasCall) return origFetch(...args);

    const opts = args[1] || {};
    const isPost = String(opts.method || 'GET').toUpperCase() === 'POST';
    startSyncProgress(isPost ? 'Mengirim & menyinkronkan data ke server...' : 'Mengambil data terbaru dari Google Sheets...');

    try {
      const response = await origFetch(...args);
      if (!response.ok) {
        finishSyncError(`HTTP ${response.status}`);
        return response;
      }
      const cloned = response.clone();
      cloned.json().then((data) => {
        if (data && data.ok === false) {
          finishSyncError(data.error || 'Respons server tidak valid');
        } else {
          const parts = [];
          if (Array.isArray(data?.sessions)) parts.push(`${data.sessions.length} sesi`);
          if (Array.isArray(data?.participants)) parts.push(`${data.participants.length} staff`);
          if (Array.isArray(data?.results)) parts.push(`${data.results.length} hasil`);
          finishSyncSuccess(parts.join(', '));
        }
      }).catch(() => {
        finishSyncSuccess('');
      });
      return response;
    } catch (err) {
      finishSyncError(err?.message || 'Koneksi terputus');
      throw err;
    }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      ensureSyncWidgets();
      setTimeout(ensureSyncWidgets, 350);
    });
  } else {
    ensureSyncWidgets();
    setTimeout(ensureSyncWidgets, 350);
  }
})();
// --- REALTIME SYNC MONITOR END ---


// --- V25 UI ENHANCEMENTS START ---
(() => {
  const BANNER_PRESETS = [
    {
      id: 'none',
      label: 'Tanpa Banner',
      bg: 'linear-gradient(135deg, rgba(255,255,255,0.08), rgba(255,255,255,0.03))',
    },
    {
      id: 'midnight-apple',
      label: 'Midnight Pro',
      bg: 'linear-gradient(135deg, #0f172a 0%, #1d4ed8 55%, #38bdf8 100%)',
    },
    {
      id: 'titanium-sunset',
      label: 'Titanium Sunset',
      bg: 'linear-gradient(135deg, #1f1c2c 0%, #923cb5 48%, #f97316 100%)',
    },
    {
      id: 'emerald-store',
      label: 'Emerald Retail',
      bg: 'linear-gradient(135deg, #064e3b 0%, #059669 52%, #34d399 100%)',
    },
    {
      id: 'royal-violet',
      label: 'Royal Studio',
      bg: 'linear-gradient(135deg, #1e1b4b 0%, #6d28d9 55%, #ec4899 100%)',
    },
    {
      id: 'desert-titanium',
      label: 'Desert Titanium',
      bg: 'linear-gradient(135deg, #292524 0%, #78716c 52%, #d6d3d1 100%)',
    },
  ];

  const BANNER_STORAGE_KEY = 'digimap_quiz_session_banners_v1';

  function getActiveSessionKey() {
    const sel = document.querySelector('#session-selector');
    const urlSess = new URLSearchParams(window.location.search).get('session');
    return (sel && sel.value) || urlSess || localStorage.getItem('digimap_quiz_active_session_v2') || 'default';
  }

  function loadAllBanners() {
    try {
      return JSON.parse(localStorage.getItem(BANNER_STORAGE_KEY) || '{}') || {};
    } catch {
      return {};
    }
  }

  function getSessionBannerConfig(sessionKey) {
    const all = loadAllBanners();
    return all[sessionKey] || all['default'] || {
      preset: 'none',
      title: '',
      subtitle: '',
      customImageUrl: '',
    };
  }

  function saveSessionBannerConfig(sessionKey, cfg) {
    const all = loadAllBanners();
    all[sessionKey] = cfg;
    all['default'] = cfg;
    localStorage.setItem(BANNER_STORAGE_KEY, JSON.stringify(all));
  }

  // 1. Tukar posisi tab Preferences dengan tab Hasil & Rekap
  function swapPreferencesAndResultsTabs() {
    const allBtns = Array.from(document.querySelectorAll('button, [role="tab"]'));
    const prefBtn = allBtns.find((b) => /^preferences$/i.test((b.textContent || '').trim()));
    const resBtn = allBtns.find((b) => /^hasil\s*&\s*rekap$/i.test((b.textContent || '').trim()));
    if (prefBtn && resBtn && prefBtn.parentElement === resBtn.parentElement) {
      const parent = prefBtn.parentElement;
      const children = Array.from(parent.children);
      if (children.indexOf(prefBtn) < children.indexOf(resBtn)) {
        parent.insertBefore(resBtn, prefBtn);
      }
    }
  }

  // 2. Matikan efek warna aksen selected pada Aturan Pre-Test & Post-Test
  function neutralizeQuizRulesStyling() {
    const candidates = Array.from(document.querySelectorAll('button, .card, .panel-card, [role="button"], .accordion-header, summary'));
    candidates.forEach((el) => {
      const txt = (el.textContent || '').trim();
      if (/aturan\s+pre-test\s*&\s*post-test/i.test(txt)) {
        el.classList.add('rules-neutral-btn');
        el.style.removeProperty('background');
        el.style.removeProperty('background-color');
        el.style.removeProperty('border-color');
        el.style.removeProperty('color');
      }
    });
  }

  // 3. Sinkronkan warna link akses mode staff dengan Warna Aksen yang aktif
  function syncStaffLinkAccentColor() {
    const rootStyle = getComputedStyle(document.documentElement);
    const accent =
      rootStyle.getPropertyValue('--accent').trim() ||
      rootStyle.getPropertyValue('--primary').trim() ||
      '#0a84ff';

    const staffTargets = new Set();
    document
      .querySelectorAll('#staff-mode-link, #staff-link-url, #btn-copy-staff-link, [data-staff-link], a[href*="mode=staff"], input[value*="mode=staff"]')
      .forEach((el) => staffTargets.add(el));

    document.querySelectorAll('a, code, span, div, input, button').forEach((el) => {
      const val = el.value || el.textContent || '';
      if (typeof val === 'string' && val.includes('?mode=staff') && val.length < 220) {
        staffTargets.add(el);
      }
    });

    staffTargets.forEach((el) => {
      el.style.setProperty('color', accent, 'important');
      if (el.tagName === 'INPUT' || el.tagName === 'CODE' || el.classList.contains('staff-link-box')) {
        el.style.setProperty('border-color', accent, 'important');
      }
    });
  }

  // 4. Render & kelola Theme Background Banner di Kelola Soal, View Form Kuis, & Mode Staff
  function renderHeroBannerPreview() {
    const formTab =
      document.querySelector('#tab-form') ||
      document.querySelector('[data-tab-panel="form"]') ||
      document.querySelector('#quiz-form-view') ||
      document.querySelector('main');
    if (!formTab) return;

    let bannerEl = document.querySelector('#quiz-hero-banner');
    if (!bannerEl) {
      bannerEl = document.createElement('div');
      bannerEl.id = 'quiz-hero-banner';
      bannerEl.className = 'quiz-hero-banner hidden';
      bannerEl.innerHTML = `
        <div class="quiz-hero-banner-content">
          <span class="quiz-hero-banner-tag" id="quiz-hero-banner-tag">Digimap Assessment</span>
          <h3 class="quiz-hero-banner-title" id="quiz-hero-banner-title"></h3>
          <p class="quiz-hero-banner-sub" id="quiz-hero-banner-sub"></p>
        </div>
      `;
      const firstCard = formTab.querySelector('.card, .panel-card, .glass-card, form') || formTab.firstElementChild;
      if (firstCard && firstCard.parentElement) {
        firstCard.parentElement.insertBefore(bannerEl, firstCard);
      } else {
        formTab.prepend(bannerEl);
      }
    }

    const sessionKey = getActiveSessionKey();
    const cfg = getSessionBannerConfig(sessionKey);
    const presetObj = BANNER_PRESETS.find((p) => p.id === cfg.preset) || BANNER_PRESETS[0];

    const hasCustomImg = Boolean((cfg.customImageUrl || '').trim());
    const isEnabled = cfg.preset !== 'none' || hasCustomImg || Boolean((cfg.title || '').trim());

    if (!isEnabled) {
      bannerEl.classList.add('hidden');
      return;
    }

    bannerEl.classList.remove('hidden');
    if (hasCustomImg) {
      bannerEl.style.backgroundImage = `url("${cfg.customImageUrl.trim()}")`;
    } else {
      bannerEl.style.backgroundImage = presetObj.bg;
    }

    const sel = document.querySelector('#session-selector');
    const defaultSessionTitle = sel && sel.selectedOptions?.[0]
      ? sel.selectedOptions[0].textContent.trim()
      : 'Materi Kuis Digimap';

    const titleEl = document.querySelector('#quiz-hero-banner-title');
    const subEl = document.querySelector('#quiz-hero-banner-sub');
    if (titleEl) titleEl.textContent = (cfg.title || '').trim() || defaultSessionTitle;
    if (subEl) {
      subEl.textContent = (cfg.subtitle || '').trim() || 'Lengkapi identitas staff dengan benar sebelum memulai pengerjaan soal.';
    }
  }

  function ensureBannerCustomizerUI() {
    const builderTab =
      document.querySelector('#tab-builder') ||
      document.querySelector('[data-tab-panel="builder"]') ||
      document.querySelector('#builder-view');
    if (!builderTab || document.querySelector('#banner-config-card')) return;

    const card = document.createElement('div');
    card.id = 'banner-config-card';
    card.className = 'banner-config-card card';

    const sessionKey = getActiveSessionKey();
    const cfg = getSessionBannerConfig(sessionKey);

    card.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
        <div>
          <strong style="font-size:14px;">Theme Background Banner Soal (Mode Staff &amp; Pratinjau)</strong>
          <div style="font-size:12px;opacity:0.75;margin-top:2px;">Tampilkan banner tema materi di atas soal agar lebih relevan dengan kuis yang dikerjakan.</div>
        </div>
        <button type="button" class="btn btn-glass btn-xs" id="btn-preview-banner-form">Lihat Pratinjau di View Form</button>
      </div>
      <div class="banner-preset-grid" id="banner-preset-grid">
        ${BANNER_PRESETS.map(
          (p) => `
          <button type="button" class="banner-preset-chip ${cfg.preset === p.id ? 'is-selected' : ''}" data-banner-preset="${p.id}" style="background:${p.bg};">
            ${p.label}
          </button>`
        ).join('')}
      </div>
      <div class="banner-custom-fields">
        <input type="text" class="std-input" id="banner-input-title" placeholder="Judul Banner (opsional, otomatis ikut nama sesi)..." value="${(cfg.title || '').replace(/"/g, '&quot;')}" />
        <input type="text" class="std-input" id="banner-input-subtitle" placeholder="Subjudul / Keterangan singkat banner..." value="${(cfg.subtitle || '').replace(/"/g, '&quot;')}" />
        <input type="url" class="std-input" id="banner-input-image" placeholder="URL Gambar Background (opsional, https://...)" value="${(cfg.customImageUrl || '').replace(/"/g, '&quot;')}" />
      </div>
    `;

    const anchor = builderTab.querySelector('.card, .panel-card, .builder-card') || builderTab.firstElementChild;
    if (anchor && anchor.parentElement) {
      anchor.parentElement.insertBefore(card, anchor);
    } else {
      builderTab.prepend(card);
    }

    const syncFromInputs = () => {
      const key = getActiveSessionKey();
      const current = getSessionBannerConfig(key);
      const selectedChip = card.querySelector('.banner-preset-chip.is-selected');
      const nextCfg = {
        preset: selectedChip ? selectedChip.getAttribute('data-banner-preset') : current.preset || 'none',
        title: document.querySelector('#banner-input-title')?.value || '',
        subtitle: document.querySelector('#banner-input-subtitle')?.value || '',
        customImageUrl: document.querySelector('#banner-input-image')?.value || '',
      };
      saveSessionBannerConfig(key, nextCfg);
      renderHeroBannerPreview();
    };

    card.querySelectorAll('.banner-preset-chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        card.querySelectorAll('.banner-preset-chip').forEach((c) => c.classList.remove('is-selected'));
        chip.classList.add('is-selected');
        syncFromInputs();
      });
    });

    ['#banner-input-title', '#banner-input-subtitle', '#banner-input-image'].forEach((sel) => {
      document.querySelector(sel)?.addEventListener('input', syncFromInputs);
    });

    document.querySelector('#btn-preview-banner-form')?.addEventListener('click', () => {
      syncFromInputs();
      const formBtn = Array.from(document.querySelectorAll('button, [role="tab"]')).find((b) =>
        /view form kuis/i.test((b.textContent || '').trim())
      );
      formBtn?.click();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  function refreshBannerInputsForSession() {
    const card = document.querySelector('#banner-config-card');
    if (!card) return;
    const cfg = getSessionBannerConfig(getActiveSessionKey());
    card.querySelectorAll('.banner-preset-chip').forEach((c) => {
      c.classList.toggle('is-selected', c.getAttribute('data-banner-preset') === (cfg.preset || 'none'));
    });
    const t = document.querySelector('#banner-input-title');
    const s = document.querySelector('#banner-input-subtitle');
    const u = document.querySelector('#banner-input-image');
    if (t) t.value = cfg.title || '';
    if (s) s.value = cfg.subtitle || '';
    if (u) u.value = cfg.customImageUrl || '';
  }

  function applyAllV25Enhancements() {
    swapPreferencesAndResultsTabs();
    neutralizeQuizRulesStyling();
    syncStaffLinkAccentColor();
    ensureBannerCustomizerUI();
    renderHeroBannerPreview();
  }

  // Pantau perubahan warna aksen pada atribut style/data-accent di html/body maupun klik swatch warna
  const attrObserver = new MutationObserver(() => {
    syncStaffLinkAccentColor();
    neutralizeQuizRulesStyling();
  });
  attrObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['style', 'data-accent', 'data-theme'] });
  if (document.body) {
    attrObserver.observe(document.body, { attributes: true, attributeFilter: ['style', 'data-accent', 'data-theme'] });
  }

  document.addEventListener('click', (e) => {
    const el = e.target instanceof Element ? e.target : null;
    if (!el) return;
    if (el.closest('[data-accent], .accent-swatch, .color-swatch, input[type="color"]')) {
      setTimeout(syncStaffLinkAccentColor, 30);
    }
    setTimeout(() => {
      neutralizeQuizRulesStyling();
      renderHeroBannerPreview();
    }, 40);
  });

  document.addEventListener('change', (e) => {
    const el = e.target instanceof Element ? e.target : null;
    if (!el) return;
    if (el.id === 'session-selector') {
      refreshBannerInputsForSession();
      renderHeroBannerPreview();
    }
    setTimeout(syncStaffLinkAccentColor, 30);
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      applyAllV25Enhancements();
      setTimeout(applyAllV25Enhancements, 400);
    });
  } else {
    applyAllV25Enhancements();
    setTimeout(applyAllV25Enhancements, 400);
  }
})();
// --- V25 UI ENHANCEMENTS END ---


// --- V26 CONCENTRIC SWITCHER START ---
(() => {
  function syncPrePostOuterCapsule() {
    const candidates = Array.from(document.querySelectorAll('#btn-mode-pre, #btn-mode-post, [data-quiz-type], [data-mode], button'));
    const preBtn = candidates.find((el) => /^pre-test$/i.test((el.textContent || '').trim()));
    if (preBtn && preBtn.parentElement) {
      const wrap = preBtn.parentElement;
      wrap.classList.add('pre-post-switch-wrap');
      wrap.style.setProperty('border-radius', '999px', 'important');
      wrap.style.setProperty('padding', '4px', 'important');
      Array.from(wrap.children).forEach((child) => {
        child.style.setProperty('border-radius', '999px', 'important');
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', syncPrePostOuterCapsule);
  } else {
    syncPrePostOuterCapsule();
  }
  setTimeout(syncPrePostOuterCapsule, 300);
})();
// --- V26 CONCENTRIC SWITCHER END ---


// --- V33 AUTO-ADAPTIVE WIDTH START ---
(() => {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');

  function measureTextWidth(text, el) {
    if (!ctx || !el) return 0;
    const cs = getComputedStyle(el);
    ctx.font = `${cs.fontWeight || '500'} ${cs.fontSize || '14px'} ${cs.fontFamily || '-apple-system, sans-serif'}`;
    return Math.ceil(ctx.measureText(text || '').width);
  }

  function fitSelectToText(sel) {
    if (!sel || !(sel instanceof HTMLSelectElement)) return;
    const opt = sel.selectedOptions && sel.selectedOptions[0];
    const label = opt ? opt.textContent.trim() : '';
    const textW = measureTextWidth(label, sel);
    // Padding kiri (18px) + area panah kanan (38px)
    const idealW = textW + 56;
    sel.style.setProperty('width', `${idealW}px`, 'important');
    sel.style.setProperty('max-width', '100%', 'important');
  }

  function fitNumberInputToValue(inp) {
    if (!inp || !(inp instanceof HTMLInputElement)) return;
    const valStr = String(inp.value || inp.placeholder || '20');
    const textW = measureTextWidth(valStr, inp);
    // Padding kiri (14px) + ruang spinner angka kanan (32px)
    const idealW = Math.max(82, textW + 58);
    inp.style.setProperty('width', `${idealW}px`, 'important');
  }

  function refreshAllAdaptiveFields() {
    document
      .querySelectorAll('#session-selector, #session-manager-bar select, #tab-builder select, .builder-card select, .question-card select, #results-filter-session, #results-filter-trainer, #results-filter-status')
      .forEach(fitSelectToText);

    document
      .querySelectorAll('#tab-builder input[type="number"], .builder-card input[type="number"], .question-card input[type="number"], .b-points')
      .forEach(fitNumberInputToValue);
  }

  document.addEventListener('change', (e) => {
    const t = e.target;
    if (t instanceof HTMLSelectElement) fitSelectToText(t);
    if (t instanceof HTMLInputElement && t.type === 'number') fitNumberInputToValue(t);
  });

  document.addEventListener('input', (e) => {
    const t = e.target;
    if (t instanceof HTMLInputElement && t.type === 'number') fitNumberInputToValue(t);
  });

  const observer = new MutationObserver(() => {
    refreshAllAdaptiveFields();
  });

  if (document.body) {
    observer.observe(document.body, { childList: true, subtree: true });
  }

  window.addEventListener('resize', refreshAllAdaptiveFields);

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      refreshAllAdaptiveFields();
      setTimeout(refreshAllAdaptiveFields, 300);
    });
  } else {
    refreshAllAdaptiveFields();
    setTimeout(refreshAllAdaptiveFields, 300);
  }
})();
// --- V33 AUTO-ADAPTIVE WIDTH END ---


// --- V35 DISCARD UNSAVED CHANGES START ---
(() => {
  let savedStorageSnapshot = null;

  function captureCleanSnapshot() {
    const snap = {};
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.toLowerCase().includes('digimap')) {
        snap[k] = localStorage.getItem(k);
      }
    }
    savedStorageSnapshot = snap;
  }

  function isBannerVisible(banner) {
    if (!banner) return false;
    if (banner.classList.contains('hidden')) return false;
    const cs = getComputedStyle(banner);
    return cs.display !== 'none' && cs.visibility !== 'hidden';
  }

  function findUnsavedBannerAndSaveBtn() {
    const allBtns = Array.from(document.querySelectorAll('button'));
    const saveBtn = allBtns.find((b) => /simpan sekarang/i.test((b.textContent || '').trim()));
    if (!saveBtn) return { banner: null, saveBtn: null };

    let el = saveBtn.parentElement;
    while (el && el !== document.body) {
      if (/perubahan soal yang belum disimpan/i.test(el.textContent || '')) {
        return { banner: el, saveBtn };
      }
      el = el.parentElement;
    }
    return { banner: saveBtn.parentElement, saveBtn };
  }

  function handleDiscardChanges() {
    // 1. Pulihkan snapshot localStorage terakhir sebelum diedit
    if (savedStorageSnapshot) {
      Object.entries(savedStorageSnapshot).forEach(([k, v]) => {
        if (v === null) localStorage.removeItem(k);
        else localStorage.setItem(k, v);
      });
    }

    // 2. Muat ulang sesi aktif agar seluruh kartu soal & pengaturan kembali ke data tersimpan
    const sel = document.querySelector('#session-selector');
    if (sel) {
      sel.dispatchEvent(new Event('change', { bubbles: true }));
    }

    // 3. Sembunyikan banner perubahan belum disimpan & perbarui snapshot
    const { banner } = findUnsavedBannerAndSaveBtn();
    if (banner) {
      banner.classList.add('hidden');
      banner.style.display = 'none';
    }

    // Jika state di memori masih menandai dirty, reload halaman secara halus setelah memulihkan storage
    setTimeout(() => {
      const check = findUnsavedBannerAndSaveBtn();
      if (check.banner && isBannerVisible(check.banner)) {
        window.location.reload();
      } else {
        captureCleanSnapshot();
      }
    }, 120);
  }

  function ensureDiscardButton() {
    const { banner, saveBtn } = findUnsavedBannerAndSaveBtn();
    if (!banner || !saveBtn) return;

    // Jika banner sedang tersembunyi (state bersih), simpan snapshot terbaru
    if (!isBannerVisible(banner)) {
      captureCleanSnapshot();
    }

    if (document.querySelector('#btn-discard-builder')) return;

    let wrap = saveBtn.parentElement;
    if (!wrap || !wrap.classList.contains('unsaved-actions-wrap')) {
      wrap = document.createElement('div');
      wrap.className = 'unsaved-actions-wrap';
      saveBtn.parentElement.insertBefore(wrap, saveBtn);
      wrap.appendChild(saveBtn);
    }

    const discardBtn = document.createElement('button');
    discardBtn.type = 'button';
    discardBtn.id = 'btn-discard-builder';
    discardBtn.className = 'btn btn-glass btn-discard-changes';
    discardBtn.textContent = 'Batalkan';
    discardBtn.addEventListener('click', handleDiscardChanges);

    wrap.insertBefore(discardBtn, saveBtn);

    // Perbarui snapshot bersih setiap kali tombol Simpan Sekarang diklik
    saveBtn.addEventListener('click', () => {
      setTimeout(captureCleanSnapshot, 150);
    });
  }

  const observer = new MutationObserver(() => {
    ensureDiscardButton();
  });

  if (document.body) {
    observer.observe(document.body, { childList: true, subtree: true, attributes: true });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      captureCleanSnapshot();
      ensureDiscardButton();
      setTimeout(ensureDiscardButton, 350);
    });
  } else {
    captureCleanSnapshot();
    ensureDiscardButton();
    setTimeout(ensureDiscardButton, 350);
  }
})();
// --- V35 DISCARD UNSAVED CHANGES END ---


// --- V36 CONCENTRIC TAB BAR START ---
(() => {
  function syncMainTabBarRadius() {
    const allBtns = Array.from(document.querySelectorAll('button, [role="tab"]'));
    const formTabBtn = allBtns.find((b) => /^view form kuis$/i.test((b.textContent || '').trim()));
    if (formTabBtn && formTabBtn.parentElement) {
      const wrap = formTabBtn.parentElement;
      wrap.classList.add('main-nav-tabs-wrap');
      wrap.style.setProperty('border-radius', '999px', 'important');
      wrap.style.setProperty('padding', '4px', 'important');
      Array.from(wrap.children).forEach((child) => {
        child.style.setProperty('border-radius', '999px', 'important');
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', syncMainTabBarRadius);
  } else {
    syncMainTabBarRadius();
  }
  setTimeout(syncMainTabBarRadius, 300);
})();
// --- V36 CONCENTRIC TAB BAR END ---

init();




// --- V53 PERSONALIZE PANEL & THEME RELOCATION START ---
(() => {
  const FALLBACK_GAS_URL = 'https://script.google.com/macros/s/AKfycbwZkne6u-vbdD_w5I3uR9AUHbx3peKIuu3yDG_59noP28lAEOCQ7_J761S_keCEAj4fqA/exec';
  const BANNER_STORAGE_KEY = 'digimap_quiz_session_banners_v1';
  const BANNER_PRESETS = {
    'none': 'linear-gradient(135deg, rgba(255,255,255,0.08), rgba(255,255,255,0.03))',
    'midnight-apple': 'linear-gradient(135deg, #0f172a 0%, #1d4ed8 55%, #38bdf8 100%)',
    'titanium-sunset': 'linear-gradient(135deg, #1f1c2c 0%, #923cb5 48%, #f97316 100%)',
    'emerald-store': 'linear-gradient(135deg, #064e3b 0%, #059669 52%, #34d399 100%)',
    'royal-violet': 'linear-gradient(135deg, #1e1b4b 0%, #6d28d9 55%, #ec4899 100%)',
    'desert-titanium': 'linear-gradient(135deg, #292524 0%, #78716c 52%, #d6d3d1 100%)',
  };

  let cachedBanners = null;
  let isPersonalizeOpen = false;
  let isDragging = false;
  let dragStartX = 0;
  let dragStartY = 0;
  let startPosX = 50;
  let startPosY = 50;
  let initialCloudResolved = false;

  function cleanCropMarker(text) {
    return String(text || '').replace(/\s*\[crop:[^\]]*\]/g, '').trim();
  }

  function parsePresetAndCrop(rawPreset) {
    const str = String(rawPreset || 'none');
    const [basePreset, cropPart] = str.split('|');
    if (cropPart) {
      const parts = cropPart.split(',').map(Number);
      if (parts.length === 3 && parts.every((n) => !Number.isNaN(n))) {
        return { preset: basePreset || 'none', posX: parts[0], posY: parts[1], zoom: parts[2] };
      }
    }
    return { preset: basePreset || 'none', posX: null, posY: null, zoom: null };
  }

  function encodePresetWithCrop(cfg) {
    const base = (cfg.preset || 'none').split('|')[0];
    return `${base}|${Math.round(cfg.posX)},${Math.round(cfg.posY)},${Math.round(cfg.zoom)}`;
  }

  function isStaffMode() {
    const p = new URLSearchParams(window.location.search);
    return p.get('mode') === 'staff' || document.body.classList.contains('staff-mode');
  }

  function hasAnyCachedBanner() {
    try {
      const raw = JSON.parse(localStorage.getItem(BANNER_STORAGE_KEY) || '{}');
      return Object.values(raw).some((b) => b && (b.customImageUrl || (b.preset && b.preset !== 'none') || b.title));
    } catch {
      return false;
    }
  }

  function setInitialLoadingSkeleton(active) {
    const bannerEl = document.querySelector('#quiz-hero-banner');
    if (!bannerEl) return;
    if (active && isStaffMode() && !hasAnyCachedBanner() && !initialCloudResolved) {
      bannerEl.classList.remove('hidden');
      bannerEl.classList.add('is-banner-loading');
    } else {
      bannerEl.classList.remove('is-banner-loading');
    }
  }

  function getCurrentSessionObj() {
    try {
      if (typeof getActiveSession === 'function') {
        const s = getActiveSession();
        if (s) return s;
      }
    } catch {}
    try {
      if (typeof state !== 'undefined' && Array.isArray(state.sessions) && state.sessions.length) {
        const urlSessId = new URLSearchParams(window.location.search).get('session');
        const targetId = urlSessId || state.activeSessionId;
        return state.sessions.find((s) => s.id === targetId) || state.sessions[0];
      }
    } catch {}
    return null;
  }

  function getActiveSessionKey() {
    const sess = getCurrentSessionObj();
    if (sess && sess.id) return sess.id;
    const sel = document.querySelector('#session-selector');
    const urlSess = new URLSearchParams(window.location.search).get('session');
    return (sel && sel.value) || urlSess || 'default';
  }

  function loadAllBannersLocal() {
    if (cachedBanners) return cachedBanners;
    try {
      cachedBanners = JSON.parse(localStorage.getItem(BANNER_STORAGE_KEY) || '{}') || {};
    } catch {
      cachedBanners = {};
    }
    return cachedBanners;
  }

  function normalizeBannerCfg(raw) {
    const cfg = raw || {};
    const imgUrl = String(cfg.customImageUrl || cfg.imageUrl || cfg.bannerImage || '').trim();
    const parsed = parsePresetAndCrop(cfg.preset || cfg.bannerPreset || (imgUrl ? 'custom' : 'none'));
    const posX = typeof cfg.posX === 'number' ? cfg.posX : (typeof cfg.bannerPosX === 'number' ? cfg.bannerPosX : (parsed.posX ?? 50));
    const posY = typeof cfg.posY === 'number' ? cfg.posY : (typeof cfg.bannerPosY === 'number' ? cfg.bannerPosY : (parsed.posY ?? 50));
    const zoom = typeof cfg.zoom === 'number' ? cfg.zoom : (typeof cfg.bannerZoom === 'number' ? cfg.bannerZoom : (parsed.zoom ?? 100));
    let presetVal = parsed.preset;
    if (imgUrl && presetVal === 'none') presetVal = 'custom';
    return {
      preset: presetVal,
      title: cleanCropMarker(cfg.title || cfg.bannerTitle || ''),
      subtitle: cleanCropMarker(cfg.subtitle || cfg.bannerSubtitle || ''),
      customImageUrl: imgUrl,
      posX: Math.min(100, Math.max(0, posX)),
      posY: Math.min(100, Math.max(0, posY)),
      zoom: Math.min(250, Math.max(100, zoom)),
      updatedAt: Number(cfg.updatedAt) || 0,
    };
  }

  function getEffectiveBannerConfig(sessionKey) {
    const sess = getCurrentSessionObj();
    let cloudBanner = null;
    if (sess) {
      const fromCfg = sess.config && sess.config.banner && typeof sess.config.banner === 'object'
        ? sess.config.banner
        : null;
      const hasTop = sess.bannerImage || sess.bannerPreset || sess.bannerTitle || sess.bannerSubtitle;
      if (fromCfg || hasTop) {
        cloudBanner = normalizeBannerCfg({
          ...(hasTop ? sess : {}),
          ...(fromCfg || {}),
        });
      }
    }

    const allLocal = loadAllBannersLocal();
    const localBanner = allLocal[sessionKey] ? normalizeBannerCfg(allLocal[sessionKey]) : null;

    if (cloudBanner && localBanner) {
      return cloudBanner.updatedAt >= localBanner.updatedAt ? cloudBanner : localBanner;
    }
    if (cloudBanner) return cloudBanner;
    if (localBanner) return localBanner;

    const titleInp = document.querySelector('#banner-input-title');
    const subInp = document.querySelector('#banner-input-subtitle');
    return normalizeBannerCfg({
      customImageUrl: '',
      title: titleInp ? titleInp.value.trim() : '',
      subtitle: subInp ? subInp.value.trim() : '',
      preset: 'none',
    });
  }

  function saveBannerToSessionAndLocal(sessionKey, cfg) {
    const normalized = normalizeBannerCfg({ ...cfg, updatedAt: Date.now() });
    const encodedPreset = encodePresetWithCrop(normalized);

    const all = loadAllBannersLocal();
    all[sessionKey] = normalized;
    all['default'] = normalized;
    cachedBanners = all;
    try {
      localStorage.setItem(BANNER_STORAGE_KEY, JSON.stringify(all));
    } catch {}

    const sess = getCurrentSessionObj();
    if (sess) {
      if (!sess.config || typeof sess.config !== 'object') sess.config = {};
      sess.config.banner = normalized;
      sess.bannerPreset = encodedPreset;
      sess.bannerTitle = normalized.title;
      sess.bannerSubtitle = normalized.subtitle;
      sess.bannerImage = normalized.customImageUrl;
      sess.bannerPosX = normalized.posX;
      sess.bannerPosY = normalized.posY;
      sess.bannerZoom = normalized.zoom;
      try {
        if (typeof saveLocalStore === 'function') saveLocalStore();
      } catch {}
    }

    return normalized;
  }

  async function syncBannerToGoogleSheets(sessionKey, cfg, statusEl) {
    const saved = saveBannerToSessionAndLocal(sessionKey, cfg);
    const sess = getCurrentSessionObj();

    const titleInp = document.querySelector('#banner-input-title');
    const subInp = document.querySelector('#banner-input-subtitle');
    if (titleInp && saved.title) titleInp.value = saved.title;
    if (subInp) subInp.value = saved.subtitle;

    if (!sess) {
      if (statusEl) statusEl.textContent = 'Sesi aktif belum ditemukan, muat ulang halaman.';
      return;
    }

    if (statusEl) statusEl.textContent = 'Menyimpan ke Google Sheets...';

    try {
      let res = null;
      if (typeof gasPost === 'function') {
        res = await gasPost({ action: 'saveSession', session: sess });
      } else {
        const targetUrl = (typeof EMBEDDED_GAS_URL === 'string' && EMBEDDED_GAS_URL) ? EMBEDDED_GAS_URL : FALLBACK_GAS_URL;
        if (!targetUrl) {
          if (statusEl) statusEl.textContent = 'URL Google Apps Script belum ditemukan.';
          return;
        }
        const r = await fetch(targetUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify({ action: 'saveSession', session: sess }),
        });
        res = await r.json().catch(() => ({ ok: r.ok }));
      }

      if (res && res.ok === false) {
        if (statusEl) statusEl.textContent = `Gagal simpan server: ${res.error || 'cek ukuran gambar'}`;
      } else {
        if (statusEl) statusEl.textContent = 'Tersimpan ke Google Sheets & tersinkron ke semua perangkat!';
      }
    } catch {
      if (statusEl) statusEl.textContent = 'Gagal terhubung ke Google Sheets.';
    }
  }

  function compressImageToDataUrl(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          let maxW = 580;
          let quality = 0.58;
          let dataUrl = '';

          for (let attempt = 0; attempt < 7; attempt++) {
            const scale = img.width > maxW ? maxW / img.width : 1;
            const canvas = document.createElement('canvas');
            canvas.width = Math.max(200, Math.round(img.width * scale));
            canvas.height = Math.max(84, Math.round(img.height * scale));
            const ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
            dataUrl = canvas.toDataURL('image/jpeg', quality);
            if (dataUrl.length <= 15000) break;
            maxW = Math.round(maxW * 0.78);
            quality = Math.max(0.28, quality - 0.08);
          }

          resolve(dataUrl);
        };
        img.onerror = reject;
        img.src = reader.result;
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  // Hilangkan kolom URL gambar background dari tab Kelola Soal / section Theme Background Banner Soal
  function removeImageUrlField(rootEl) {
    if (!rootEl) return;
    const imgInput = rootEl.querySelector('#banner-input-image');
    if (imgInput) {
      const fieldWrapper = imgInput.closest('.form-group, .field-group, .input-group, label, div');
      if (fieldWrapper && fieldWrapper !== rootEl && !fieldWrapper.querySelector('#banner-input-title, #banner-input-subtitle')) {
        fieldWrapper.remove();
      } else {
        imgInput.remove();
      }
    }
    rootEl.querySelectorAll('label, .field-label, span, p').forEach((lbl) => {
      if (/url gambar background/i.test((lbl.textContent || '').trim())) {
        const box = lbl.closest('.form-group, .field-group, .input-group, div');
        if (box && box !== rootEl && !box.querySelector('#banner-input-title, #banner-input-subtitle')) {
          box.remove();
        } else {
          lbl.remove();
        }
      }
    });
  }

  // Temukan section "Theme Background Banner Soal (Mode Staff & Pratinjau)" di Kelola Soal & pindahkan ke slot dalam panel Personalize
  function relocateThemeBannerSection() {
    const slot = document.querySelector('#quiz-banner-theme-slot');
    let themeSection = document.querySelector('#banner-customizer-card, #banner-theme-section, [data-banner-theme-section]');

    if (!themeSection) {
      const presetBtn = document.querySelector('[data-banner-preset]');
      if (presetBtn) {
        themeSection = presetBtn.closest('.card, .glass-card, .panel, section, .builder-section') || presetBtn.parentElement?.parentElement;
      }
    }

    if (!themeSection) {
      const heading = Array.from(document.querySelectorAll('h2, h3, h4, .section-title, .card-title')).find((el) =>
        /theme background banner soal/i.test(el.textContent || '')
      );
      if (heading) {
        themeSection = heading.closest('.card, .glass-card, .panel, section, .builder-section') || heading.parentElement;
      }
    }

    if (!themeSection) return;
    themeSection.setAttribute('data-banner-theme-section', '1');
    removeImageUrlField(themeSection);

    if (slot && themeSection.parentElement !== slot) {
      slot.appendChild(themeSection);
    }
  }

  function applyBannerVisuals() {
    const bannerEl = document.querySelector('#quiz-hero-banner');
    if (!bannerEl) return;

    let bgLayer = bannerEl.querySelector('.quiz-hero-banner-bg');
    if (!bgLayer) {
      bgLayer = document.createElement('div');
      bgLayer.className = 'quiz-hero-banner-bg';
      bannerEl.prepend(bgLayer);
    }

    let gridLayer = bannerEl.querySelector('.quiz-banner-grid-overlay');
    if (!gridLayer) {
      gridLayer = document.createElement('div');
      gridLayer.className = 'quiz-banner-grid-overlay';
      bannerEl.appendChild(gridLayer);
    }

    const sessionKey = getActiveSessionKey();
    const cfg = getEffectiveBannerConfig(sessionKey);
    const hasCustomImg = Boolean((cfg.customImageUrl || '').trim());
    const isEnabled = cfg.preset !== 'none' || hasCustomImg || Boolean((cfg.title || '').trim());

    // Di Mode Staff, sembunyikan banner jika memang tidak diatur.
    // Di Mode Trainer (Form Kuis), tetap tampilkan banner agar tombol "Personalize" selalu mudah diakses.
    if (!isEnabled && isStaffMode()) {
      bannerEl.classList.add('hidden');
      document.querySelector('#quiz-banner-crop-bar')?.classList.remove('is-open');
      return;
    }

    bannerEl.classList.remove('hidden');
    bannerEl.style.setProperty('background-image', 'none', 'important');

    const nextBg = hasCustomImg
      ? `url("${cfg.customImageUrl.trim()}")`
      : (BANNER_PRESETS[cfg.preset] || BANNER_PRESETS['none']);

    if (bgLayer.dataset.lastBg !== nextBg) {
      bgLayer.dataset.lastBg = nextBg;
      bgLayer.style.setProperty('background-image', nextBg, 'important');
    }

    bgLayer.style.setProperty('background-position', `${cfg.posX}% ${cfg.posY}%`, 'important');
    bgLayer.style.setProperty('transform-origin', `${cfg.posX}% ${cfg.posY}%`, 'important');
    bgLayer.style.setProperty('transform', `scale(${(cfg.zoom || 100) / 100})`, 'important');

    const sel = document.querySelector('#session-selector');
    const defaultSessionTitle = sel && sel.selectedOptions?.[0]
      ? sel.selectedOptions[0].textContent.trim()
      : 'Materi Kuis Digimap';

    const titleEl = document.querySelector('#quiz-hero-banner-title');
    const subEl = document.querySelector('#quiz-hero-banner-sub');
    const nextTitle = cleanCropMarker(cfg.title) || defaultSessionTitle;
    const nextSub = cleanCropMarker(cfg.subtitle) || 'Lengkapi identitas staff dengan benar sebelum memulai pengerjaan soal.';
    if (titleEl && titleEl.textContent !== nextTitle) titleEl.textContent = nextTitle;
    if (subEl && subEl.textContent !== nextSub) subEl.textContent = nextSub;

    const coordPill = document.querySelector('#quiz-banner-coord-pill');
    if (coordPill) {
      coordPill.textContent = `Zoom: ${Math.round(cfg.zoom)}% • Posisi: ${Math.round(cfg.posX)}%, ${Math.round(cfg.posY)}%`;
    }
    const zoomSlider = document.querySelector('#quiz-banner-zoom-slider');
    if (zoomSlider && document.activeElement !== zoomSlider) {
      zoomSlider.value = String(Math.round(cfg.zoom));
    }

    ensureBannerPersonalizeControls(bannerEl);
    relocateThemeBannerSection();
  }

  function ensureBannerPersonalizeControls(bannerEl) {
    if (isStaffMode()) {
      bannerEl.querySelector('.quiz-banner-edit-trigger')?.remove();
      document.querySelector('#quiz-banner-crop-bar')?.remove();
      return;
    }

    let triggerBtn = bannerEl.querySelector('.quiz-banner-edit-trigger');
    if (!triggerBtn) {
      triggerBtn = document.createElement('button');
      triggerBtn.type = 'button';
      triggerBtn.className = 'quiz-banner-edit-trigger';
      triggerBtn.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="4" y1="21" x2="4" y2="14"></line><line x1="4" y1="10" x2="4" y2="3"></line><line x1="12" y1="21" x2="12" y2="12"></line><line x1="12" y1="8" x2="12" y2="3"></line><line x1="20" y1="21" x2="20" y2="16"></line><line x1="20" y1="12" x2="20" y2="3"></line><line x1="1" y1="14" x2="7" y2="14"></line><line x1="9" y1="8" x2="15" y2="8"></line><line x1="17" y1="16" x2="23" y2="16"></line></svg><span>Personalize</span>';
      bannerEl.appendChild(triggerBtn);

      triggerBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        isPersonalizeOpen = !isPersonalizeOpen;
        bannerEl.classList.toggle('is-cropping', isPersonalizeOpen);
        const cropBarEl = document.querySelector('#quiz-banner-crop-bar');
        cropBarEl?.classList.toggle('is-open', isPersonalizeOpen);
        triggerBtn.innerHTML = isPersonalizeOpen ? '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"></polyline></svg><span>Selesai</span>' : '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="4" y1="21" x2="4" y2="14"></line><line x1="4" y1="10" x2="4" y2="3"></line><line x1="12" y1="21" x2="12" y2="12"></line><line x1="12" y1="8" x2="12" y2="3"></line><line x1="20" y1="21" x2="20" y2="16"></line><line x1="20" y1="12" x2="20" y2="3"></line><line x1="1" y1="14" x2="7" y2="14"></line><line x1="9" y1="8" x2="15" y2="8"></line><line x1="17" y1="16" x2="23" y2="16"></line></svg><span>Personalize</span>';
        if (isPersonalizeOpen) relocateThemeBannerSection();
      });
    }

    let cropBar = document.querySelector('#quiz-banner-crop-bar');
    if (!cropBar && bannerEl.parentElement) {
      cropBar = document.createElement('div');
      cropBar.id = 'quiz-banner-crop-bar';
      cropBar.className = 'quiz-banner-crop-bar';
      cropBar.innerHTML = `
        <div class="quiz-banner-personalize-top">
          <div class="quiz-banner-crop-controls">
            <span style="font-size:12px;font-weight:600;">Geser gambar pada banner</span>
            <label class="quiz-banner-zoom-group">
              <span>Zoom</span>
              <input type="range" id="quiz-banner-zoom-slider" min="100" max="250" step="1" value="100" />
            </label>
            <span class="quiz-banner-coord-pill" id="quiz-banner-coord-pill">Zoom: 100% • Posisi: 50%, 50%</span>
          </div>
          <div class="quiz-banner-crop-actions">
            <label class="btn btn-glass" style="margin:0;">
              Upload Gambar
              <input type="file" id="quiz-banner-file-input" accept="image/*" style="display:none;" />
            </label>
            <button type="button" class="btn btn-glass" id="quiz-banner-reset-crop">Reset</button>
            <button type="button" class="btn btn-primary" id="quiz-banner-save-sync">Simpan &amp; Sync</button>
          </div>
        </div>
        <div id="quiz-banner-theme-slot"></div>
        <div id="quiz-banner-sync-note" style="width:100%;font-size:11.5px;opacity:0.85;"></div>
      `;
      bannerEl.insertAdjacentElement('afterend', cropBar);

      bannerEl.addEventListener('pointerdown', (e) => {
        if (!isPersonalizeOpen) return;
        if (e.target instanceof Element && e.target.closest('button, input, label')) return;
        isDragging = true;
        dragStartX = e.clientX;
        dragStartY = e.clientY;
        const cfg = getEffectiveBannerConfig(getActiveSessionKey());
        startPosX = cfg.posX;
        startPosY = cfg.posY;
        bannerEl.setPointerCapture(e.pointerId);
      });

      bannerEl.addEventListener('pointermove', (e) => {
        if (!isPersonalizeOpen || !isDragging) return;
        const rect = bannerEl.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const dxPct = ((e.clientX - dragStartX) / rect.width) * 100;
        const dyPct = ((e.clientY - dragStartY) / rect.height) * 100;
        const key = getActiveSessionKey();
        const cfg = getEffectiveBannerConfig(key);
        cfg.posX = Math.min(100, Math.max(0, startPosX - dxPct));
        cfg.posY = Math.min(100, Math.max(0, startPosY - dyPct));
        saveBannerToSessionAndLocal(key, cfg);
        applyBannerVisuals();
      });

      const endDrag = (e) => {
        if (!isDragging) return;
        isDragging = false;
        try { bannerEl.releasePointerCapture(e.pointerId); } catch {}
      };
      bannerEl.addEventListener('pointerup', endDrag);
      bannerEl.addEventListener('pointercancel', endDrag);

      cropBar.querySelector('#quiz-banner-zoom-slider')?.addEventListener('input', (e) => {
        const key = getActiveSessionKey();
        const cfg = getEffectiveBannerConfig(key);
        cfg.zoom = Number(e.target.value) || 100;
        saveBannerToSessionAndLocal(key, cfg);
        applyBannerVisuals();
      });

      cropBar.querySelector('#quiz-banner-file-input')?.addEventListener('change', async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const note = document.querySelector('#quiz-banner-sync-note');
        if (note) note.textContent = 'Mengompresi gambar...';
        try {
          const dataUrl = await compressImageToDataUrl(file);
          const key = getActiveSessionKey();
          const cfg = getEffectiveBannerConfig(key);
          cfg.preset = 'custom';
          cfg.customImageUrl = dataUrl;
          cfg.posX = 50;
          cfg.posY = 50;
          cfg.zoom = 100;
          const saved = saveBannerToSessionAndLocal(key, cfg);
          applyBannerVisuals();
          await syncBannerToGoogleSheets(key, saved, note);
        } catch {
          if (note) note.textContent = 'Gagal memproses gambar.';
        }
      });

      cropBar.querySelector('#quiz-banner-reset-crop')?.addEventListener('click', () => {
        const key = getActiveSessionKey();
        const cfg = getEffectiveBannerConfig(key);
        cfg.posX = 50;
        cfg.posY = 50;
        cfg.zoom = 100;
        const saved = saveBannerToSessionAndLocal(key, cfg);
        applyBannerVisuals();
        syncBannerToGoogleSheets(key, saved, document.querySelector('#quiz-banner-sync-note'));
      });

      cropBar.querySelector('#quiz-banner-save-sync')?.addEventListener('click', async () => {
        const key = getActiveSessionKey();
        const saved = saveBannerToSessionAndLocal(key, getEffectiveBannerConfig(key));
        await syncBannerToGoogleSheets(key, saved, document.querySelector('#quiz-banner-sync-note'));
      });
    }
  }

  if (typeof renderHeroBannerPreview === 'function') {
    const origRenderHeroBannerPreview = renderHeroBannerPreview;
    renderHeroBannerPreview = function (...args) {
      const res = origRenderHeroBannerPreview.apply(this, args);
      applyBannerVisuals();
      return res;
    };
  }

  if (typeof ensureBannerCustomizerUI === 'function') {
    const origEnsureBannerCustomizerUI = ensureBannerCustomizerUI;
    ensureBannerCustomizerUI = function (...args) {
      const res = origEnsureBannerCustomizerUI.apply(this, args);
      relocateThemeBannerSection();
      return res;
    };
  }

  if (typeof syncFromCloud === 'function') {
    const origSyncFromCloud = syncFromCloud;
    syncFromCloud = async function (...args) {
      const res = await origSyncFromCloud.apply(this, args);
      const sess = getCurrentSessionObj();
      if (sess && sess.id) {
        const fromCfg = sess.config && sess.config.banner ? sess.config.banner : null;
        const hasTop = sess.bannerImage || sess.bannerPreset || sess.bannerTitle || sess.bannerSubtitle;
        if (fromCfg || hasTop) {
          const all = loadAllBannersLocal();
          all[sess.id] = normalizeBannerCfg({ ...(hasTop ? sess : {}), ...(fromCfg || {}) });
          all['default'] = all[sess.id];
          cachedBanners = all;
          try { localStorage.setItem(BANNER_STORAGE_KEY, JSON.stringify(all)); } catch {}
        }
      }
      applyBannerVisuals();
      return res;
    };
  }

  // Tangkap respons ?action=init seketika tanpa menunggu ?action=recap selesai
  const prevFetch = window.fetch.bind(window);
  window.fetch = async function (...args) {
    const res = await prevFetch(...args);
    const urlStr = typeof args[0] === 'string' ? args[0] : (args[0]?.url || '');
    if (urlStr.includes('action=init')) {
      res.clone().json().then((data) => {
        initialCloudResolved = true;
        setInitialLoadingSkeleton(false);
        if (!data || !Array.isArray(data.sessions)) return;
        const all = loadAllBannersLocal();
        const urlSess = new URLSearchParams(window.location.search).get('session');
        data.sessions.forEach((s) => {
          if (!s || !s.id) return;
          const cfgBanner = s.config && s.config.banner ? s.config.banner : null;
          const hasTop = s.bannerImage || s.bannerPreset || s.bannerTitle || s.bannerSubtitle;
          if (cfgBanner || hasTop) {
            const merged = normalizeBannerCfg({ ...(hasTop ? s : {}), ...(cfgBanner || {}) });
            all[s.id] = merged;
            if (!urlSess || s.id === urlSess) all['default'] = merged;
          }
        });
        cachedBanners = all;
        try { localStorage.setItem(BANNER_STORAGE_KEY, JSON.stringify(all)); } catch {}
        applyBannerVisuals();
      }).catch(() => {
        initialCloudResolved = true;
        setInitialLoadingSkeleton(false);
      });
    }
    return res;
  };

  document.addEventListener('click', (e) => {
    const el = e.target instanceof Element ? e.target : null;
    if (!el) return;
    if (el.closest('[data-banner-preset]')) {
      setTimeout(() => {
        const key = getActiveSessionKey();
        const presetId = el.closest('[data-banner-preset]').getAttribute('data-banner-preset') || 'none';
        const cfg = getEffectiveBannerConfig(key);
        cfg.preset = presetId;
        if (presetId !== 'none') cfg.customImageUrl = '';
        saveBannerToSessionAndLocal(key, cfg);
        applyBannerVisuals();
        syncBannerToGoogleSheets(key, cfg, document.querySelector('#quiz-banner-sync-note'));
      }, 60);
    } else if (el.closest('button, [role="tab"]')) {
      setTimeout(applyBannerVisuals, 60);
    }
  });

  document.addEventListener('change', (e) => {
    const el = e.target instanceof Element ? e.target : null;
    if (!el) return;
    if (['banner-input-title', 'banner-input-subtitle'].includes(el.id)) {
      const key = getActiveSessionKey();
      const cfg = getEffectiveBannerConfig(key);
      if (el.id === 'banner-input-title') cfg.title = cleanCropMarker(el.value);
      if (el.id === 'banner-input-subtitle') cfg.subtitle = cleanCropMarker(el.value);
      saveBannerToSessionAndLocal(key, cfg);
      applyBannerVisuals();
      syncBannerToGoogleSheets(key, cfg, document.querySelector('#quiz-banner-sync-note'));
    }
    if (el.id === 'session-selector') {
      setTimeout(applyBannerVisuals, 50);
    }
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      setInitialLoadingSkeleton(true);
      applyBannerVisuals();
      setTimeout(applyBannerVisuals, 350);
    });
  } else {
    setInitialLoadingSkeleton(true);
    applyBannerVisuals();
    setTimeout(applyBannerVisuals, 350);
  }
  setTimeout(() => {
    initialCloudResolved = true;
    setInitialLoadingSkeleton(false);
  }, 4500);
})();
// --- V53 PERSONALIZE PANEL & THEME RELOCATION END ---



// --- V54 MOBILE TAB AUTO-SCROLL START ---
(() => {
  document.addEventListener('click', (e) => {
    const tab = e.target instanceof Element
      ? e.target.closest('[role="tab"], .tab-btn, .tab-item, .nav-tab, .main-tab')
      : null;
    if (!tab) return;
    setTimeout(() => {
      try {
        tab.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
      } catch {}
    }, 40);
  });
})();
// --- V54 MOBILE TAB AUTO-SCROLL END ---



// --- V56 COMPACT AKSI CEK POPUP START ---
(() => {
  let activeRowButtons = {};

  function ensureAksiCekModal() {
    let backdrop = document.querySelector('#aksi-cek-backdrop');
    if (backdrop) return backdrop;

    backdrop = document.createElement('div');
    backdrop.id = 'aksi-cek-backdrop';
    backdrop.className = 'aksi-cek-backdrop';
    backdrop.innerHTML = `
      <div class="aksi-cek-modal" role="dialog" aria-modal="true" aria-labelledby="aksi-cek-modal-title">
        <div class="aksi-cek-modal-header">
          <div>
            <h4 class="aksi-cek-modal-title" id="aksi-cek-modal-title">Aksi Staff</h4>
            <div class="aksi-cek-modal-sub" id="aksi-cek-modal-sub">Pilih tindakan untuk hasil tes ini</div>
          </div>
          <button type="button" class="aksi-cek-close-btn" id="aksi-cek-close-btn" aria-label="Tutup">✕</button>
        </div>
        <div class="aksi-cek-actions-grid">
          <button type="button" class="aksi-cek-action-item is-detail" data-aksi-target="detail-pre">Detail Pre</button>
          <button type="button" class="aksi-cek-action-item is-detail" data-aksi-target="detail-post">Detail Post</button>
          <button type="button" class="aksi-cek-action-item is-reset" data-aksi-target="reset-pre">Reset Pre</button>
          <button type="button" class="aksi-cek-action-item is-reset" data-aksi-target="reset-post">Reset Post</button>
        </div>
      </div>
    `;
    document.body.appendChild(backdrop);

    const closeModal = () => {
      backdrop.classList.remove('is-open');
      activeRowButtons = {};
    };

    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) closeModal();
    });
    backdrop.querySelector('#aksi-cek-close-btn')?.addEventListener('click', closeModal);

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && backdrop.classList.contains('is-open')) closeModal();
    });

    backdrop.querySelectorAll('[data-aksi-target]').forEach((modalBtn) => {
      modalBtn.addEventListener('click', () => {
        const key = modalBtn.getAttribute('data-aksi-target');
        const originalBtn = activeRowButtons[key];
        closeModal();
        if (originalBtn && !originalBtn.disabled) {
          originalBtn.click();
        }
      });
    });

    return backdrop;
  }

  function openAksiCekModal(rowEl, btnMap) {
    const backdrop = ensureAksiCekModal();
    activeRowButtons = btnMap;

    // Ambil nama staff & info store dari baris tabel untuk judul popup
    const cells = Array.from(rowEl.querySelectorAll('td'));
    const staffText = cells
      .slice(0, 3)
      .map((td) => (td.textContent || '').trim())
      .filter((t) => t && !/^\d+$/.test(t))[0] || 'Aksi Staff';
    const storeText = cells
      .slice(1, 4)
      .map((td) => (td.textContent || '').trim())
      .filter((t) => t && t !== staffText && !/^\d+$/.test(t))[0] || 'Pilih detail atau reset hasil tes';

    const titleEl = backdrop.querySelector('#aksi-cek-modal-title');
    const subEl = backdrop.querySelector('#aksi-cek-modal-sub');
    if (titleEl) titleEl.textContent = staffText;
    if (subEl) subEl.textContent = storeText;

    ['detail-pre', 'detail-post', 'reset-pre', 'reset-post'].forEach((k) => {
      const mBtn = backdrop.querySelector(`[data-aksi-target="${k}"]`);
      const orig = btnMap[k];
      if (!mBtn) return;
      if (!orig) {
        mBtn.style.display = 'none';
      } else {
        mBtn.style.display = 'flex';
        mBtn.disabled = Boolean(orig.disabled);
      }
    });

    backdrop.classList.add('is-open');
  }

  function compactRecapAksiCells() {
    const rows = document.querySelectorAll('table tbody tr');
    rows.forEach((tr) => {
      const lastCell = tr.querySelector('td:last-child');
      if (!lastCell || lastCell.dataset.aksiCompacted === '1') return;

      const buttons = Array.from(lastCell.querySelectorAll('button')).filter(
        (b) => !b.classList.contains('aksi-cek-trigger-btn')
      );
      if (buttons.length < 2) return;

      const btnMap = {};
      buttons.forEach((b) => {
        const label = (b.textContent || '').trim().toLowerCase();
        if (label.includes('detail pre')) btnMap['detail-pre'] = b;
        else if (label.includes('detail post')) btnMap['detail-post'] = b;
        else if (label.includes('reset pre')) btnMap['reset-pre'] = b;
        else if (label.includes('reset post')) btnMap['reset-post'] = b;
      });

      if (!Object.keys(btnMap).length) return;

      // Sembunyikan tombol bertumpuk asli tanpa menghapusnya agar event listener bawaan tetap utuh
      buttons.forEach((b) => b.classList.add('aksi-cek-hidden-group'));
      Array.from(lastCell.children).forEach((child) => {
        if (child.querySelector('.aksi-cek-hidden-group') && !child.classList.contains('aksi-cek-trigger-btn')) {
          child.classList.add('aksi-cek-hidden-group');
        }
      });

      const cekBtn = document.createElement('button');
      cekBtn.type = 'button';
      cekBtn.className = 'btn btn-glass aksi-cek-trigger-btn';
      cekBtn.textContent = 'Cek';
      cekBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        openAksiCekModal(tr, btnMap);
      });

      lastCell.appendChild(cekBtn);
      lastCell.dataset.aksiCompacted = '1';
    });
  }

  // Kaitkan ke fungsi render rekap bawaan jika tersedia + interaksi tab/filter/search
  const recapFnNames = ['renderRecapTable', 'renderRecap', 'renderResultsTable', 'applyRecapFilters'];
  recapFnNames.forEach((fnName) => {
    try {
      const fn = eval(`typeof ${fnName} === 'function' ? ${fnName} : null`);
      if (fn) {
        eval(`${fnName} = function(...args) { const r = fn.apply(this, args); compactRecapAksiCells(); return r; };`);
      }
    } catch {}
  });

  document.addEventListener('click', (e) => {
    if (e.target instanceof Element && e.target.closest('button, [role="tab"]')) {
      setTimeout(compactRecapAksiCells, 60);
      setTimeout(compactRecapAksiCells, 300);
    }
  });

  document.addEventListener('input', (e) => {
    if (e.target instanceof Element && e.target.closest('input, select')) {
      setTimeout(compactRecapAksiCells, 80);
    }
  });

  document.addEventListener('change', (e) => {
    if (e.target instanceof Element && e.target.closest('select, input')) {
      setTimeout(compactRecapAksiCells, 80);
    }
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      compactRecapAksiCells();
      setTimeout(compactRecapAksiCells, 500);
      setTimeout(compactRecapAksiCells, 1500);
    });
  } else {
    compactRecapAksiCells();
    setTimeout(compactRecapAksiCells, 500);
    setTimeout(compactRecapAksiCells, 1500);
  }
})();
// --- V56 COMPACT AKSI CEK POPUP END ---





// --- V60 SYNCED CAPSULE ALIGNMENT START ---
(() => {
  function styleSyncedStatusPill() {
    const candidates = document.querySelectorAll('span, div, p, small');
    candidates.forEach((el) => {
      if (el.children.length > 0) return;
      const txt = (el.textContent || '').trim();
      if (!/^(Synced|Syncing|Offline|Menyinkronkan)/i.test(txt)) return;

      el.classList.add('synced-status-capsule');
      const parent = el.parentElement;
      if (parent && /Refresh|Export/i.test(parent.textContent || '')) {
        parent.classList.add('synced-toolbar-aligned');
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      styleSyncedStatusPill();
      setTimeout(styleSyncedStatusPill, 350);
      setTimeout(styleSyncedStatusPill, 1200);
    });
  } else {
    styleSyncedStatusPill();
    setTimeout(styleSyncedStatusPill, 350);
    setTimeout(styleSyncedStatusPill, 1200);
  }

  document.addEventListener('click', () => {
    setTimeout(styleSyncedStatusPill, 60);
    setTimeout(styleSyncedStatusPill, 350);
  });
})();
// --- V60 SYNCED CAPSULE ALIGNMENT END ---







// --- V64 SINGLE SYNC CAPSULE START ---
(() => {
  function applySyncedCapsuleBox() {
    const refreshBtn = Array.from(document.querySelectorAll('button')).find((b) =>
      /^\s*Refresh\s*$/i.test(b.textContent || '')
    );

    const rawCandidates = [];
    if (refreshBtn && refreshBtn.parentElement) {
      Array.from(refreshBtn.parentElement.children).forEach((el) => {
        if (el.tagName !== 'BUTTON' && !el.querySelector('button')) {
          const txt = (el.textContent || '').trim();
          if (/(Synced|Syncing|Offline|Menyinkronkan|Gagal sync)/i.test(txt)) {
            rawCandidates.push(el);
          }
        }
      });
    }

    if (!rawCandidates.length) {
      document.querySelectorAll('span, div, p, small, strong, label').forEach((el) => {
        if (el.tagName === 'BUTTON' || el.closest('button')) return;
        if (el.querySelector('button, input, select, table')) return;
        const txt = (el.textContent || '').trim();
        if (/^(Synced|Syncing|Offline|Menyinkronkan|Gagal sync)(\s*[•.…].*)?$/i.test(txt)) {
          rawCandidates.push(el);
        }
      });
    }

    // Filter hanya elemen terluar (buang elemen anak jika induknya juga masuk kandidat)
    const uniqueTargets = rawCandidates.filter(
      (el) => !rawCandidates.some((other) => other !== el && other.contains(el))
    );

    // Bersihkan kelas kapsul ganda pada elemen anak jika sempat terpasang
    document.querySelectorAll('.synced-capsule-box .synced-capsule-box').forEach((nested) => {
      nested.classList.remove('synced-capsule-box');
    });

    uniqueTargets.forEach((el) => {
      el.querySelectorAll('.synced-capsule-box').forEach((child) => child.classList.remove('synced-capsule-box'));
      if (!el.classList.contains('synced-capsule-box')) {
        el.classList.add('synced-capsule-box');
      }

      const row = el.parentElement;
      if (row) {
        if (!row.classList.contains('synced-capsule-parent-row')) {
          row.classList.add('synced-capsule-parent-row');
        }
        const refBtn = refreshBtn || row.querySelector('button') || row.parentElement?.querySelector('button');
        if (refBtn) {
          const cs = window.getComputedStyle(refBtn);
          const rect = refBtn.getBoundingClientRect();
          if (rect.height >= 28 && rect.height <= 48) {
            el.style.setProperty('--sync-pill-h', `${Math.round(rect.height)}px`);
          }
          if (cs.backgroundColor && cs.backgroundColor !== 'rgba(0, 0, 0, 0)') {
            el.style.setProperty('--sync-pill-bg', cs.backgroundColor);
          }
          if (cs.borderWidth && cs.borderWidth !== '0px' && cs.borderStyle !== 'none') {
            el.style.setProperty('--sync-pill-border', cs.border);
          }
        }
      }
    });
  }

  ['updateSyncState', 'startSyncProgress', 'finishSyncSuccess', 'finishSyncError'].forEach((fnName) => {
    try {
      const origFn = eval(`typeof ${fnName} === 'function' ? ${fnName} : null`);
      if (origFn) {
        eval(`${fnName} = function(...args) { const r = origFn.apply(this, args); applySyncedCapsuleBox(); return r; };`);
      }
    } catch {}
  });

  const obs = new MutationObserver(() => applySyncedCapsuleBox());

  function startSyncedCapsuleWatcher() {
    applySyncedCapsuleBox();
    obs.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: ['class'],
    });
    setTimeout(applySyncedCapsuleBox, 250);
    setTimeout(applySyncedCapsuleBox, 900);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', startSyncedCapsuleWatcher);
  } else {
    startSyncedCapsuleWatcher();
  }
})();
// --- V64 SINGLE SYNC CAPSULE END ---



























// --- V81 UNIFIED GLITCH-FREE PREFERENCES SYNC START ---
(() => {
  const OLD_SUB = 'Atur timer pengerjaan, jadwal buka/tutup, syarat wajib Pre-Test sebelum Post-Test, dan sinkronisasi data Recap';
  const NEW_SUB = 'Atur timer pengerjaan, jadwal buka/tutup, syarat wajib Pre-Test sebelum Post-Test, dan sinkronisasi data pemadanan';

  let isArranging = false;
  let rafId = null;
  let cardObs = null;
  let observedCard = null;

  function isPinOrModalActive() {
    const active = document.activeElement;
    if (active && active.tagName === 'INPUT') {
      const info = `${active.id || ''} ${active.name || ''} ${active.placeholder || ''} ${active.type || ''}`.toLowerCase();
      if (/pin|sandi|password|passcode|auth|login|unlock/.test(info) || active.type === 'password') {
        return true;
      }
    }
    const openModal = document.querySelector('.modal.is-open, .modal.open, .modal.active, .dialog.is-open, [role="dialog"]:not([style*="display: none"])');
    if (openModal && openModal.id !== 'aksi-cek-backdrop') return true;
    return false;
  }

  function syncPreferencesUnified() {
    if (isArranging || isPinOrModalActive()) return;
    isArranging = true;
    if (cardObs) cardObs.disconnect();

    try {
      const syncNowBtn = Array.from(document.querySelectorAll('button')).find((b) =>
        /Sinkronisasi Sekarang/i.test((b.textContent || '').trim())
      );

      let menuSetTitleEl = null;
      const headings = document.querySelectorAll('h1, h2, h3, h4');
      for (let i = 0; i < headings.length; i++) {
        const h = headings[i];
        if (h.children.length === 0 && /^Menu Set:\s*Waktu,\s*Aturan\s*&\s*Tampilan$/i.test((h.textContent || '').trim())) {
          menuSetTitleEl = h;
          break;
        }
      }

      const card = (menuSetTitleEl && (menuSetTitleEl.closest('.card, .glass-card, .panel, section') || menuSetTitleEl.parentElement?.parentElement))
        || (syncNowBtn && (syncNowBtn.closest('.card, .glass-card, .panel, section') || syncNowBtn.parentElement?.parentElement));

      if (!card) return;
      observedCard = card;

      let targetSubtitleEl = null;
      let syncHeadingEl = null;
      let syncStatusEl = null;
      let syncSuccessEl = null;
      let lastSuccessEl = null;

      const nodes = card.querySelectorAll('h1, h2, h3, h4, p, div, span, small, label');
      for (let i = 0; i < nodes.length; i++) {
        const el = nodes[i];
        if (el.children.length > 0 && !['H1', 'H2', 'H3', 'H4', 'P', 'DIV'].includes(el.tagName)) continue;
        const txt = (el.textContent || '').trim();
        if (!txt || txt.length > 180) continue;

        if (el.children.length === 0 && txt.includes(OLD_SUB)) {
          el.textContent = txt.replace(OLD_SUB, NEW_SUB);
          targetSubtitleEl = el;
        } else if (!targetSubtitleEl && el.children.length === 0 && txt.includes(NEW_SUB)) {
          targetSubtitleEl = el;
        } else if (!syncHeadingEl && /^Sinkronisasi Data Staff(\s*\(Tab Recap\))?$/i.test(txt) && el.children.length === 0) {
          if (txt !== 'Sinkronisasi Data Staff') el.textContent = 'Sinkronisasi Data Staff';
          syncHeadingEl = el;
        } else if (!syncStatusEl && /Terhubung ke Pemadanan Server/i.test(txt) && el.children.length === 0) {
          const cleaned = txt.replace(/Terhubung ke Pemadanan Server\s*\([^)]*\)/gi, 'Terhubung ke Pemadanan Server');
          if (txt !== cleaned) el.textContent = cleaned;
          syncStatusEl = el;
        } else if (!syncSuccessEl && !el.classList.contains('v81-fallback-sync-line') && /^(Sync Berhasil|Syncing|Gagal Sync|Belum Sync)/i.test(txt) && el.children.length === 0) {
          syncSuccessEl = el;
        } else if (!lastSuccessEl && !el.classList.contains('v81-fallback-time-line') && /^Terakhir sukses:/i.test(txt) && el.children.length === 0) {
          lastSuccessEl = el;
        }
      }

      // 1. Tombol Simpan Pengaturan sejajar dengan judul di desktop
      if (menuSetTitleEl) {
        const saveBtn = Array.from(card.querySelectorAll('button')).find((b) =>
          /Simpan Pengaturan/i.test((b.textContent || '').trim())
        );
        if (saveBtn) {
          menuSetTitleEl.classList.add('menu-set-title-node');
          saveBtn.classList.add('menu-set-save-top-btn');

          let headerRow = menuSetTitleEl.parentElement;
          if (!headerRow || !headerRow.classList.contains('menu-set-header-flex')) {
            headerRow = document.createElement('div');
            headerRow.className = 'menu-set-header-flex';
            menuSetTitleEl.insertAdjacentElement('beforebegin', headerRow);
            headerRow.appendChild(menuSetTitleEl);
          }

          const oldFooter = saveBtn.parentElement;
          if (saveBtn.parentElement !== headerRow) {
            headerRow.appendChild(saveBtn);
            if (oldFooter && oldFooter !== card && oldFooter.children.length === 0 && !oldFooter.textContent.trim()) {
              oldFooter.remove();
            }
          }
        }
      }

      // 2. Garis pembatas adaptif + Sinkronisasi Data Staff / Terhubung ke Pemadanan Server.
      let syncWrapper = card.querySelector('#pemadanan-sync-info-group');
      if (targetSubtitleEl && syncHeadingEl) {
        syncHeadingEl.classList.add('pemadanan-sync-title-inline');
        if (syncStatusEl) syncStatusEl.classList.add('pemadanan-sync-status-tight');

        if (!syncWrapper) {
          syncWrapper = document.createElement('div');
          syncWrapper.id = 'pemadanan-sync-info-group';
        }
        syncWrapper.className = 'pemadanan-sync-relocated';

        if (syncHeadingEl.parentElement !== syncWrapper) syncWrapper.appendChild(syncHeadingEl);
        if (syncStatusEl && syncStatusEl.parentElement !== syncWrapper) syncWrapper.appendChild(syncStatusEl);

        let dividerWrap = card.querySelector('#pemadanan-adaptive-divider-wrap');
        if (!dividerWrap) {
          dividerWrap = document.createElement('div');
          dividerWrap.id = 'pemadanan-adaptive-divider-wrap';
          dividerWrap.innerHTML = '<span class="pemadanan-adaptive-divider-line"></span>';
        }
        dividerWrap.className = 'pemadanan-adaptive-divider-wrap';

        if (targetSubtitleEl.nextElementSibling !== dividerWrap) {
          targetSubtitleEl.insertAdjacentElement('afterend', dividerWrap);
        }

        const lineEl = dividerWrap.querySelector('.pemadanan-adaptive-divider-line');
        const titleRect = syncHeadingEl.getBoundingClientRect();
        if (lineEl && titleRect.width > 40) {
          const nextW = `${Math.round(titleRect.width)}px`;
          if (lineEl.style.getPropertyValue('--sync-title-w') !== nextW) {
            lineEl.style.setProperty('--sync-title-w', nextW);
          }
        }

        if (dividerWrap.nextElementSibling !== syncWrapper) {
          dividerWrap.insertAdjacentElement('afterend', syncWrapper);
        }
      }

      // 3. Baris Sync Berhasil (...) + Terakhir sukses: ... & tombol Sinkronisasi Sekarang (stack di mobile)
      if (syncNowBtn) {
        let pairRow = card.querySelector('#iphone-sync-inline-pair');
        if (!pairRow) {
          pairRow = document.createElement('div');
          pairRow.id = 'iphone-sync-inline-pair';
        }
        pairRow.className = 'iphone-sync-inline-pair';

        let metaCol = pairRow.querySelector('.iphone-sync-meta-col');
        if (!metaCol) {
          metaCol = document.createElement('div');
          metaCol.className = 'iphone-sync-meta-col';
          pairRow.appendChild(metaCol);
        }

        [syncSuccessEl, lastSuccessEl].forEach((node) => {
          if (!node) return;
          node.classList.remove('pemadanan-hidden-node');
          node.style.removeProperty('display');
          node.style.removeProperty('visibility');
          node.style.removeProperty('opacity');
          if (node.parentElement !== metaCol) {
            metaCol.appendChild(node);
          }
        });

        // Pastikan urutan di dalam metaCol selalu: Sync Berhasil di atas, Terakhir sukses di bawah
        if (syncSuccessEl && lastSuccessEl && syncSuccessEl.nextElementSibling !== lastSuccessEl) {
          metaCol.appendChild(syncSuccessEl);
          metaCol.appendChild(lastSuccessEl);
        }

        // Hapus fallback jika elemen asli sudah ada; jika belum dirender, tampilkan fallback dari cache teks
        if (syncSuccessEl || lastSuccessEl) {
          metaCol.querySelectorAll('.v81-fallback-sync-line, .v81-fallback-time-line').forEach((fb) => fb.remove());
        } else if (!metaCol.textContent.trim()) {
          const fullTxt = document.body.textContent || '';
          const staffMatch = fullTxt.match(/(\d+\s*staff)/i);
          const timeMatch = fullTxt.match(/(?:Terakhir sukses:|Synced\s*•)\s*([0-9]{2}[.:][0-9]{2}[.:][0-9]{2})/i);
          const sLine = document.createElement('div');
          sLine.className = 'v81-fallback-sync-line';
          sLine.textContent = staffMatch ? `Sync Berhasil (${staffMatch[1]})` : 'Sync Berhasil';
          metaCol.appendChild(sLine);
          if (timeMatch) {
            const tLine = document.createElement('div');
            tLine.className = 'v81-fallback-time-line';
            tLine.textContent = `Terakhir sukses: ${timeMatch[1]}`;
            metaCol.appendChild(tLine);
          }
        }

        [syncSuccessEl, lastSuccessEl].forEach((n) => {
          if (!n) return;
          n.classList.add('v85-sync-small-text');
          n.style.setProperty('-webkit-text-size-adjust', 'none', 'important');
          n.style.setProperty('font-size', '5.5px', 'important');
          n.style.setProperty('line-height', '1.2', 'important');
        });
        syncNowBtn.classList.add('v85-mobile-left-btn');

        if (syncNowBtn.parentElement !== pairRow) {
          pairRow.appendChild(syncNowBtn);
        }
        if (window.innerWidth <= 768) {
          pairRow.style.setProperty('display', 'flex', 'important');
          pairRow.style.setProperty('flex-direction', 'column', 'important');
          pairRow.style.setProperty('align-items', 'flex-start', 'important');
          syncNowBtn.style.setProperty('align-self', 'flex-start', 'important');
          syncNowBtn.style.setProperty('margin-left', '0px', 'important');
          syncNowBtn.style.setProperty('margin-right', 'auto', 'important');
          syncNowBtn.style.setProperty('float', 'none', 'important');
        } else {
          pairRow.style.removeProperty('display');
          pairRow.style.removeProperty('flex-direction');
          pairRow.style.removeProperty('align-items');
          syncNowBtn.style.removeProperty('align-self');
          syncNowBtn.style.removeProperty('margin-left');
          syncNowBtn.style.removeProperty('margin-right');
          syncNowBtn.style.removeProperty('float');
        }

        const anchor = syncWrapper || targetSubtitleEl;
        if (anchor && anchor.parentElement === card && anchor.nextElementSibling !== pairRow) {
          anchor.insertAdjacentElement('afterend', pairRow);
        } else if (!pairRow.parentElement) {
          card.appendChild(pairRow);
        }

        // Bersihkan wadah lama yang sudah kosong
        const oldBox = card.querySelector('#pemadanan-sync-berhasil-box');
        if (oldBox && oldBox.children.length === 0) oldBox.remove();
        const oldAction = card.querySelector('#pemadanan-sync-action-row');
        if (oldAction && oldAction.children.length === 0) oldAction.remove();
      }
    } finally {
      isArranging = false;
      if (cardObs && observedCard) {
        cardObs.observe(observedCard, { childList: true, subtree: true, characterData: true });
      }
    }
  }

  function scheduleSyncPreferences() {
    if (isArranging || isPinOrModalActive() || rafId) return;
    rafId = requestAnimationFrame(() => {
      rafId = null;
      syncPreferencesUnified();
    });
  }

  cardObs = new MutationObserver(() => scheduleSyncPreferences());
  window.addEventListener('resize', scheduleSyncPreferences);

  document.addEventListener('focusin', (e) => {
    if (e.target instanceof HTMLInputElement && rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }, true);

  document.addEventListener('click', (e) => {
    if (e.target instanceof Element && e.target.closest('button, [role="tab"]')) {
      setTimeout(scheduleSyncPreferences, 120);
      setTimeout(scheduleSyncPreferences, 700);
    }
  });

  // v85-pin-unlock-hook
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      setTimeout(scheduleSyncPreferences, 150);
      setTimeout(scheduleSyncPreferences, 600);
    }
  }, true);
  document.addEventListener('focusout', () => {
    setTimeout(scheduleSyncPreferences, 200);
    setTimeout(scheduleSyncPreferences, 700);
  }, true);

  function initV81() {
    syncPreferencesUnified();
    setTimeout(syncPreferencesUnified, 400);
    setTimeout(syncPreferencesUnified, 1200);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initV81);
  } else {
    initV81();
  }
})();
// --- V81 UNIFIED GLITCH-FREE PREFERENCES SYNC END ---



// --- V91 INSET TAB TRACK START ---
(() => {
  function ensureInsetTabTrack() {
    if (document.querySelector('.v91-tab-scroll-track')) return;
    const tabBtns = Array.from(document.querySelectorAll('button')).filter((b) =>
      /^(Form Kuis|Kelola Soal|Hasil & Rekap|Preferences)$/i.test((b.textContent || '').trim())
    );
    if (tabBtns.length < 2) return;
    const outer = tabBtns[0].parentElement;
    if (!outer || outer.classList.contains('v91-tab-scroll-track')) return;
    outer.classList.add('v91-tab-outer-shell');
    const track = document.createElement('div');
    track.className = 'v91-tab-scroll-track';
    tabBtns.forEach((btn) => track.appendChild(btn));
    outer.appendChild(track);
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', ensureInsetTabTrack);
  } else {
    ensureInsetTabTrack();
  }
})();
// --- V91 INSET TAB TRACK END ---

})();
