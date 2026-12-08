(() => {
  'use strict';

  const DEFAULT_GAS_URL = 'https://script.google.com/macros/s/AKfycbwZkne6u-vbdD_w5I3uR9AUHbx3peKIuu3yDG_59noP28lAEOCQ7_J761S_keCEAj4fqA/exec';

  function getGasUrl() {
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        const raw = localStorage.getItem(k);
        if (raw && raw.includes('script.google.com/macros/s/')) {
          try {
            const parsed = JSON.parse(raw);
            if (parsed && typeof parsed.gasUrl === 'string' && parsed.gasUrl.includes('script.google.com')) {
              return parsed.gasUrl;
            }
          } catch (_) {
            if (raw.startsWith('https://script.google.com/')) return raw.trim();
          }
        }
      }
    } catch (_) {}
    return DEFAULT_GAS_URL;
  }

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function getInitials(name) {
    const parts = String(name || '').trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return 'ST';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  function makeParticipantKey(p) {
    const nik = String(p.nik || '').trim().toLowerCase();
    const store = String(p.store || '').trim().toLowerCase();
    const nama = String(p.nama || '').trim().toLowerCase();
    return (nik || store) + '|' + nama;
  }

  function todayIso() {
    const d = new Date();
    const off = d.getTimezoneOffset();
    const local = new Date(d.getTime() - off * 60000);
    return local.toISOString().slice(0, 10);
  }

  function formatDateIndo(isoDate) {
    if (!isoDate) return '-';
    try {
      const [y, m, d] = isoDate.split('-').map(Number);
      const dt = new Date(y, (m || 1) - 1, d || 1);
      return dt.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    } catch (_) {
      return isoDate;
    }
  }

  function formatTimeShort(iso) {
    if (!iso) return '';
    try {
      const d = new Date(iso);
      return d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
    } catch (_) {
      return '';
    }
  }

  const store = {
    participants: [],
    sessions: [],
    submissions: [],
    attendances: [],
    loaded: false,
    loading: false
  };

  async function loadAllServerData(force = false) {
    if (store.loading) return;
    if (store.loaded && !force) return;
    store.loading = true;
    const url = getGasUrl();
    try {
      const [recapRes, initRes, attRes] = await Promise.all([
        fetch(`${url}?action=recap`).then((r) => r.json()).catch(() => ({ ok: false })),
        fetch(`${url}?action=init`).then((r) => r.json()).catch(() => ({ ok: false })),
        fetch(`${url}?action=attendance`).then((r) => r.json()).catch(() => ({ ok: false }))
      ]);

      if (recapRes && recapRes.ok && Array.isArray(recapRes.participants)) {
        store.participants = recapRes.participants;
      }
      if (initRes && initRes.ok) {
        store.sessions = Array.isArray(initRes.sessions) ? initRes.sessions : [];
        store.submissions = Array.isArray(initRes.submissions) ? initRes.submissions : [];
      }
      if (attRes && attRes.ok && Array.isArray(attRes.attendances)) {
        store.attendances = attRes.attendances;
      }
      store.loaded = true;
    } finally {
      store.loading = false;
    }
  }

  // =========================================================================
  // MODE 1: LINK KHUSUS STAFF (?mode=absensi) - IDENTIK 100% DENGAN ?mode=staff
  // =========================================================================
  async function renderStandaloneAbsensiMode() {
    document.title = 'Absensi Training Digimap';
    document.body.classList.add('student-only');

    // Sembunyikan shell kuis lama agar tidak bentrok ID, tetap pertahankan tema aktif
    const oldApp = document.getElementById('app');
    if (oldApp) oldApp.style.display = 'none';

    let root = document.getElementById('absensi-app');
    if (!root) {
      root = document.createElement('div');
      root.id = 'absensi-app';
      root.className = 'app-shell';
      document.body.appendChild(root);
    }

    const sessionParam = new URLSearchParams(window.location.search).get('session') || '';

    root.innerHTML = `
      <!-- Hub Header (Persis seperti ?mode=staff) -->
      <header class="glass-header" id="abs-topbar">
        <div class="brand">
          <h1>Absensi Training Digimap Staff</h1>
          <p>Portal Kehadiran &amp; Pemadanan Data Training Staff</p>
        </div>

        <div class="header-actions">
          <div class="status-pill" id="abs-hub-status-pill">
            <span>Memuat...</span>
          </div>
          <button class="btn-theme" id="abs-btn-theme-toggle" type="button" title="Ganti Tema Terang / Gelap" aria-label="Ganti Tema">
            <svg class="ui-icon i-sun" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>
            <svg class="ui-icon i-moon" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>
          </button>
        </div>
      </header>

      <!-- Main Container (Persis seperti ?mode=staff) -->
      <main class="main-wrap">
        <section class="tab-panel active">
          <div class="form-column">

            <!-- Hero Attendance Header Card -->
            <div class="panel-card header-card">
              <div class="quiz-mode-row">
                <div class="mode-pills" role="tablist" aria-label="Status Kehadiran">
                  <button type="button" class="mode-pill active" id="abs-pill-reg" data-remedial="Tidak">
                    <svg class="ui-icon" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><polyline points="16 11 18 13 22 9"/></svg>
                    <span>Regular Class</span>
                  </button>
                  <button type="button" class="mode-pill" id="abs-pill-rem" data-remedial="Ya">
                    <svg class="ui-icon" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16"/><path d="M16 16h5v5"/></svg>
                    <span>Remedial</span>
                  </button>
                </div>

                <span class="question-count-pill" id="abs-recap-count-pill">0 Staff Recap</span>
              </div>

              <h2 class="form-title" id="abs-hero-title">Form Absensi Training Staff</h2>
              <p class="form-desc" id="abs-hero-desc">Pilih nama Anda dari daftar pemadanan server (Recap), lalu lengkapi detail materi dan trainer sebelum mengirim absensi.</p>
              <div class="form-info-chips" id="abs-info-chips">
                <span class="info-chip">${esc(formatDateIndo(todayIso()))}</span>
                <span class="info-chip" id="abs-chip-remedial">Status: Regular (Tidak Remedial)</span>
              </div>
            </div>

            <!-- Staff Lookup & Auto-Fill Card (Persis seperti ?mode=staff) -->
            <div class="panel-card" id="abs-participant-card">
              <div class="field-header">
                <label for="abs-name-search-input" class="field-label">
                  Identitas Staff <span class="req">*</span>
                </label>
                <span class="field-hint">Ketik nama lengkap atau NIK Anda, lalu pilih nama yang muncul untuk mengisi detail secara otomatis.</span>
              </div>

              <div class="autocomplete-wrap" id="abs-autocomplete-wrap">
                <div class="search-input-box">
                  <span class="search-icon" aria-hidden="true">
                    <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
                  </span>
                  <input
                    type="text"
                    id="abs-name-search-input"
                    class="search-box search-input"
                    placeholder="Ketik nama lengkap Anda (mis. Riad Solihin, Heni Afriani)..."
                    autocomplete="off"
                    role="combobox"
                    aria-expanded="false"
                    aria-controls="abs-suggest-dropdown"
                  />
                  <button type="button" class="clear-search-btn hidden" id="abs-btn-clear-participant" title="Ganti Nama" aria-label="Hapus Pilihan">
                    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                  </button>
                </div>

                <div class="suggest-dropdown hidden" id="abs-suggest-dropdown" role="listbox"></div>
              </div>

              <!-- Auto-Filled Details Bento Grid (Persis seperti ?mode=staff) -->
              <div class="autofill-panel hidden" id="abs-autofill-panel">
                <div class="autofill-header">
                  <div class="autofill-title-group">
                    <span class="autofill-avatar" id="abs-autofill-avatar">ST</span>
                    <div>
                      <div class="autofill-title" id="abs-autofill-hero-name">Nama Staff</div>
                      <div class="autofill-sub" id="abs-autofill-source-badge">Detail Staff • Pemadanan Server (Recap)</div>
                    </div>
                  </div>
                  <button type="button" class="btn btn-glass btn-xs" id="abs-btn-change-name">
                    <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/></svg>
                    <span>Ganti Nama</span>
                  </button>
                </div>

                <div class="autofill-grid" id="abs-autofill-grid"></div>
              </div>
            </div>

            <!-- Form Detail Absensi (Materi, Trainer Name, Remedial) -->
            <form id="abs-attendance-form" class="panel-card" novalidate>
              <div class="field-header">
                <label class="field-label">Detail Sesi &amp; Kehadiran <span class="req">*</span></label>
                <span class="field-hint">Lengkapi materi training, nama trainer, dan status remedial Anda.</span>
              </div>

              <div class="abs-extra-grid">
                <div class="abs-extra-field" style="grid-column: 1 / -1;">
                  <label for="abs-materi-input" class="field-label">Materi <span class="req">*</span></label>
                  <input type="text" id="abs-materi-input" class="std-input" list="abs-materi-datalist" placeholder="Pilih atau ketik judul materi training..." required />
                  <datalist id="abs-materi-datalist"></datalist>
                </div>

                <div class="abs-extra-field">
                  <label for="abs-trainer-input" class="field-label">Trainer Name <span class="req">*</span></label>
                  <input type="text" id="abs-trainer-input" class="std-input" placeholder="Masukkan nama trainer..." required />
                </div>

                <div class="abs-extra-field">
                  <label for="abs-remedial-select" class="field-label">Remedial <span class="req">*</span></label>
                  <select id="abs-remedial-select" class="std-input" required>
                    <option value="Tidak">Tidak (Regular)</option>
                    <option value="Ya">Ya (Remedial)</option>
                  </select>
                </div>
              </div>

              <div class="form-submit-row">
                <button type="submit" class="btn btn-accent btn-lg" id="abs-btn-submit">
                  <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
                  <span>Kirim Absensi</span>
                </button>
                <button type="button" class="btn btn-ghost" id="abs-btn-reset">
                  Kosongkan pilihan
                </button>
              </div>
            </form>

            <!-- Submission Result Card (Persis seperti ?mode=staff) -->
            <div id="abs-result-card" class="panel-card hidden">
              <div id="abs-result-card-body"></div>
            </div>

          </div>
        </section>
      </main>
    `;

    // Sinkronkan tombol theme toggle dengan mekanisme tema bawaan
    const themeBtn = document.getElementById('abs-btn-theme-toggle');
    if (themeBtn) {
      themeBtn.addEventListener('click', () => {
        const origThemeBtn = document.getElementById('btn-theme-toggle');
        if (origThemeBtn) {
          origThemeBtn.click();
        } else {
          const isLight = document.documentElement.getAttribute('data-theme') === 'light';
          document.documentElement.setAttribute('data-theme', isLight ? 'dark' : 'light');
        }
      });
    }

    await loadAllServerData(true);

    const statusPill = document.getElementById('abs-hub-status-pill');
    const countPill = document.getElementById('abs-recap-count-pill');
    const searchInput = document.getElementById('abs-name-search-input');
    const clearBtn = document.getElementById('abs-btn-clear-participant');
    const dropdown = document.getElementById('abs-suggest-dropdown');
    const autofillPanel = document.getElementById('abs-autofill-panel');
    const autofillAvatar = document.getElementById('abs-autofill-avatar');
    const autofillHeroName = document.getElementById('abs-autofill-hero-name');
    const autofillGrid = document.getElementById('abs-autofill-grid');
    const changeNameBtn = document.getElementById('abs-btn-change-name');
    const materiInput = document.getElementById('abs-materi-input');
    const materiDatalist = document.getElementById('abs-materi-datalist');
    const trainerInput = document.getElementById('abs-trainer-input');
    const remedialSelect = document.getElementById('abs-remedial-select');
    const pillReg = document.getElementById('abs-pill-reg');
    const pillRem = document.getElementById('abs-pill-rem');
    const chipRemedial = document.getElementById('abs-chip-remedial');
    const formEl = document.getElementById('abs-attendance-form');
    const submitBtn = document.getElementById('abs-btn-submit');
    const resetBtn = document.getElementById('abs-btn-reset');
    const resultCard = document.getElementById('abs-result-card');
    const resultBody = document.getElementById('abs-result-card-body');

    if (store.participants.length > 0) {
      statusPill.innerHTML = '<span>Online</span>';
      countPill.textContent = `${store.participants.length} Staff Recap`;
    } else {
      statusPill.innerHTML = '<span>Offline / Cek Deploy GAS</span>';
      countPill.textContent = '0 Staff Recap';
    }

    // Isi pilihan materi dari Quiz_Sessions (jika URL membawa ?session=..., otomatis pilih materi sesi tersebut)
    const sessionTitles = [];
    store.sessions.forEach((s) => {
      const t = (s.config && s.config.title) || s.title;
      if (t && !sessionTitles.includes(t)) sessionTitles.push(t);
      if (sessionParam && String(s.id) === sessionParam && t) {
        materiInput.value = t;
      }
    });
    sessionTitles.forEach((t) => {
      const opt = document.createElement('option');
      opt.value = t;
      materiDatalist.appendChild(opt);
    });
    if (!materiInput.value && sessionTitles.length === 1) {
      materiInput.value = sessionTitles[0];
    }

    // Sinkronkan pill Regular / Remedial di hero card dengan dropdown Remedial
    function syncRemedialUI(val) {
      const isRem = val === 'Ya';
      remedialSelect.value = isRem ? 'Ya' : 'Tidak';
      pillReg.classList.toggle('active', !isRem);
      pillRem.classList.toggle('active', isRem);
      chipRemedial.textContent = isRem ? 'Status: Remedial (Ya)' : 'Status: Regular (Tidak Remedial)';
    }

    pillReg.addEventListener('click', () => syncRemedialUI('Tidak'));
    pillRem.addEventListener('click', () => syncRemedialUI('Ya'));
    remedialSelect.addEventListener('change', () => syncRemedialUI(remedialSelect.value));

    let selectedParticipant = null;

    function renderAutofillCard(p) {
      selectedParticipant = p || null;
      if (!p) {
        autofillPanel.classList.add('hidden');
        clearBtn.classList.add('hidden');
        return;
      }

      clearBtn.classList.remove('hidden');
      autofillPanel.classList.remove('hidden');
      autofillAvatar.textContent = getInitials(p.nama);
      autofillHeroName.textContent = p.nama;

      const metaItems = [
        { label: 'NIK', value: p.nik || '-' },
        { label: 'Store', value: p.store || '-' },
        { label: 'Type Store', value: p.typeStore || '-' },
        { label: 'Posisi', value: p.positions || '-' },
        { label: 'SEED Email', value: p.seedEmail || '-' },
        { label: 'Trainer HO', value: p.trainerHo || '-' },
        { label: 'Area Manager (AM)', value: p.am || '-' },
        { label: 'Regional Head (RH)', value: p.rh || '-' },
        { label: 'Region', value: [p.subRegion, p.region].filter(Boolean).join(' • ') || '-' }
      ];

      autofillGrid.innerHTML = metaItems.map((m) => `
        <div class="autofill-item">
          <div class="autofill-k">${esc(m.label)}</div>
          <div class="autofill-v">${esc(m.value)}</div>
        </div>
      `).join('');

      if (p.trainerHo && !trainerInput.value.trim()) {
        trainerInput.value = p.trainerHo;
      }
    }

    function openSuggestions(queryText) {
      const q = String(queryText || '').trim().toLowerCase();
      if (!q) {
        dropdown.classList.add('hidden');
        searchInput.setAttribute('aria-expanded', 'false');
        return;
      }

      const matches = store.participants.filter((p) => {
        const hay = `${p.nama} ${p.nik} ${p.store} ${p.positions}`.toLowerCase();
        return hay.includes(q);
      }).slice(0, 25);

      if (matches.length === 0) {
        dropdown.innerHTML = `<div class="suggest-empty" style="padding:12px 14px;opacity:0.75;font-size:13px;">Nama tidak ditemukan di data Recap.</div>`;
        dropdown.classList.remove('hidden');
        searchInput.setAttribute('aria-expanded', 'true');
        return;
      }

      dropdown.innerHTML = matches.map((p, idx) => `
        <div class="suggest-item" role="option" data-idx="${idx}" tabindex="0">
          <div class="suggest-main">
            <strong>${esc(p.nama)}</strong>
            ${p.nik ? `<span class="suggest-nik">(${esc(p.nik)})</span>` : ''}
          </div>
          <div class="suggest-sub">${esc(p.store || '-')}${p.positions ? ' • ' + esc(p.positions) : ''}</div>
        </div>
      `).join('');

      dropdown.querySelectorAll('.suggest-item').forEach((itemEl) => {
        const pick = () => {
          const picked = matches[Number(itemEl.dataset.idx)];
          if (!picked) return;
          searchInput.value = picked.nama;
          dropdown.classList.add('hidden');
          searchInput.setAttribute('aria-expanded', 'false');
          renderAutofillCard(picked);
        };
        itemEl.addEventListener('mousedown', (e) => { e.preventDefault(); pick(); });
        itemEl.addEventListener('click', pick);
      });

      dropdown.classList.remove('hidden');
      searchInput.setAttribute('aria-expanded', 'true');
    }

    searchInput.addEventListener('input', () => {
      if (selectedParticipant && searchInput.value.trim().toLowerCase() !== selectedParticipant.nama.toLowerCase()) {
        renderAutofillCard(null);
      }
      openSuggestions(searchInput.value);
    });

    searchInput.addEventListener('focus', () => {
      if (searchInput.value.trim() && !selectedParticipant) {
        openSuggestions(searchInput.value);
      }
    });

    document.addEventListener('click', (e) => {
      if (!e.target.closest('#abs-autocomplete-wrap')) {
        dropdown.classList.add('hidden');
        searchInput.setAttribute('aria-expanded', 'false');
      }
    });

    const clearSelection = () => {
      searchInput.value = '';
      renderAutofillCard(null);
      dropdown.classList.add('hidden');
      searchInput.focus();
    };

    clearBtn.addEventListener('click', clearSelection);
    changeNameBtn.addEventListener('click', clearSelection);

    resetBtn.addEventListener('click', () => {
      clearSelection();
      materiInput.value = sessionTitles.length === 1 ? sessionTitles[0] : '';
      trainerInput.value = '';
      syncRemedialUI('Tidak');
      resultCard.classList.add('hidden');
    });

    formEl.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!selectedParticipant) {
        alert('Silakan pilih nama Anda terlebih dahulu dari daftar saran Identitas Staff.');
        searchInput.focus();
        return;
      }

      const materi = materiInput.value.trim();
      const trainerName = trainerInput.value.trim();
      const remedial = remedialSelect.value;
      const attendanceDate = todayIso();

      if (!materi) {
        alert('Silakan isi nama Materi terlebih dahulu.');
        materiInput.focus();
        return;
      }
      if (!trainerName) {
        alert('Silakan isi Trainer Name terlebih dahulu.');
        trainerInput.focus();
        return;
      }

      const pKey = makeParticipantKey(selectedParticipant);
      const duplicate = store.attendances.find((a) =>
        makeParticipantKey(a.participant || a) === pKey &&
        String(a.attendanceDate || '') === attendanceDate &&
        String(a.materi || '').trim().toLowerCase() === materi.toLowerCase()
      );
      if (duplicate) {
        resultCard.classList.remove('hidden');
        resultBody.innerHTML = `
          <div style="text-align:center;padding:8px 0;">
            <span class="abs-pill abs-pill-warn">Sudah Tercatat Hadir</span>
            <h3 style="margin:12px 0 6px;">Absensi Sudah Terkirim Sebelumnya</h3>
            <p style="opacity:0.8;font-size:13.5px;margin:0;">
              <strong>${esc(selectedParticipant.nama)}</strong> (${esc(selectedParticipant.store)}) sudah tercatat absen untuk materi <strong>${esc(materi)}</strong> hari ini.
            </p>
          </div>
        `;
        resultCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
        return;
      }

      const origHtml = submitBtn.innerHTML;
      submitBtn.disabled = true;
      submitBtn.innerHTML = `<span>Mengirim Absensi...</span>`;

      const record = {
        id: 'ATT_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
        submittedAt: new Date().toISOString(),
        attendanceDate,
        materi,
        trainerName,
        remedial,
        participantKey: pKey,
        participant: selectedParticipant
      };

      try {
        const res = await fetch(getGasUrl(), {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify({ action: 'submitAttendance', attendance: record })
        }).then((r) => r.json());

        if (!res || !res.ok) {
          throw new Error((res && res.error) || 'Gagal menyimpan data absensi');
        }

        store.attendances.push(record);
        formEl.classList.add('hidden');
        resultCard.classList.remove('hidden');
        resultBody.innerHTML = `
          <div style="text-align:center;padding:10px 4px;">
            <span class="abs-pill abs-pill-ok">Absensi Berhasil Tercatat</span>
            <h2 style="margin:14px 0 6px;font-size:1.35rem;">Terima Kasih, ${esc(selectedParticipant.nama)}!</h2>
            <p style="opacity:0.8;font-size:13.5px;margin:0 0 16px;">
              Kehadiran Anda telah tersinkronisasi otomatis ke sistem monitoring training.
            </p>
            <div class="autofill-grid" style="text-align:left;margin-bottom:16px;">
              <div class="autofill-item"><div class="autofill-k">Store</div><div class="autofill-v">${esc(selectedParticipant.store || '-')}</div></div>
              <div class="autofill-item"><div class="autofill-k">NIK</div><div class="autofill-v">${esc(selectedParticipant.nik || '-')}</div></div>
              <div class="autofill-item"><div class="autofill-k">Materi</div><div class="autofill-v">${esc(materi)}</div></div>
              <div class="autofill-item"><div class="autofill-k">Trainer Name</div><div class="autofill-v">${esc(trainerName)}</div></div>
              <div class="autofill-item"><div class="autofill-k">Remedial</div><div class="autofill-v">${esc(remedial)}</div></div>
              <div class="autofill-item"><div class="autofill-k">Waktu Tercatat</div><div class="autofill-v">${esc(formatTimeShort(record.submittedAt))} WIB</div></div>
            </div>
            <button type="button" class="btn btn-glass" id="abs-btn-another">Isi Absensi Staff Lain</button>
          </div>
        `;

        document.getElementById('abs-btn-another').addEventListener('click', () => {
          resultCard.classList.add('hidden');
          formEl.classList.remove('hidden');
          clearSelection();
        });
      } catch (err) {
        alert('Gagal mengirim absensi: ' + err.message);
      } finally {
        submitBtn.disabled = false;
        submitBtn.innerHTML = origHtml;
      }
    });
  }

  // =========================================================================
  // MODE 2: INTEGRASI PANEL TRAINER (Tombol Copy Link Absensi + Rekap 3 Status)
  // =========================================================================
  function injectTrainerCopyLinkButton() {
    const studentBtn = document.getElementById('btn-copy-student-link');
    if (!studentBtn || document.getElementById('btn-copy-absensi-link')) return;

    const btn = document.createElement('button');
    btn.id = 'btn-copy-absensi-link';
    btn.type = 'button';
    btn.className = studentBtn.className;
    btn.title = 'Salin link khusus form absensi staff';
    btn.textContent = 'Salin Link Absensi';

    btn.addEventListener('click', async () => {
      const baseUrl = window.location.origin + window.location.pathname;
      const absUrl = `${baseUrl}?mode=absensi`;
      try {
        await navigator.clipboard.writeText(absUrl);
        const orig = btn.textContent;
        btn.textContent = 'Link Absensi Tersalin!';
        setTimeout(() => { btn.textContent = orig; }, 2000);
      } catch (_) {
        window.prompt('Salin link absensi staff berikut:', absUrl);
      }
    });

    studentBtn.insertAdjacentElement('afterend', btn);
  }

  async function renderTrainerAttendanceMatchCard() {
    const resultsSearch = document.getElementById('results-filter-q');
    const resultsContainer = resultsSearch
      ? (resultsSearch.closest('section, .tab-panel, [role="tabpanel"]') || document.getElementById('tab-results'))
      : document.getElementById('tab-results');

    if (!resultsContainer) return;

    let panel = document.getElementById('absensi-recap-match-panel');
    if (!panel) {
      panel = document.createElement('div');
      panel.id = 'absensi-recap-match-panel';
      panel.className = 'panel-card';
      panel.style.marginTop = '18px';
      resultsContainer.appendChild(panel);
    }

    panel.innerHTML = `
      <div class="field-header" style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;">
        <div>
          <h3 class="form-title" style="font-size:1.1rem;margin:0;">Monitoring Absensi &amp; Kelengkapan Pre / Post Test</h3>
          <p class="field-hint" style="margin:4px 0 0;">Pencocokan otomatis data Absensi, Pre-Test, dan Post-Test berdasarkan Staff &amp; Store</p>
        </div>
        <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
          <span class="abs-pill" id="abs-match-sync-pill">Memuat...</span>
          <button type="button" class="btn btn-glass btn-xs" id="abs-refresh-match-btn">Refresh Data</button>
          <button type="button" class="btn btn-glass btn-xs" id="abs-export-csv-btn">Export CSV</button>
        </div>
      </div>

      <div class="abs-match-toolbar">
        <input type="text" id="abs-match-search" class="search-box" style="max-width:250px;" placeholder="Cari nama, NIK, store, materi..." />
        <select id="abs-match-materi" class="std-input" style="max-width:220px;">
          <option value="">Semua Materi / Sesi</option>
        </select>
        <select id="abs-match-status" class="std-input" style="max-width:220px;">
          <option value="all">Semua Status</option>
          <option value="attended">Sudah Absen</option>
          <option value="not_attended">Belum Absen (Tapi Sudah Tes)</option>
          <option value="incomplete_test">Sudah Absen • Tes Belum Lengkap</option>
          <option value="complete_all">Lengkap (Absen + Pre + Post)</option>
          <option value="remedial">Peserta Remedial</option>
        </select>
      </div>

      <div id="abs-summary-pills" class="abs-match-pills"></div>

      <div class="abs-table-wrap">
        <table class="abs-table">
          <thead>
            <tr>
              <th>Staff &amp; Store</th>
              <th>Materi &amp; Trainer</th>
              <th>Remedial</th>
              <th>Status Absensi</th>
              <th>Pre-Test</th>
              <th>Post-Test</th>
            </tr>
          </thead>
          <tbody id="abs-match-tbody">
            <tr><td colspan="6" style="text-align:center;opacity:0.7;">Memuat data pencocokan...</td></tr>
          </tbody>
        </table>
      </div>
    `;

    await loadAllServerData(false);

    const syncPill = document.getElementById('abs-match-sync-pill');
    const searchInp = document.getElementById('abs-match-search');
    const materiSel = document.getElementById('abs-match-materi');
    const statusSel = document.getElementById('abs-match-status');
    const summaryEl = document.getElementById('abs-summary-pills');
    const tbody = document.getElementById('abs-match-tbody');

    function buildMatchedRows() {
      const materiFilter = materiSel.value.trim().toLowerCase();
      const map = new Map();

      function ensureEntry(pObj, key) {
        if (!map.has(key)) {
          map.set(key, {
            key,
            nama: pObj.nama || '-',
            nik: pObj.nik || '',
            store: pObj.store || '-',
            trainerHo: pObj.trainerHo || '',
            attendance: null,
            preTest: null,
            postTest: null
          });
        }
        return map.get(key);
      }

      store.attendances.forEach((att) => {
        const mTitle = String(att.materi || '').trim();
        if (materiFilter && mTitle.toLowerCase() !== materiFilter) return;
        const p = att.participant || att;
        const key = makeParticipantKey(p);
        const row = ensureEntry(p, key);
        if (!row.attendance || String(att.submittedAt) > String(row.attendance.submittedAt)) {
          row.attendance = att;
        }
      });

      store.submissions.forEach((sub) => {
        const sTitle = String(sub.sessionTitle || '').trim();
        if (materiFilter && sTitle.toLowerCase() !== materiFilter) return;
        const p = sub.participant || sub;
        const key = makeParticipantKey(p);
        const row = ensureEntry(p, key);
        const qType = String(sub.quizType || '').toLowerCase();
        if (qType.includes('pre')) {
          if (!row.preTest || Number(sub.percentage || 0) >= Number(row.preTest.percentage || 0)) {
            row.preTest = sub;
          }
        } else if (qType.includes('post')) {
          if (!row.postTest || Number(sub.percentage || 0) >= Number(row.postTest.percentage || 0)) {
            row.postTest = sub;
          }
        }
      });

      return Array.from(map.values()).sort((a, b) => a.store.localeCompare(b.store) || a.nama.localeCompare(b.nama));
    }

    function populateMateriDropdown() {
      const current = materiSel.value;
      const titles = new Set();
      store.attendances.forEach((a) => { if (a.materi) titles.add(String(a.materi).trim()); });
      store.submissions.forEach((s) => { if (s.sessionTitle) titles.add(String(s.sessionTitle).trim()); });
      materiSel.innerHTML = '<option value="">Semua Materi / Sesi</option>';
      Array.from(titles).sort().forEach((t) => {
        const opt = document.createElement('option');
        opt.value = t;
        opt.textContent = t;
        materiSel.appendChild(opt);
      });
      if (current) materiSel.value = current;
    }

    let lastFilteredRows = [];

    function renderTable() {
      const rows = buildMatchedRows();
      const q = searchInp.value.trim().toLowerCase();
      const st = statusSel.value;

      const filtered = rows.filter((r) => {
        if (st === 'attended' && !r.attendance) return false;
        if (st === 'not_attended' && r.attendance) return false;
        if (st === 'incomplete_test' && (!r.attendance || (r.preTest && r.postTest))) return false;
        if (st === 'complete_all' && !(r.attendance && r.preTest && r.postTest)) return false;
        if (st === 'remedial' && (!r.attendance || String(r.attendance.remedial).toLowerCase() !== 'ya')) return false;

        if (!q) return true;
        const hay = [
          r.nama, r.nik, r.store,
          r.attendance && r.attendance.materi,
          r.attendance && r.attendance.trainerName,
          r.preTest && r.preTest.sessionTitle,
          r.postTest && r.postTest.sessionTitle
        ].filter(Boolean).join(' ').toLowerCase();
        return hay.includes(q);
      });

      lastFilteredRows = filtered;

      const totalAtt = rows.filter((r) => r.attendance).length;
      const totalPre = rows.filter((r) => r.preTest).length;
      const totalPost = rows.filter((r) => r.postTest).length;
      const totalComplete = rows.filter((r) => r.attendance && r.preTest && r.postTest).length;

      syncPill.textContent = `Synced • ${rows.length} Peserta`;
      syncPill.className = 'abs-pill abs-pill-ok';

      summaryEl.innerHTML = `
        <span class="abs-pill abs-pill-ok">Sudah Absen: ${totalAtt}</span>
        <span class="abs-pill">Pre-Test: ${totalPre}</span>
        <span class="abs-pill">Post-Test: ${totalPost}</span>
        <span class="abs-pill abs-pill-ok">Lengkap 3/3: ${totalComplete}</span>
      `;

      if (filtered.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6" style="text-align:center;opacity:0.7;padding:18px;">Belum ada data yang cocok dengan filter ini.</td></tr>`;
        return;
      }

      tbody.innerHTML = filtered.map((r) => {
        const materiText = (r.attendance && r.attendance.materi) || (r.postTest && r.postTest.sessionTitle) || (r.preTest && r.preTest.sessionTitle) || '-';
        const trainerText = (r.attendance && r.attendance.trainerName) || r.trainerHo || '-';
        const isRemedial = r.attendance && String(r.attendance.remedial).toLowerCase() === 'ya';

        const attBadge = r.attendance
          ? `<span class="abs-pill abs-pill-ok">Sudah Absen • ${esc(formatTimeShort(r.attendance.submittedAt))}</span>`
          : `<span class="abs-pill abs-pill-no">Belum Absen</span>`;

        const preBadge = r.preTest
          ? `<span class="abs-pill abs-pill-ok">Sudah (${esc(r.preTest.percentage)}%)</span>`
          : `<span class="abs-pill abs-pill-warn">Belum Pre-Test</span>`;

        const postBadge = r.postTest
          ? `<span class="abs-pill abs-pill-ok">Sudah (${esc(r.postTest.percentage)}%)</span>`
          : `<span class="abs-pill abs-pill-warn">Belum Post-Test</span>`;

        return `
          <tr>
            <td>
              <strong>${esc(r.nama)}</strong><br/>
              <span style="opacity:0.72;font-size:11.5px;">${esc(r.store)}${r.nik ? ' • ' + esc(r.nik) : ''}</span>
            </td>
            <td>
              <strong>${esc(materiText)}</strong><br/>
              <span style="opacity:0.72;font-size:11.5px;">Trainer: ${esc(trainerText)}</span>
            </td>
            <td>${isRemedial ? '<span class="abs-pill abs-pill-warn">Ya (Remedial)</span>' : '<span class="abs-pill">Tidak</span>'}</td>
            <td>${attBadge}</td>
            <td>${preBadge}</td>
            <td>${postBadge}</td>
          </tr>
        `;
      }).join('');
    }

    populateMateriDropdown();
    renderTable();

    searchInp.addEventListener('input', renderTable);
    materiSel.addEventListener('change', renderTable);
    statusSel.addEventListener('change', renderTable);

    document.getElementById('abs-refresh-match-btn').addEventListener('click', async () => {
      syncPill.textContent = 'Syncing...';
      syncPill.className = 'abs-pill';
      await loadAllServerData(true);
      populateMateriDropdown();
      renderTable();
    });

    document.getElementById('abs-export-csv-btn').addEventListener('click', () => {
      const header = ['Nama', 'NIK', 'Store', 'Materi', 'Trainer Name', 'Remedial', 'Status Absensi', 'Waktu Absen', 'Status Pre-Test', 'Nilai Pre-Test', 'Status Post-Test', 'Nilai Post-Test'];
      const lines = [header.join(',')];
      lastFilteredRows.forEach((r) => {
        const cols = [
          r.nama,
          r.nik,
          r.store,
          (r.attendance && r.attendance.materi) || (r.postTest && r.postTest.sessionTitle) || (r.preTest && r.preTest.sessionTitle) || '',
          (r.attendance && r.attendance.trainerName) || r.trainerHo || '',
          r.attendance ? (r.attendance.remedial || 'Tidak') : '-',
          r.attendance ? 'Sudah Absen' : 'Belum Absen',
          r.attendance ? (r.attendance.submittedAt || '') : '',
          r.preTest ? 'Sudah' : 'Belum',
          r.preTest ? `${r.preTest.percentage}%` : '',
          r.postTest ? 'Sudah' : 'Belum',
          r.postTest ? `${r.postTest.percentage}%` : ''
        ].map((v) => `"${String(v == null ? '' : v).replace(/"/g, '""')}"`);
        lines.push(cols.join(','));
      });
      const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `monitoring-absensi-test-${todayIso()}.csv`;
      a.click();
    });
  }

  function initAbsensiModule() {
    const params = new URLSearchParams(window.location.search);
    if (params.get('mode') === 'absensi') {
      renderStandaloneAbsensiMode();
      return;
    }

    injectTrainerCopyLinkButton();
    setTimeout(injectTrainerCopyLinkButton, 600);

    document.addEventListener('click', (e) => {
      if (!(e.target instanceof Element)) return;
      const tabBtn = e.target.closest('[data-tab="results"]');
      if (tabBtn) {
        setTimeout(() => renderTrainerAttendanceMatchCard(), 150);
      }
    });

    const activeResultsTab = document.querySelector('[data-tab="results"].active');
    if (activeResultsTab) {
      setTimeout(() => renderTrainerAttendanceMatchCard(), 250);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAbsensiModule);
  } else {
    initAbsensiModule();
  }
})();
