(() => {
  'use strict';

  const GAS_URL = 'https://script.google.com/macros/s/AKfycbwZkne6u-vbdD_w5I3uR9AUHbx3peKIuu3yDG_59noP28lAEOCQ7_J761S_keCEAj4fqA/exec';

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function highlightMatch(text, query) {
    const raw = String(text || '');
    const q = String(query || '').trim();
    if (!q) return esc(raw);
    const escapedQ = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const re = new RegExp(`(${escapedQ})`, 'ig');
    return raw.split(re).map((part, idx) =>
      idx % 2 === 1 ? `<mark>${esc(part)}</mark>` : esc(part)
    ).join('');
  }

  function lockAbsensiHeaderTitle() {
    const targetTitle = 'Absensi Training Digimap Staff';
    const targetSub = 'Portal Kehadiran & Pemadanan Data Training Staff';

    const enforce = () => {
      if (document.title !== targetTitle) document.title = targetTitle;
      const tEl = document.getElementById('topbar-title');
      if (tEl && tEl.textContent !== targetTitle) tEl.textContent = targetTitle;
      const sEl = document.querySelector('#topbar .brand p');
      if (sEl && sEl.textContent !== targetSub) sEl.textContent = targetSub;
    };

    enforce();
    const tEl = document.getElementById('topbar-title');
    if (tEl && !tEl.dataset.absLocked) {
      tEl.dataset.absLocked = '1';
      new MutationObserver(enforce).observe(tEl, { childList: true, characterData: true, subtree: true });
    }
    const titleTag = document.querySelector('title');
    if (titleTag && !titleTag.dataset.absLocked) {
      titleTag.dataset.absLocked = '1';
      new MutationObserver(enforce).observe(titleTag, { childList: true, characterData: true, subtree: true });
    }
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
      return dt.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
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
    loading: false,
    lastError: ''
  };

  async function safeFetchJson(endpoint) {
    const res = await fetch(endpoint, { method: 'GET', redirect: 'follow' });
    const text = await res.text();
    return JSON.parse(text);
  }

  async function loadAllServerData(force = false) {
    if (store.loading) return;
    if (store.loaded && !force) return;
    store.loading = true;
    try {
      const [recapRes, initRes, attRes] = await Promise.all([
        safeFetchJson(`${GAS_URL}?action=recap`).catch((e) => ({ ok: false, error: e.message })),
        safeFetchJson(`${GAS_URL}?action=init`).catch((e) => ({ ok: false, error: e.message })),
        safeFetchJson(`${GAS_URL}?action=attendance`).catch((e) => ({ ok: false, error: e.message }))
      ]);

      store.lastError = (recapRes && recapRes.error) || '';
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
  // MODE 1: LINK KHUSUS STAFF (?mode=absensi) - MEMAKAI SHELL & BENTO ASLI QUIZ
  // =========================================================================
  async function renderStandaloneAbsensiMode() {
    document.title = 'Absensi Training Digimap Staff';
    document.body.classList.add('student-only');

    // Kunci judul header agar tidak tertimpa saat app.js selesai fetch sesi server
    lockAbsensiHeaderTitle();

    // Sembunyikan nav tabs, timer bar, dan section quiz asli tanpa menghapus elemennya
    ['nav-tabs', 'timer-bar', 'session-manager-bar', 'tab-form', 'tab-builder', 'tab-settings', 'tab-results'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.style.display = 'none';
    });

    const mainWrap = document.querySelector('main.main-wrap') || document.getElementById('app') || document.body;
    const sessionParam = new URLSearchParams(window.location.search).get('session') || '';

    let absSection = document.getElementById('tab-absensi');
    if (!absSection) {
      absSection = document.createElement('section');
      absSection.id = 'tab-absensi';
      absSection.className = 'tab-panel active';
      mainWrap.appendChild(absSection);
    }

    absSection.innerHTML = `
      <div class="form-column">

        <!-- Hero Attendance Header Card (Persis seperti Form Quiz) -->
        <div class="panel-card header-card">
          <div class="quiz-mode-row">
            <div class="mode-pills" role="tablist" aria-label="Jenis Kehadiran">
              <button type="button" class="mode-pill active" id="abs-pill-reg" data-remedial="Tidak">
                <svg class="ui-icon" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><polyline points="16 11 18 13 22 9"/></svg>
                <span>Regular Class</span>
              </button>
              <button type="button" class="mode-pill" id="abs-pill-rem" data-remedial="Ya">
                <svg class="ui-icon" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16"/><path d="M16 16h5v5"/></svg>
                <span>Remedial</span>
              </button>
            </div>

            <span class="question-count-pill" id="abs-recap-count-pill">Memuat Recap...</span>
          </div>

          <h2 class="form-title">Form Absensi Training Staff</h2>
          <p class="form-desc">Lengkapi identitas Anda dengan mengetik nama lengkap pada kolom pencarian di bawah. Data store, NIK, dan atasan akan terisi otomatis. Setelah absen, lanjutkan pengerjaan Pre-Test &amp; Post-Test sesuai arahan trainer.</p>
          <div class="form-info-chips">
            <span class="info-chip">Tanggal: ${esc(formatDateIndo(todayIso()))}</span>
            <span class="info-chip" id="abs-chip-remedial">Status: Regular (Tidak Remedial)</span>
            <span class="info-chip">Auto-Sync Pemadanan Server</span>
          </div>
        </div>

        <!-- Staff Lookup & Auto-Fill Bento Card (Persis 100% dengan Form Quiz) -->
        <div class="panel-card" id="abs-participant-card">
          <div class="field-header">
            <label for="abs-name-search-input" class="field-label">
              Identitas Staff <span class="req">*</span>
            </label>
            <span class="field-hint">Ketik nama lengkap Anda, lalu pilih nama yang muncul untuk mengisi detail secara otomatis.</span>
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

          <!-- Auto-Filled Details Bento Grid (Memakai detail-field & span-2 asli app.js) -->
          <div class="autofill-panel hidden" id="abs-autofill-panel">
            <div class="autofill-header">
              <div class="autofill-title-group">
                <span class="autofill-avatar" id="abs-autofill-avatar">ST</span>
                <div>
                  <div class="autofill-title" id="abs-autofill-hero-name">Nama Staff</div>
                  <div class="autofill-sub">Detail Staff</div>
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
            <label class="field-label">Detail Materi &amp; Kehadiran <span class="req">*</span></label>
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

        <!-- Submission Result Card -->
        <div id="abs-result-card" class="panel-card hidden">
          <div id="abs-result-card-body"></div>
        </div>

      </div>
    `;

    await loadAllServerData(true);

    const statusPill = document.getElementById('hub-status-pill');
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
      if (statusPill) statusPill.innerHTML = '<span>Online</span>';
      countPill.textContent = `${store.participants.length} Staff Recap`;
    } else {
      if (statusPill) statusPill.innerHTML = `<span>Offline${store.lastError ? ': ' + esc(store.lastError) : ''}</span>`;
      countPill.textContent = '0 Staff Recap';
    }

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

      // Susunan fields & bento card persis 100% seperti Form Quiz (app.js)
      const fields = [
        { label: 'Nama Lengkap', val: p.nama || '-', span2: false },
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
        { label: 'Region', val: p.region || '-', span2: true }
      ];

      autofillGrid.innerHTML = fields.map((f) => `
        <div class="detail-field ${f.span2 ? 'span-2' : ''}">
          <div class="detail-field-label">${esc(f.label)}</div>
          <div class="detail-field-val">${esc(f.val)}</div>
        </div>
      `).join('');

      if (p.trainerHo && !trainerInput.value.trim()) {
        trainerInput.value = p.trainerHo;
      }
    }

    const participantCard = document.getElementById('abs-participant-card');

    function closeDropdown() {
      dropdown.classList.add('hidden');
      searchInput.setAttribute('aria-expanded', 'false');
      if (participantCard) participantCard.classList.remove('dropdown-active');
    }

    function openSuggestions(queryText) {
      const q = String(queryText || '').trim().toLowerCase();
      if (!q) {
        closeDropdown();
        return;
      }

      const scored = [];
      for (let i = 0; i < store.participants.length; i++) {
        const p = store.participants[i];
        const namaLower = String(p.nama || '').trim().toLowerCase();
        const nikLower = String(p.nik || '').trim().toLowerCase();
        const storeLower = String(p.store || '').trim().toLowerCase();
        const words = namaLower.split(/\s+/);

        let rank = 99;
        if (namaLower.startsWith(q)) {
          rank = 1; // Prioritas 1: Nama depan diawali huruf/kata yang diketik
        } else if (words.some((w, idx) => idx > 0 && w.startsWith(q))) {
          rank = 2; // Prioritas 2: Nama tengah/belakang diawali kata yang diketik
        } else if (namaLower.includes(q)) {
          rank = 3; // Prioritas 3: Nama mengandung kata yang diketik
        } else if (nikLower.startsWith(q) || (q.length >= 2 && (nikLower.includes(q) || storeLower.includes(q)))) {
          rank = 4; // Prioritas 4: NIK atau Store cocok
        }

        if (rank < 99) {
          scored.push({ p, rank, namaLower });
        }
      }

      scored.sort((a, b) => (a.rank - b.rank) || a.namaLower.localeCompare(b.namaLower));
      const matches = scored.slice(0, 30).map((item) => item.p);

      if (participantCard) participantCard.classList.add('dropdown-active');

      if (matches.length === 0) {
        dropdown.innerHTML = `<div class="suggest-empty" style="padding:12px 14px;opacity:0.75;font-size:13px;">Nama tidak ditemukan di data Recap.</div>`;
        dropdown.classList.remove('hidden');
        searchInput.setAttribute('aria-expanded', 'true');
        return;
      }

      dropdown.innerHTML = matches.map((p, idx) => `
        <div class="suggest-item" role="option" data-idx="${idx}" tabindex="0">
          <div class="suggest-top">
            <span class="suggest-name">${highlightMatch(p.nama, queryText)}</span>
            <span class="suggest-pos">${esc(p.positions || 'Staff')}</span>
          </div>
          <div class="suggest-meta">
            NIK: <strong>${highlightMatch(p.nik || '-', queryText)}</strong> • ${esc(p.store || '-')} • ${esc(p.trainerHo || '-')}
          </div>
        </div>
      `).join('');

      dropdown.querySelectorAll('.suggest-item').forEach((itemEl) => {
        const pick = () => {
          const picked = matches[Number(itemEl.dataset.idx)];
          if (!picked) return;
          searchInput.value = picked.nama;
          closeDropdown();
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
        closeDropdown();
      }
    });

    const clearSelection = () => {
      searchInput.value = '';
      renderAutofillCard(null);
      closeDropdown();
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
        const res = await fetch(GAS_URL, {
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
              <div class="detail-field span-2"><div class="detail-field-label">Store</div><div class="detail-field-val">${esc(selectedParticipant.store || '-')}</div></div>
              <div class="detail-field"><div class="detail-field-label">NIK</div><div class="detail-field-val">${esc(selectedParticipant.nik || '-')}</div></div>
              <div class="detail-field span-2"><div class="detail-field-label">Materi</div><div class="detail-field-val">${esc(materi)}</div></div>
              <div class="detail-field"><div class="detail-field-label">Trainer Name</div><div class="detail-field-val">${esc(trainerName)}</div></div>
              <div class="detail-field"><div class="detail-field-label">Remedial</div><div class="detail-field-val">${esc(remedial)}</div></div>
              <div class="detail-field"><div class="detail-field-label">Waktu Tercatat</div><div class="detail-field-val">${esc(formatTimeShort(record.submittedAt))} WIB</div></div>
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
