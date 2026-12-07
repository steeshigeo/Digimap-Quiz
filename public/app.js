(() => {
  'use strict';

  const state = {
    activeTab: 'form',
    quizType: 'pre',
    publicConfig: null,
    questionCounts: { pre: 0, post: 0 },
    availability: { pre: { open: true }, post: { open: true } },
    selectedParticipant: null,
    participantStatus: null,
    activeAttempt: null, // { session, questions }
    timerInterval: null,
    clockOffsetMs: 0,
    submitting: false,

    // Search autocomplete
    suggestResults: [],
    suggestIndex: -1,
    searchDebounce: null,

    // Admin
    adminPin: sessionStorage.getItem('kuis_admin_pin') || '',
    adminVerified: false,
    adminConfig: null,
    adminQuestions: [],
    builderDirty: false,
    adminResults: { submissions: [], paired: [] },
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
    refresh: '<polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/>',
    alert: '<circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>',
    shieldCheck: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>',
  };

  function svgIcon(name, size = 16, extraClass = '') {
    const inner = ICONS[name] || '';
    return `<svg class="ui-icon ${extraClass}" viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${inner}</svg>`;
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
    const parts = String(name || '')
      .trim()
      .split(/\s+/)
      .filter(Boolean);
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
    try {
      localStorage.setItem('kuis_theme', next);
    } catch {}
    if (state.publicConfig?.themeColor) {
      applyTheme(state.publicConfig.themeColor);
    }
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
    const r = (num >> 16) & 0xff;
    const g = (num >> 8) & 0xff;
    const b = num & 0xff;
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }

  async function api(url, opts = {}) {
    const headers = { ...(opts.headers || {}) };
    if (opts.body && !(opts.body instanceof FormData)) {
      headers['Content-Type'] = 'application/json';
    }
    if (state.adminPin) {
      headers['x-admin-pin'] = state.adminPin;
    }
    const res = await fetch(url, { ...opts, headers });
    const text = await res.text();
    let data = {};
    try {
      data = text ? JSON.parse(text) : {};
    } catch {
      data = { error: text };
    }
    if (!res.ok) {
      const err = new Error(data.error || `HTTP ${res.status}`);
      err.status = res.status;
      err.data = data;
      throw err;
    }
    return data;
  }

  // Initialization
  async function init() {
    const params = new URLSearchParams(window.location.search);
    if (params.get('mode') === 'student' || params.get('mode') === 'staff') {
      document.body.classList.add('student-only');
    }
    if (params.get('quiz') === 'post') {
      state.quizType = 'post';
    }

    bindEvents();
    await loadPublicQuiz();
    renderQuizModePills();
  }

  async function loadPublicQuiz() {
    try {
      const data = await api('/api/quiz/public');
      state.publicConfig = data.config;
      state.questionCounts = data.counts;
      state.availability = data.availability;

      applyTheme(data.config.themeColor);
      document.title = data.config.title;
      $('#topbar-title').textContent = data.config.title;
      $('#form-title').textContent = data.config.title;
      $('#form-description').textContent = data.config.description;

      renderFormHeaderChips();
    } catch (err) {
      showToast('Gagal memuat konfigurasi kuis: ' + err.message);
    }
  }

  function renderQuizModePills() {
    $$('.mode-pill').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.quizType === state.quizType);
    });
    renderFormHeaderChips();
  }

  function renderFormHeaderChips() {
    const cfg = state.publicConfig;
    if (!cfg) return;
    const isPre = state.quizType === 'pre';
    const count = isPre ? state.questionCounts.pre : state.questionCounts.post;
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

  // Event Binding
  function bindEvents() {
    $$('.tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    });

    const themeBtn = $('#btn-theme-toggle');
    if (themeBtn) {
      themeBtn.addEventListener('click', toggleColorMode);
    }

    $('#btn-copy-student-link').addEventListener('click', () => {
      const url = `${window.location.origin}/?mode=staff`;
      navigator.clipboard?.writeText(url).then(
        () => showToast('Link khusus staff disalin: ' + url),
        () => showToast('Salin URL ini untuk staff: ' + url)
      );
    });

    $$('.mode-pill').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const nextType = btn.dataset.quizType;
        if (nextType === state.quizType) return;
        if (state.activeAttempt) {
          if (!confirm('Anda sedang mengerjakan kuis. Yakin ingin keluar dari sesi saat ini?')) return;
          stopActiveAttempt();
        }
        state.quizType = nextType;
        $('#result-card').classList.add('hidden');
        renderQuizModePills();
        if (state.selectedParticipant) {
          await refreshParticipantStatus();
        }
      });
    });

    // Autocomplete search
    const searchInput = $('#name-search-input');
    searchInput.addEventListener('input', () => {
      const val = searchInput.value.trim();
      $('#btn-clear-participant').classList.toggle('hidden', !val);
      clearTimeout(state.searchDebounce);
      if (!val) {
        hideSuggestDropdown();
        return;
      }
      state.searchDebounce = setTimeout(() => fetchSuggestions(val), 80);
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
      if (!e.target.closest('#autocomplete-wrap')) {
        hideSuggestDropdown();
      }
    });

    $('#btn-clear-participant').addEventListener('click', clearSelectedParticipant);
    $('#btn-change-name').addEventListener('click', clearSelectedParticipant);

    // Quiz Form Submit / Reset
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

    // PIN Modal
    $('#btn-pin-cancel').addEventListener('click', () => {
      $('#pin-modal').classList.add('hidden');
      state.pendingAdminTab = null;
    });
    $('#btn-pin-submit').addEventListener('click', verifyAdminPin);
    $('#pin-input').addEventListener('keydown', (e) => {
      if (e.key === 'Enter') verifyAdminPin();
    });

    // Builder
    $('#btn-add-question').addEventListener('click', addNewQuestion);
    $('#btn-add-question-bottom').addEventListener('click', addNewQuestion);
    $('#btn-save-questions').addEventListener('click', saveBuilderQuestions);
    $('#btn-save-questions-inline').addEventListener('click', saveBuilderQuestions);

    // Settings
    $('#btn-save-settings').addEventListener('click', saveSettings);
    $('#btn-sync-sheet').addEventListener('click', syncSheetNow);
    $$('.swatch').forEach((btn) => {
      btn.addEventListener('click', () => {
        $$('.swatch').forEach((s) => s.classList.remove('active'));
        btn.classList.add('active');
        applyTheme(btn.dataset.color);
      });
    });

    // Results
    $('#btn-refresh-results').addEventListener('click', loadAdminResults);
    $('#btn-export-csv').addEventListener('click', () => {
      window.location.href = `/api/admin/export.csv?pin=${encodeURIComponent(state.adminPin)}`;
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

  // Tab Navigation
  async function switchTab(tab) {
    if (tab !== 'form' && !state.adminVerified) {
      if (state.adminPin) {
        try {
          await api('/api/admin/verify', { method: 'POST', body: JSON.stringify({ pin: state.adminPin }) });
          state.adminVerified = true;
        } catch {
          state.adminPin = '';
          sessionStorage.removeItem('kuis_admin_pin');
        }
      }
      if (!state.adminVerified) {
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
      await loadPublicQuiz();
      if (state.selectedParticipant && !state.activeAttempt) {
        await refreshParticipantStatus();
      }
    } else if (tab === 'builder') {
      await loadAdminState();
      renderBuilder();
    } else if (tab === 'settings') {
      await loadAdminState();
      renderSettingsForm();
    } else if (tab === 'results') {
      await loadAdminResults();
    }
  }

  async function verifyAdminPin() {
    const pin = $('#pin-input').value.trim();
    try {
      await api('/api/admin/verify', { method: 'POST', body: JSON.stringify({ pin }) });
      state.adminPin = pin;
      state.adminVerified = true;
      sessionStorage.setItem('kuis_admin_pin', pin);
      $('#pin-modal').classList.add('hidden');
      const target = state.pendingAdminTab || 'builder';
      state.pendingAdminTab = null;
      await switchTab(target);
    } catch {
      $('#pin-error').classList.remove('hidden');
    }
  }

  // Autocomplete & Auto-fill (Fokus Tab Recap)
  async function fetchSuggestions(q) {
    try {
      const data = await api(`/api/participants/search?q=${encodeURIComponent(q)}&tab=Recap&limit=25`);
      const all = data.results || [];
      const recapOnly = all.filter((item) => (item.source || '').toLowerCase().includes('recap'));
      state.suggestResults = (recapOnly.length ? recapOnly : all).slice(0, 15);
      state.suggestIndex = state.suggestResults.length ? 0 : -1;
      renderSuggestDropdown(q);
    } catch (err) {
      console.error(err);
    }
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
      .map((p, idx) => {
        return `
          <div class="suggest-item ${idx === state.suggestIndex ? 'active' : ''}" data-idx="${idx}" role="option">
            <div class="suggest-top">
              <span class="suggest-name">${highlightMatch(p.nama, query)}</span>
              <span class="suggest-pos">${escapeHtml(p.positions || 'Staff')}</span>
            </div>
            <div class="suggest-meta">
              NIK: <strong>${escapeHtml(p.nik || '-')}</strong> • ${escapeHtml(p.store || '-')} • ${escapeHtml(p.trainerHo || '-')}
            </div>
          </div>
        `;
      })
      .join('');

    dd.querySelectorAll('.suggest-item').forEach((el) => {
      el.addEventListener('click', () => {
        const idx = Number(el.dataset.idx);
        selectParticipant(state.suggestResults[idx]);
      });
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

  async function selectParticipant(p) {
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
    await refreshParticipantStatus();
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

  async function refreshParticipantStatus() {
    if (!state.selectedParticipant) return;
    try {
      const p = state.selectedParticipant;
      const status = await api(
        `/api/submissions/status?participantId=${encodeURIComponent(p.id)}&participantKey=${encodeURIComponent(p.participantKey || '')}`
      );
      state.participantStatus = status;
      renderGateCard(status);
    } catch (err) {
      showToast('Gagal mengecek status staff: ' + err.message);
    }
  }

  function renderGateCard(status) {
    const card = $('#gate-card');
    const body = $('#gate-card-body');
    const isPre = state.quizType === 'pre';
    const cfg = state.publicConfig;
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
                <div class="gate-desc">
                  Halo <strong>${escapeHtml(state.selectedParticipant.nama)}</strong>, Anda belum mengerjakan <strong>Pre-Test</strong>.
                  Anda tidak dapat mengerjakan Post-Test sebelum menyelesaikan Pre-Test.
                </div>
              </div>
            </div>
            <div class="gate-actions">
              <button type="button" class="btn btn-accent" id="btn-go-pretest">
                ${svgIcon('bookOpen', 16)}
                <span>Kerjakan Pre-Test Sekarang</span>
                ${svgIcon('arrowRight', 16)}
              </button>
            </div>
          </div>
        `;
        $('#btn-go-pretest').addEventListener('click', async () => {
          state.quizType = 'pre';
          renderQuizModePills();
          await refreshParticipantStatus();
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
                  ? `<div class="gate-desc" style="margin-top:6px;">Skor tercatat: <strong>${summary.score}/${summary.max_score} (${summary.percentage}%)</strong> • Waktu submit: ${escapeHtml(new Date(summary.submitted_at).toLocaleString('id-ID'))}</div>`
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
      const goPost = $('#btn-go-posttest');
      if (goPost) {
        goPost.addEventListener('click', async () => {
          state.quizType = 'post';
          renderQuizModePills();
          await refreshParticipantStatus();
        });
      }
      return;
    }

    const qCount = isPre ? state.questionCounts.pre : state.questionCounts.post;
    if (qCount === 0) {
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
    const activeSess = isPre ? status.activeSessions?.pre : status.activeSessions?.post;

    body.innerHTML = `
      <div class="gate-box">
        <div class="gate-banner ready">
          <div class="gate-icon-wrap">${svgIcon(isPre ? 'bookOpen' : 'gradCap', 20)}</div>
          <div>
            <div class="gate-title">Siap Mengerjakan ${isPre ? 'Pre-Test' : 'Post-Test'}</div>
            <div class="gate-desc">
              ${!isPre && status.preCompleted ? 'Pre-Test telah selesai. ' : ''}
              Terdapat <strong>${qCount} pertanyaan</strong>.
              ${cfg.timerEnabled ? `Timer akan berjalan selama <strong>${durMin} menit</strong> setelah Anda menekan tombol mulai.` : 'Tidak ada batas waktu.'}
            </div>
          </div>
        </div>
        <div class="gate-actions">
          <button type="button" class="btn btn-accent btn-lg" id="btn-start-attempt">
            ${svgIcon('play', 16)}
            <span>${activeSess ? 'Lanjutkan Kuis' : `Mulai ${isPre ? 'Pre-Test' : 'Post-Test'} Sekarang`}</span>
          </button>
        </div>
      </div>
    `;
    $('#btn-start-attempt').addEventListener('click', startAttempt);
  }

  async function startAttempt() {
    if (!state.selectedParticipant) return;
    try {
      const data = await api('/api/attempts/start', {
        method: 'POST',
        body: JSON.stringify({
          participantId: state.selectedParticipant.id,
          quizType: state.quizType,
        }),
      });
      state.activeAttempt = data;
      state.clockOffsetMs = data.session.serverNow - Date.now();
      $('#gate-card').classList.add('hidden');
      $('#result-card').classList.add('hidden');
      renderStudentQuestions(data.questions);
      $('#quiz-form').classList.remove('hidden');
      updateProgressTracker();

      if (data.session.timerEnabled && data.session.expiresAt) {
        startTimer(data.session);
      } else {
        $('#timer-bar').classList.remove('hidden', 'warning', 'critical');
        $('#timer-quiz-badge').textContent = state.quizType === 'pre' ? 'PRE-TEST' : 'POST-TEST';
        $('#timer-participant-name').textContent = state.selectedParticipant?.nama || '';
        $('#timer-clock').classList.add('hidden');
      }
      $('#quiz-form').scrollIntoView({ behavior: 'smooth', block: 'start' });
    } catch (err) {
      showToast(err.message);
      await refreshParticipantStatus();
    }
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
      const serverNow = Date.now() + state.clockOffsetMs;
      const remainingMs = Math.max(0, session.expiresAt - serverNow);
      const totalSec = Math.ceil(remainingMs / 1000);

      const hrs = Math.floor(totalSec / 3600);
      const mins = Math.floor((totalSec % 3600) / 60);
      const secs = totalSec % 60;
      disp.textContent =
        hrs > 0
          ? `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
          : `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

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
    const container = $('#questions-render-list');
    container.innerHTML = questions
      .map((q, idx) => {
        let inputHtml = '';
        if (q.type === 'multiple_choice' || q.type === 'true_false') {
          inputHtml = `<div class="q-options">${q.options
            .map(
              (opt) => `
              <label class="q-option-label">
                <input type="radio" name="q_${escapeHtml(q.id)}" value="${escapeHtml(opt.id)}" />
                <span>${escapeHtml(opt.text)}</span>
              </label>
            `
            )
            .join('')}</div>`;
        } else if (q.type === 'checkbox') {
          inputHtml = `<div class="q-options">${q.options
            .map(
              (opt) => `
              <label class="q-option-label">
                <input type="checkbox" name="q_${escapeHtml(q.id)}" value="${escapeHtml(opt.id)}" />
                <span>${escapeHtml(opt.text)}</span>
              </label>
            `
            )
            .join('')}</div>`;
        } else {
          inputHtml = `
            <input type="text" class="std-input" name="q_${escapeHtml(q.id)}" placeholder="Tulis jawaban Anda di sini..." />
          `;
        }

        return `
          <div class="question-card" data-qid="${escapeHtml(q.id)}" data-required="${q.required ? '1' : '0'}" data-type="${escapeHtml(q.type)}">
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
      const oldErr = card.querySelector('.q-error-msg');
      if (oldErr) oldErr.remove();
    });

    for (const q of questions) {
      const card = document.querySelector(`.question-card[data-qid="${CSS.escape(q.id)}"]`);
      let answered = false;

      if (q.type === 'multiple_choice' || q.type === 'true_false') {
        const checked = card.querySelector(`input[name="q_${CSS.escape(q.id)}"]:checked`);
        if (checked) {
          answers[q.id] = checked.value;
          answered = true;
        }
      } else if (q.type === 'checkbox') {
        const checkedList = Array.from(card.querySelectorAll(`input[name="q_${CSS.escape(q.id)}"]:checked`)).map(
          (el) => el.value
        );
        if (checkedList.length > 0) {
          answers[q.id] = checkedList;
          answered = true;
        }
      } else {
        const inp = card.querySelector(`input[name="q_${CSS.escape(q.id)}"]`);
        const val = inp ? inp.value.trim() : '';
        if (val) {
          answers[q.id] = val;
          answered = true;
        }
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
      const res = await api('/api/submissions', {
        method: 'POST',
        body: JSON.stringify({
          participantId: state.selectedParticipant.id,
          quizType: state.quizType,
          sessionId: state.activeAttempt.session.id,
          answers,
        }),
      });
      stopActiveAttempt();
      state.participantStatus = res.status;
      renderResultCard(res);
    } catch (err) {
      showToast('Gagal mengirim jawaban: ' + err.message);
    } finally {
      state.submitting = false;
      submitBtn.disabled = false;
      submitBtn.innerHTML = prevHtml;
    }
  }

  function renderResultCard(res) {
    const isPre = res.quizType === 'pre';
    const card = $('#result-card');
    const body = $('#result-card-body');
    const r = res.result;

    let scoreHtml = '';
    if (res.showScoreAfterSubmit && r) {
      scoreHtml = `
        <div class="score-circle ${r.passed ? 'passed' : 'failed'}">
          <div class="score-pct">${r.percentage}%</div>
          <div class="score-raw">${r.score} / ${r.maxScore} Poin</div>
        </div>
        <div style="margin-bottom:10px;">
          <span class="badge ${r.passed ? 'badge-success' : 'badge-warn'}">
            ${svgIcon(r.passed ? 'checkCircle' : 'alert', 13)}
            <span>${r.passed ? 'LULUS KKM' : 'PERLU PENINGKATAN'}</span>
          </span>
        </div>
      `;
    }

    let breakdownHtml = '';
    if (res.showCorrectAnswers && r?.breakdown?.length) {
      breakdownHtml = `
        <div class="breakdown-list">
          ${r.breakdown
            .map((b, i) => {
              const userText = formatAnswerDisplay(b.userAnswer, b.options);
              const correctText = formatAnswerDisplay(b.correctAnswers, b.options);
              return `
                <div class="breakdown-item ${b.isCorrect ? 'ok' : 'bad'}">
                  <div class="breakdown-q">${i + 1}. ${escapeHtml(b.prompt)} (${b.earned}/${b.maxPoints} poin)</div>
                  <div class="breakdown-meta">
                    Jawaban Anda: <strong>${escapeHtml(userText || '(Kosong)')}</strong>
                    ${!b.isCorrect && correctText ? ` • Kunci: <strong>${escapeHtml(correctText)}</strong>` : ''}
                  </div>
                  ${b.explanation ? `<div class="breakdown-exp">${svgIcon('lightbulb', 15)}<span>${escapeHtml(b.explanation)}</span></div>` : ''}
                </div>
              `;
            })
            .join('')}
        </div>
      `;
    }

    const canGoPost = isPre && state.publicConfig?.postTestEnabled;

    body.innerHTML = `
      <div class="result-summary">
        ${scoreHtml}
        <h2 style="margin:0 0 6px;">${isPre ? 'Pre-Test' : 'Post-Test'} Berhasil Dikirim</h2>
        <p style="margin:0;color:var(--text-muted);font-size:14px;">
          Terima kasih, <strong>${escapeHtml(state.selectedParticipant?.nama || '')}</strong> (${escapeHtml(state.selectedParticipant?.store || '-')}).
          Durasi pengerjaan: ${formatDuration(res.durationSeconds)}.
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

    const postBtn = $('#btn-after-pre-go-post');
    if (postBtn) {
      postBtn.addEventListener('click', async () => {
        state.quizType = 'post';
        renderQuizModePills();
        card.classList.add('hidden');
        await refreshParticipantStatus();
      });
    }
    $('#btn-done-reset').addEventListener('click', clearSelectedParticipant);
  }

  function formatAnswerDisplay(ans, options) {
    if (ans === null || ans === undefined || ans === '') return '';
    const optMap = new Map((options || []).map((o) => [o.id, o.text]));
    if (Array.isArray(ans)) {
      return ans.map((v) => optMap.get(v) || v).join(', ');
    }
    return optMap.get(ans) || String(ans);
  }

  function formatDuration(sec) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return m > 0 ? `${m} menit ${s} detik` : `${s} detik`;
  }

  // ==================== ADMIN: BUILDER ====================
  async function loadAdminState() {
    const data = await api('/api/admin/state');
    state.adminConfig = data.config;
    state.adminQuestions = data.questions;
    state.builderDirty = false;
    $('#builder-unsaved-banner').classList.add('hidden');
  }

  function markBuilderDirty() {
    state.builderDirty = true;
    $('#builder-unsaved-banner').classList.remove('hidden');
  }

  function addNewQuestion() {
    const id = 'q-' + Date.now();
    state.adminQuestions.push({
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
    setTimeout(() => {
      const cards = $$('.builder-card');
      cards[cards.length - 1]?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 50);
  }

  function renderBuilder() {
    const list = $('#builder-list');
    if (!state.adminQuestions.length) {
      list.innerHTML = `<div class="panel-card" style="padding:36px;text-align:center;color:var(--text-muted);">Belum ada pertanyaan. Klik <strong>Tambah Pertanyaan</strong> untuk mulai membuat soal.</div>`;
      return;
    }

    list.innerHTML = state.adminQuestions
      .map((q, idx) => {
        const isChoice = q.type === 'multiple_choice' || q.type === 'checkbox' || q.type === 'true_false';
        let bodyHtml = '';

        if (isChoice) {
          bodyHtml = `
            <div class="builder-options-list">
              ${(q.options || [])
                .map((opt, oIdx) => {
                  const isCorrect = (q.correctAnswers || []).includes(opt.id);
                  const inputType = q.type === 'checkbox' ? 'checkbox' : 'radio';
                  return `
                    <div class="builder-opt-row">
                      <input
                        type="${inputType}"
                        name="correct_${escapeHtml(q.id)}"
                        class="b-correct-toggle"
                        data-qidx="${idx}"
                        data-optid="${escapeHtml(opt.id)}"
                        ${isCorrect ? 'checked' : ''}
                        title="Tandai sebagai kunci jawaban"
                      />
                      <input
                        type="text"
                        class="std-input b-opt-text"
                        data-qidx="${idx}"
                        data-oidx="${oIdx}"
                        value="${escapeHtml(opt.text)}"
                        ${q.type === 'true_false' ? 'readonly' : ''}
                      />
                      ${
                        q.type !== 'true_false' && q.options.length > 2
                          ? `<button type="button" class="btn btn-ghost btn-xs b-del-opt" data-qidx="${idx}" data-oidx="${oIdx}" title="Hapus opsi">${svgIcon('x', 14)}</button>`
                          : ''
                      }
                    </div>
                  `;
                })
                .join('')}
            </div>
            ${
              q.type !== 'true_false'
                ? `<button type="button" class="btn btn-ghost btn-xs b-add-opt" data-qidx="${idx}">${svgIcon('plus', 14)}<span>Tambah Pilihan Jawaban</span></button>`
                : ''
            }
          `;
        } else {
          bodyHtml = `
            <div class="input-group" style="margin-top:8px;">
              <label>Kata Kunci Jawaban Benar (pisahkan dengan koma, kosongkan jika semua isian diterima)</label>
              <input type="text" class="std-input b-short-keys" data-qidx="${idx}" value="${escapeHtml((q.correctAnswers || []).join(', '))}" placeholder="Contoh: cross selling, upselling" />
            </div>
          `;
        }

        return `
          <div class="builder-card" data-qidx="${idx}">
            <div class="builder-card-top">
              <div style="display:flex;flex-direction:column;gap:8px;">
                <input type="text" class="std-input b-prompt" data-qidx="${idx}" value="${escapeHtml(q.prompt)}" placeholder="Tulis pertanyaan..." style="font-weight:600;font-size:15px;" />
                <input type="text" class="std-input b-desc" data-qidx="${idx}" value="${escapeHtml(q.description || '')}" placeholder="Keterangan tambahan (opsional)..." style="font-size:13px;" />
              </div>
              <span class="badge badge-muted">#${idx + 1}</span>
            </div>

            <div class="builder-controls-row">
              <select class="std-input b-type" data-qidx="${idx}" title="Tipe Pertanyaan">
                <option value="multiple_choice" ${q.type === 'multiple_choice' ? 'selected' : ''}>Pilihan Ganda (1 Jawaban)</option>
                <option value="checkbox" ${q.type === 'checkbox' ? 'selected' : ''}>Kotak Centang (Banyak Jawaban)</option>
                <option value="true_false" ${q.type === 'true_false' ? 'selected' : ''}>Benar / Salah</option>
                <option value="short_answer" ${q.type === 'short_answer' ? 'selected' : ''}>Jawaban Singkat</option>
              </select>

              <select class="std-input b-target" data-qidx="${idx}" title="Target Kuis">
                <option value="both" ${q.target === 'both' ? 'selected' : ''}>Muncul di Pre &amp; Post-Test</option>
                <option value="pre" ${q.target === 'pre' ? 'selected' : ''}>Khusus Pre-Test</option>
                <option value="post" ${q.target === 'post' ? 'selected' : ''}>Khusus Post-Test</option>
              </select>

              <label style="font-size:13px;display:inline-flex;align-items:center;gap:6px;">
                Poin:
                <input type="number" min="0" max="100" class="std-input b-points" data-qidx="${idx}" value="${Number(q.points ?? 10)}" style="width:78px;" />
              </label>

              <label style="font-size:13px;display:inline-flex;align-items:center;gap:6px;cursor:pointer;">
                <input type="checkbox" class="b-required" data-qidx="${idx}" ${q.required ? 'checked' : ''} />
                Wajib diisi
              </label>
            </div>

            <div style="font-size:12px;color:var(--text-muted);margin-bottom:4px;">
              ${isChoice ? 'Centang bulatan/kotak di sebelah kiri opsi untuk menentukan <strong>Kunci Jawaban</strong>:' : ''}
            </div>
            ${bodyHtml}

            <div class="input-group" style="margin-top:10px;">
              <input type="text" class="std-input b-explanation" data-qidx="${idx}" value="${escapeHtml(q.explanation || '')}" placeholder="Pembahasan jawaban (opsional, tampil setelah submit)..." style="font-size:12.5px;" />
            </div>

            <div class="builder-card-footer">
              <div style="display:flex;gap:6px;">
                <button type="button" class="btn btn-glass btn-xs b-move-up" data-qidx="${idx}" ${idx === 0 ? 'disabled' : ''}>${svgIcon('arrowUp', 13)}<span>Naik</span></button>
                <button type="button" class="btn btn-glass btn-xs b-move-down" data-qidx="${idx}" ${idx === state.adminQuestions.length - 1 ? 'disabled' : ''}>${svgIcon('arrowDown', 13)}<span>Turun</span></button>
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

    list.querySelectorAll('.b-prompt').forEach((el) =>
      el.addEventListener('input', () => {
        state.adminQuestions[Number(el.dataset.qidx)].prompt = el.value;
        markBuilderDirty();
      })
    );
    list.querySelectorAll('.b-desc').forEach((el) =>
      el.addEventListener('input', () => {
        state.adminQuestions[Number(el.dataset.qidx)].description = el.value;
        markBuilderDirty();
      })
    );
    list.querySelectorAll('.b-explanation').forEach((el) =>
      el.addEventListener('input', () => {
        state.adminQuestions[Number(el.dataset.qidx)].explanation = el.value;
        markBuilderDirty();
      })
    );
    list.querySelectorAll('.b-points').forEach((el) =>
      el.addEventListener('input', () => {
        state.adminQuestions[Number(el.dataset.qidx)].points = Number(el.value || 0);
        markBuilderDirty();
      })
    );
    list.querySelectorAll('.b-required').forEach((el) =>
      el.addEventListener('change', () => {
        state.adminQuestions[Number(el.dataset.qidx)].required = el.checked;
        markBuilderDirty();
      })
    );
    list.querySelectorAll('.b-target').forEach((el) =>
      el.addEventListener('change', () => {
        state.adminQuestions[Number(el.dataset.qidx)].target = el.value;
        markBuilderDirty();
      })
    );
    list.querySelectorAll('.b-type').forEach((el) =>
      el.addEventListener('change', () => {
        const q = state.adminQuestions[Number(el.dataset.qidx)];
        const newType = el.value;
        q.type = newType;
        if (newType === 'true_false') {
          q.options = [
            { id: 'true', text: 'Benar' },
            { id: 'false', text: 'Salah' },
          ];
          q.correctAnswers = ['true'];
        } else if (newType === 'short_answer') {
          q.options = [];
          q.correctAnswers = [];
        } else {
          if (!q.options || q.options.length < 2 || (q.options[0]?.id === 'true' && q.options[1]?.id === 'false')) {
            const base = q.id;
            q.options = [
              { id: `${base}-a`, text: 'Pilihan A' },
              { id: `${base}-b`, text: 'Pilihan B' },
            ];
            q.correctAnswers = [`${base}-a`];
          }
          if (newType === 'multiple_choice' && q.correctAnswers.length > 1) {
            q.correctAnswers = [q.correctAnswers[0]];
          }
        }
        markBuilderDirty();
        renderBuilder();
      })
    );
    list.querySelectorAll('.b-opt-text').forEach((el) =>
      el.addEventListener('input', () => {
        const q = state.adminQuestions[Number(el.dataset.qidx)];
        q.options[Number(el.dataset.oidx)].text = el.value;
        markBuilderDirty();
      })
    );
    list.querySelectorAll('.b-correct-toggle').forEach((el) =>
      el.addEventListener('change', () => {
        const q = state.adminQuestions[Number(el.dataset.qidx)];
        const optId = el.dataset.optid;
        if (q.type === 'checkbox') {
          const set = new Set(q.correctAnswers || []);
          if (el.checked) set.add(optId);
          else set.delete(optId);
          q.correctAnswers = Array.from(set);
        } else {
          q.correctAnswers = [optId];
        }
        markBuilderDirty();
      })
    );
    list.querySelectorAll('.b-short-keys').forEach((el) =>
      el.addEventListener('input', () => {
        const q = state.adminQuestions[Number(el.dataset.qidx)];
        q.correctAnswers = el.value
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);
        markBuilderDirty();
      })
    );
    list.querySelectorAll('.b-add-opt').forEach((el) =>
      el.addEventListener('click', () => {
        const q = state.adminQuestions[Number(el.dataset.qidx)];
        const optId = `opt-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
        q.options.push({ id: optId, text: `Pilihan ${q.options.length + 1}` });
        markBuilderDirty();
        renderBuilder();
      })
    );
    list.querySelectorAll('.b-del-opt').forEach((el) =>
      el.addEventListener('click', () => {
        const q = state.adminQuestions[Number(el.dataset.qidx)];
        const removed = q.options.splice(Number(el.dataset.oidx), 1)[0];
        q.correctAnswers = (q.correctAnswers || []).filter((id) => id !== removed.id);
        markBuilderDirty();
        renderBuilder();
      })
    );
    list.querySelectorAll('.b-move-up').forEach((el) =>
      el.addEventListener('click', () => {
        const idx = Number(el.dataset.qidx);
        if (idx <= 0) return;
        [state.adminQuestions[idx - 1], state.adminQuestions[idx]] = [
          state.adminQuestions[idx],
          state.adminQuestions[idx - 1],
        ];
        markBuilderDirty();
        renderBuilder();
      })
    );
    list.querySelectorAll('.b-move-down').forEach((el) =>
      el.addEventListener('click', () => {
        const idx = Number(el.dataset.qidx);
        if (idx >= state.adminQuestions.length - 1) return;
        [state.adminQuestions[idx], state.adminQuestions[idx + 1]] = [
          state.adminQuestions[idx + 1],
          state.adminQuestions[idx],
        ];
        markBuilderDirty();
        renderBuilder();
      })
    );
    list.querySelectorAll('.b-dup').forEach((el) =>
      el.addEventListener('click', () => {
        const idx = Number(el.dataset.qidx);
        const orig = JSON.parse(JSON.stringify(state.adminQuestions[idx]));
        const stamp = Date.now();
        orig.id = `q-${stamp}`;
        if (orig.type !== 'true_false') {
          const idMap = new Map();
          orig.options = (orig.options || []).map((o, i) => {
            const nid = `${orig.id}-o${i}`;
            idMap.set(o.id, nid);
            return { id: nid, text: o.text };
          });
          orig.correctAnswers = (orig.correctAnswers || []).map((cid) => idMap.get(cid) || cid);
        }
        state.adminQuestions.splice(idx + 1, 0, orig);
        markBuilderDirty();
        renderBuilder();
      })
    );
    list.querySelectorAll('.b-del').forEach((el) =>
      el.addEventListener('click', () => {
        const idx = Number(el.dataset.qidx);
        if (!confirm(`Hapus pertanyaan #${idx + 1}?`)) return;
        state.adminQuestions.splice(idx, 1);
        markBuilderDirty();
        renderBuilder();
      })
    );
  }

  async function saveBuilderQuestions() {
    try {
      const data = await api('/api/admin/questions', {
        method: 'PUT',
        body: JSON.stringify({ questions: state.adminQuestions }),
      });
      state.adminQuestions = data.questions;
      state.builderDirty = false;
      $('#builder-unsaved-banner').classList.add('hidden');
      await loadPublicQuiz();
      showToast('Semua pertanyaan berhasil disimpan!');
    } catch (err) {
      showToast('Gagal menyimpan soal: ' + err.message);
    }
  }

  // ==================== ADMIN: SETTINGS ====================
  function renderSettingsForm() {
    const c = state.adminConfig;
    if (!c) return;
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

    $$('.swatch').forEach((s) => s.classList.toggle('active', s.dataset.color === c.themeColor));
  }

  async function saveSettings() {
    const activeSwatch = $('.swatch.active');
    const payload = {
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
      adminPin: $('#set-adminPin').value.trim() || state.adminPin,
      themeColor: activeSwatch ? activeSwatch.dataset.color : state.adminConfig.themeColor,
    };

    try {
      const res = await api('/api/admin/config', {
        method: 'PUT',
        body: JSON.stringify(payload),
      });
      state.adminConfig = res.config;
      state.adminPin = res.config.adminPin;
      sessionStorage.setItem('kuis_admin_pin', state.adminPin);
      await loadPublicQuiz();
      showToast('Pengaturan waktu & kuis berhasil disimpan!');
    } catch (err) {
      showToast('Gagal menyimpan pengaturan: ' + err.message);
    }
  }

  async function syncSheetNow() {
    const btn = $('#btn-sync-sheet');
    const prevHtml = btn.innerHTML;
    btn.disabled = true;
    btn.textContent = 'Menyinkronkan...';
    try {
      const res = await api('/api/admin/sync-sheet', { method: 'POST', body: JSON.stringify({ tab: 'Recap' }) });
      $('#sync-status-desc').textContent = res.log || 'Sinkronisasi tab Recap berhasil.';
      await loadPublicQuiz();
      showToast('Sinkronisasi data tab Recap berhasil!');
    } catch (err) {
      showToast(err.message);
    } finally {
      btn.disabled = false;
      btn.innerHTML = prevHtml;
    }
  }

  // ==================== ADMIN: RESULTS ====================
  async function loadAdminResults() {
    try {
      const data = await api('/api/admin/results');
      state.adminResults = data;
      populateTrainerFilter(data.paired);
      renderKpis(data.paired);
      renderResultsTable();
    } catch (err) {
      showToast('Gagal memuat hasil: ' + err.message);
    }
  }

  function populateTrainerFilter(paired) {
    const sel = $('#results-filter-trainer');
    const prev = sel.value;
    const trainers = [...new Set(paired.map((r) => r.participant.trainerHo).filter(Boolean))].sort();
    sel.innerHTML =
      '<option value="all">Semua Trainer HO</option>' +
      trainers.map((t) => `<option value="${escapeHtml(t)}">${escapeHtml(t)}</option>`).join('');
    if (trainers.includes(prev)) sel.value = prev;
  }

  function renderKpis(paired) {
    const preDone = paired.filter((r) => r.pre);
    const postDone = paired.filter((r) => r.post);
    const avgPre = preDone.length
      ? (preDone.reduce((s, r) => s + r.pre.percentage, 0) / preDone.length).toFixed(1)
      : '-';
    const avgPost = postDone.length
      ? (postDone.reduce((s, r) => s + r.post.percentage, 0) / postDone.length).toFixed(1)
      : '-';
    const withGain = paired.filter((r) => r.gainPercentage !== null);
    const avgGain = withGain.length
      ? (withGain.reduce((s, r) => s + r.gainPercentage, 0) / withGain.length).toFixed(1)
      : '-';

    $('#kpi-grid').innerHTML = `
      <div class="kpi-card"><div class="kpi-label">Total Staff</div><div class="kpi-val">${paired.length}</div></div>
      <div class="kpi-card"><div class="kpi-label">Selesai Pre-Test</div><div class="kpi-val">${preDone.length}</div></div>
      <div class="kpi-card"><div class="kpi-label">Selesai Post-Test</div><div class="kpi-val">${postDone.length}</div></div>
      <div class="kpi-card"><div class="kpi-label">Rata-rata Pre / Post</div><div class="kpi-val">${avgPre}% / ${avgPost}%</div></div>
      <div class="kpi-card"><div class="kpi-label">Rata-rata Kenaikan</div><div class="kpi-val">${avgGain !== '-' && Number(avgGain) > 0 ? '+' + avgGain : avgGain}%</div></div>
    `;
  }

  function renderResultsTable() {
    const q = $('#results-filter-q').value.trim().toLowerCase();
    const statusFilter = $('#results-filter-status').value;
    const trainerFilter = $('#results-filter-trainer').value;

    const filtered = state.adminResults.paired.filter((row) => {
      const p = row.participant;
      if (q) {
        const hay = `${p.nama} ${p.nik} ${p.store} ${p.seedEmail}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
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
          ? `<div><span class="badge ${row.pre.passed ? 'badge-success' : 'badge-warn'}">${row.pre.percentage}% (${row.pre.score}/${row.pre.maxScore})</span></div>
             <div style="font-size:11.5px;color:var(--text-muted);margin-top:4px;">${formatDuration(row.pre.durationSeconds)}</div>`
          : `<span class="badge badge-muted">Belum</span>`;

        const postCell = row.post
          ? `<div><span class="badge ${row.post.passed ? 'badge-success' : 'badge-warn'}">${row.post.percentage}% (${row.post.score}/${row.post.maxScore})</span></div>
             <div style="font-size:11.5px;color:var(--text-muted);margin-top:4px;">${formatDuration(row.post.durationSeconds)}</div>`
          : `<span class="badge badge-muted">Terkunci / Belum</span>`;

        const gain = row.gainPercentage;
        const gainCell =
          gain === null
            ? '-'
            : `<span class="badge ${gain >= 0 ? 'badge-success' : 'badge-warn'}">${gain > 0 ? '+' : ''}${gain}%</span>`;

        return `
          <tr>
            <td>
              <strong>${escapeHtml(p.nama)}</strong>
              <div style="font-size:12px;color:var(--text-muted);">NIK: ${escapeHtml(p.nik || '-')} • ${escapeHtml(p.seedEmail || '-')}</div>
            </td>
            <td>
              <div>${escapeHtml(p.store || '-')}</div>
              <div style="font-size:12px;color:var(--text-muted);">${escapeHtml(p.positions || '-')} (${escapeHtml(p.typeStore || '-')})</div>
            </td>
            <td>
              <div>${escapeHtml(p.trainerHo || '-')}</div>
              <div style="font-size:12px;color:var(--text-muted);">AM: ${escapeHtml(p.am || '-')}</div>
            </td>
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

    tbody.querySelectorAll('.r-view').forEach((btn) => {
      btn.addEventListener('click', () => openSubmissionDetail(btn.dataset.id));
    });
    tbody.querySelectorAll('.r-del').forEach((btn) => {
      btn.addEventListener('click', () => deleteSubmission(btn.dataset.id));
    });
  }

  function openSubmissionDetail(subId) {
    const sub = state.adminResults.submissions.find((s) => s.id === subId);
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
            <div class="breakdown-meta">
              Jawaban: <strong>${escapeHtml(formatAnswerDisplay(b.userAnswer, b.options) || '(Kosong)')}</strong>
              • Kunci: <strong>${escapeHtml(formatAnswerDisplay(b.correctAnswers, b.options) || '-')}</strong>
            </div>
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
    try {
      await api(`/api/admin/results/${encodeURIComponent(id)}`, { method: 'DELETE' });
      showToast('Submission dihapus.');
      await loadAdminResults();
    } catch (err) {
      showToast('Gagal menghapus: ' + err.message);
    }
  }

  async function clearAllResults() {
    if (!confirm('Yakin ingin menghapus SEMUA data hasil Pre-Test & Post-Test? Tindakan ini tidak bisa dibatalkan.')) return;
    try {
      await api('/api/admin/results', { method: 'DELETE' });
      showToast('Semua hasil berhasil direset.');
      await loadAdminResults();
    } catch (err) {
      showToast('Gagal mereset hasil: ' + err.message);
    }
  }

  init();
})();