(() => {
  'use strict';

  const EMBEDDED_GAS_URL = 'https://script.google.com/macros/s/AKfycbwZkne6u-vbdD_w5I3uR9AUHbx3peKIuu3yDG_59noP28lAEOCQ7_J761S_keCEAj4fqA/exec';

  const LS_KEYS = {
    CONFIG: 'digimap_quiz_config_v1',
    QUESTIONS: 'digimap_quiz_questions_v1',
    SUBMISSIONS: 'digimap_quiz_submissions_v1',
  };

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
    config: null,
    questions: [],
    submissions: [],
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

  function loadLocalStore() {
    try {
      const savedCfg = JSON.parse(localStorage.getItem(LS_KEYS.CONFIG) || 'null');
      state.config = {
        ...DEFAULT_CONFIG,
        ...(savedCfg || {}),
        adminPin: (savedCfg && savedCfg.adminPin) || '1234',
        gasUrl: EMBEDDED_GAS_URL,
      };
      const savedQs = JSON.parse(localStorage.getItem(LS_KEYS.QUESTIONS) || 'null');
      state.questions = Array.isArray(savedQs) && savedQs.length ? savedQs : JSON.parse(JSON.stringify(DEFAULT_QUESTIONS));
      state.submissions = JSON.parse(localStorage.getItem(LS_KEYS.SUBMISSIONS) || '[]');
    } catch {
      state.config = { ...DEFAULT_CONFIG };
      state.questions = JSON.parse(JSON.stringify(DEFAULT_QUESTIONS));
      state.submissions = [];
    }
  }

  function saveLocalStore() {
    try {
      localStorage.setItem(LS_KEYS.CONFIG, JSON.stringify(state.config));
      localStorage.setItem(LS_KEYS.QUESTIONS, JSON.stringify(state.questions));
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
        if (data.config) {
          state.config = {
            ...state.config,
            ...data.config,
            adminPin: data.config.adminPin || state.config.adminPin || '1234',
            gasUrl: url,
          };
        }
        if (Array.isArray(data.questions) && data.questions.length) state.questions = data.questions;
        if (Array.isArray(data.submissions)) state.submissions = data.submissions;
      }

      if (recapData.ok && Array.isArray(recapData.participants) && recapData.participants.length) {
        state.participants = recapData.participants.map((p) => ({
          ...p,
          participantKey: getParticipantKey(p),
        }));
      }

      saveLocalStore();
      applyHeaderUI();
      if (!silent) showToast(`Sinkronisasi berhasil (${state.participants.length} staff Recap)!`);
    } catch (err) {
      if (!silent) showToast('Gagal terhubung ke Apps Script: ' + err.message);
    }
  }

  function applyHeaderUI() {
    const cfg = state.config;
    applyTheme(cfg.themeColor);
    document.title = cfg.title;
    $('#topbar-title').textContent = cfg.title;
    $('#form-title').textContent = cfg.title;
    $('#form-description').textContent = cfg.description;
    renderFormHeaderChips();
  }

  async function init() {
    const params = new URLSearchParams(window.location.search);
    if (params.get('mode') === 'student' || params.get('mode') === 'staff') {
      document.body.classList.add('student-only');
    }
    if (params.get('quiz') === 'post') state.quizType = 'post';

    loadLocalStore();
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
    if (!cfg) return;
    const isPre = state.quizType === 'pre';
    const count = getQuestionsForType(state.quizType).length;
    $('#form-question-count').textContent = `${count} Pertanyaan`;

    const chips = [];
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

    $('#btn-copy-student-link').addEventListener('click', () => {
      const base = `${window.location.origin}${window.location.pathname}`;
      const url = `${base}?mode=staff`;
      navigator.clipboard?.writeText(url).then(
        () => showToast('Link khusus staff disalin!'),
        () => showToast('Salin URL ini: ' + url)
      );
    });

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
      $('#sync-status-desc').textContent = `Terhubung ke Pemadanan Server (${state.participants.length} data staff tab Recap).`;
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
    $('#btn-export-csv').addEventListener('click', exportResultsCsv);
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
    const activePin = String(state.config?.adminPin || '1234');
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
    const activePin = String(state.config?.adminPin || '1234');
    if (pin === activePin) {
      state.adminPin = pin;
      state.adminVerified = true;
      sessionStorage.setItem('kuis_admin_pin', pin);
      $('#pin-modal').classList.add('hidden');
      const target = state.pendingAdminTab || 'builder';
      state.pendingAdminTab = null;
      switchTab(target);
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
      if (!cfg.preTestEnabled) return { open: false, reason: 'Pre-Test sedang ditutup oleh Trainer.' };
      if (cfg.preTestStartAt && now < new Date(cfg.preTestStartAt).getTime()) return { open: false, reason: 'Pre-Test belum dibuka.' };
      if (cfg.preTestEndAt && now > new Date(cfg.preTestEndAt).getTime()) return { open: false, reason: 'Batas waktu Pre-Test telah berakhir.' };
    } else {
      if (!cfg.postTestEnabled) return { open: false, reason: 'Post-Test sedang ditutup oleh Trainer.' };
      if (cfg.postTestStartAt && now < new Date(cfg.postTestStartAt).getTime()) return { open: false, reason: 'Post-Test belum dibuka.' };
      if (cfg.postTestEndAt && now > new Date(cfg.postTestEndAt).getTime()) return { open: false, reason: 'Batas waktu Post-Test telah berakhir.' };
    }
    return { open: true, reason: '' };
  }

  function computeParticipantStatus(participantKey) {
    const cfg = state.config;
    const subs = state.submissions.filter((s) => s.participantKey === participantKey);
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
        ? 'Anda sudah menyelesaikan Pre-Test ini.'
        : '';

    let canTakePost = true;
    let postBlockReason = '';
    if (!postAvail.open) {
      canTakePost = false;
      postBlockReason = postAvail.reason;
    } else if (cfg.requirePreTestForPostTest && !preCompleted) {
      canTakePost = false;
      postBlockReason = 'Anda belum mengerjakan Pre-Test. Selesaikan Pre-Test terlebih dahulu.';
    } else if (postCompleted && !cfg.allowRetakePost) {
      canTakePost = false;
      postBlockReason = 'Anda sudah menyelesaikan Post-Test ini.';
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
                <div class="gate-desc">Halo <strong>${escapeHtml(state.selectedParticipant.nama)}</strong>, Anda belum mengerjakan <strong>Pre-Test</strong>.</div>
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
            <div class="gate-title">Belum Ada Pertanyaan</div>
            <div class="gate-desc">Trainer belum menambahkan soal untuk ${isPre ? 'Pre-Test' : 'Post-Test'} ini.</div>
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
      session: { id: 'sess-' + nowMs, startedAt: nowMs, expiresAt, timerEnabled: cfg.timerEnabled && durationMin > 0, autoSubmitOnTimeout: cfg.autoSubmitOnTimeout },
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

      const submission = {
        id: 'sub-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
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
      list.innerHTML = `<div class="panel-card" style="padding:36px;text-align:center;color:var(--text-muted);">Belum ada pertanyaan. Klik <strong>Tambah Pertanyaan</strong>.</div>`;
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
    saveLocalStore();
    state.builderDirty = false;
    $('#builder-unsaved-banner').classList.add('hidden');
    renderFormHeaderChips();
    await gasPost({ action: 'saveQuestions', questions: state.questions }).catch(() => {});
    showToast('Semua pertanyaan berhasil disimpan!');
  }

  function renderSettingsForm() {
    const c = state.config;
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
    $('#set-title').value = c.title;
    $('#set-description').value = c.description;
    $('#set-adminPin').value = c.adminPin;
    $('#sync-status-desc').textContent = `Terhubung ke Pemadanan Server (${state.participants.length} data staff tab Recap).`;
    $$('.swatch').forEach((s) => s.classList.toggle('active', s.dataset.color === c.themeColor));
  }

  async function saveSettings() {
    const activeSwatch = $('.swatch.active');
    state.config = {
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
      adminPin: $('#set-adminPin').value.trim() || state.adminPin || '1234',
      gasUrl: EMBEDDED_GAS_URL,
      themeColor: activeSwatch ? activeSwatch.dataset.color : state.config.themeColor,
    };
    state.adminPin = state.config.adminPin;
    sessionStorage.setItem('kuis_admin_pin', state.adminPin);
    saveLocalStore();
    applyHeaderUI();
    await gasPost({ action: 'saveConfig', config: state.config }).catch(() => {});
    showToast('Pengaturan waktu & kuis berhasil disimpan!');
  }

  function buildPairedResults() {
    const pairedMap = new Map();
    for (const sub of state.submissions) {
      const key = sub.participantKey || getParticipantKey(sub.participant);
      if (!pairedMap.has(key)) {
        pairedMap.set(key, { participantKey: key, participant: sub.participant, pre: null, post: null });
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
      if (q && !`${p.nama} ${p.nik} ${p.store} ${p.seedEmail}`.toLowerCase().includes(q)) return false;
      if (statusFilter === 'both' && !(row.pre && row.post)) return false;
      if (statusFilter === 'pre_only' && !(row.pre && !row.post)) return false;
      if (trainerFilter !== 'all' && p.trainerHo !== trainerFilter) return false;
      return true;
    });

    const tbody = $('#results-tbody');
    if (!filtered.length) {
      tbody.innerHTML = `<tr><td colspan="7" style="text-align:center;color:var(--text-muted);padding:28px;">Belum ada data submission yang sesuai filter.</td></tr>`;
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

        return `
          <tr>
            <td><strong>${escapeHtml(p.nama)}</strong><div style="font-size:12px;color:var(--text-muted);">NIK: ${escapeHtml(p.nik || '-')} • ${escapeHtml(p.seedEmail || '-')}</div></td>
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
    if (!confirm('Yakin ingin menghapus SEMUA data hasil Pre-Test & Post-Test?')) return;
    state.submissions = [];
    saveLocalStore();
    await gasPost({ action: 'clearResults' }).catch(() => {});
    renderResultsView();
    showToast('Semua hasil berhasil direset.');
  }

  function exportResultsCsv() {
    const paired = buildPairedResults();
    const esc = (v) => (/[",\n\r]/.test(String(v ?? '')) ? `"${String(v ?? '').replace(/"/g, '""')}"` : String(v ?? ''));
    const headers = ['Nama', 'NIK', 'Store', 'Type Store', 'Positions', 'Trainer HO', 'AM', 'RH', 'Pre-Test (%)', 'Post-Test (%)', 'Peningkatan (%)'];
    const lines = [headers.map(esc).join(',')];
    for (const r of paired) {
      const p = r.participant;
      lines.push([p.nama, p.nik, p.store, p.typeStore, p.positions, p.trainerHo, p.am, p.rh, r.pre ? r.pre.percentage : '', r.post ? r.post.percentage : '', r.gainPercentage ?? ''].map(esc).join(','));
    }
    const blob = new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'rekap-digimap-quiz.csv';
    a.click();
  }

  init();
})();
