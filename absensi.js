(() => {
  'use strict';

  const DEFAULT_GAS_URL = 'https://script.google.com/macros/s/AKfycbwZkme6u-vbdD_W6I3uR9AUHbx3peKIuu3yDG_59noP281AEOCQ7_J761S_keCEAj4fqA/exec';

  function getGasUrl() {
    try {
      const rawCfg = localStorage.getItem('digimap_quiz_config') || localStorage.getItem('kuis_config');
      if (rawCfg) {
        const parsed = JSON.parse(rawCfg);
        if (parsed && parsed.gasUrl) return parsed.gasUrl;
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
  // MODE 1: LINK KHUSUS STAFF (?mode=absensi)
  // =========================================================================
  async function renderStandaloneAbsensiMode() {
    document.title = 'Absensi Training Digimap';
    // Sembunyikan container kuis lama tanpa menghapus elemennya
    Array.from(document.body.children).forEach((el) => {
      if (el.id !== 'absensi-standalone-root') {
        el.style.display = 'none';
      }
    });

    let root = document.getElementById('absensi-standalone-root');
    if (!root) {
      root = document.createElement('div');
      root.id = 'absensi-standalone-root';
      root.className = 'abs-standalone-wrap';
      document.body.appendChild(root);
    }

    root.innerHTML = `
      <div class="abs-card">
        <div class="abs-header">
          <div>
            <h1 class="abs-title">Form Absensi Training Staff</h1>
            <p class="abs-subtitle">Data staff terhubung otomatis dengan Pemadanan Server (Recap)</p>
          </div>
          <span class="abs-pill" id="abs-conn-badge">Memuat data Recap...</span>
        </div>

        <form id="abs-staff-form" autocomplete="off">
          <div class="abs-grid">
            <div class="abs-field">
              <label class="abs-label" for="abs-filter-store">Filter Store (Opsional)</label>
              <select id="abs-filter-store" class="abs-select">
                <option value="">Semua Store</option>
              </select>
            </div>

            <div class="abs-field">
              <label class="abs-label" for="abs-staff-search">Cari Nama / NIK Staff *</label>
              <input id="abs-staff-search" class="abs-input" list="abs-staff-datalist" placeholder="Ketik nama atau NIK staff..." required />
              <datalist id="abs-staff-datalist"></datalist>
            </div>

            <div class="abs-field abs-field-full">
              <div class="abs-autofill-box" id="abs-autofill-preview">
                <div class="abs-meta-item"><span>Nama Staff</span><strong id="af-nama">-</strong></div>
                <div class="abs-meta-item"><span>NIK</span><strong id="af-nik">-</strong></div>
                <div class="abs-meta-item"><span>Store</span><strong id="af-store">-</strong></div>
                <div class="abs-meta-item"><span>Type Store</span><strong id="af-type">-</strong></div>
                <div class="abs-meta-item"><span>Posisi</span><strong id="af-pos">-</strong></div>
                <div class="abs-meta-item"><span>SEED Email</span><strong id="af-email">-</strong></div>
                <div class="abs-meta-item"><span>Trainer HO</span><strong id="af-trainer-ho">-</strong></div>
                <div class="abs-meta-item"><span>AM / RH</span><strong id="af-am-rh">-</strong></div>
                <div class="abs-meta-item"><span>Region</span><strong id="af-region">-</strong></div>
              </div>
            </div>

            <div class="abs-field">
              <label class="abs-label" for="abs-materi">Materi Training *</label>
              <input id="abs-materi" class="abs-input" list="abs-materi-list" placeholder="Pilih atau ketik judul materi..." required />
              <datalist id="abs-materi-list"></datalist>
            </div>

            <div class="abs-field">
              <label class="abs-label" for="abs-trainer-name">Trainer Name *</label>
              <input id="abs-trainer-name" class="abs-input" placeholder="Nama trainer pemateri..." required />
            </div>

            <div class="abs-field">
              <label class="abs-label" for="abs-remedial">Status Remedial *</label>
              <select id="abs-remedial" class="abs-select" required>
                <option value="Tidak">Tidak (Regular)</option>
                <option value="Ya">Ya (Remedial)</option>
              </select>
            </div>

            <div class="abs-field">
              <label class="abs-label" for="abs-date">Tanggal Absensi</label>
              <input id="abs-date" type="date" class="abs-input" value="${todayIso()}" required />
            </div>
          </div>

          <button type="submit" id="abs-submit-btn" class="abs-btn-submit" disabled>Kirim Absensi</button>
        </form>

        <div id="abs-feedback" style="margin-top:14px;"></div>
      </div>
      <div class="abs-footer-mark">Crafted with love by Frans</div>
    `;

    await loadAllServerData(true);

    const badge = document.getElementById('abs-conn-badge');
    const storeSel = document.getElementById('abs-filter-store');
    const searchInp = document.getElementById('abs-staff-search');
    const dataList = document.getElementById('abs-staff-datalist');
    const materiList = document.getElementById('abs-materi-list');
    const trainerInp = document.getElementById('abs-trainer-name');
    const submitBtn = document.getElementById('abs-submit-btn');
    const feedbackEl = document.getElementById('abs-feedback');

    if (store.participants.length > 0) {
      badge.textContent = `Recap Ready • ${store.participants.length} Staff`;
      badge.classList.add('abs-pill-ok');
    } else {
      badge.textContent = 'Gagal memuat Recap';
      badge.classList.add('abs-pill-no');
    }

    // Isi opsi filter store unik
    const stores = Array.from(new Set(store.participants.map((p) => p.store).filter(Boolean))).sort();
    stores.forEach((st) => {
      const opt = document.createElement('option');
      opt.value = st;
      opt.textContent = st;
      storeSel.appendChild(opt);
    });

    // Isi daftar saran materi dari Quiz_Sessions yang aktif
    const sessionTitles = Array.from(new Set(store.sessions.map((s) => (s.config && s.config.title) || s.title).filter(Boolean)));
    sessionTitles.forEach((title) => {
      const opt = document.createElement('option');
      opt.value = title;
      materiList.appendChild(opt);
    });
    if (sessionTitles.length === 1) {
      document.getElementById('abs-materi').value = sessionTitles[0];
    }

    let selectedParticipant = null;

    function refreshDatalist() {
      const stFilter = storeSel.value;
      dataList.innerHTML = '';
      const filtered = stFilter
        ? store.participants.filter((p) => p.store === stFilter)
        : store.participants;

      filtered.forEach((p) => {
        const opt = document.createElement('option');
        opt.value = `${p.nama} — ${p.store}${p.nik ? ' (' + p.nik + ')' : ''}`;
        dataList.appendChild(opt);
      });
    }

    function updateAutofillPreview(p) {
      selectedParticipant = p || null;
      document.getElementById('af-nama').textContent = p ? p.nama : '-';
      document.getElementById('af-nik').textContent = p ? (p.nik || '-') : '-';
      document.getElementById('af-store').textContent = p ? (p.store || '-') : '-';
      document.getElementById('af-type').textContent = p ? (p.typeStore || '-') : '-';
      document.getElementById('af-pos').textContent = p ? (p.positions || '-') : '-';
      document.getElementById('af-email').textContent = p ? (p.seedEmail || '-') : '-';
      document.getElementById('af-trainer-ho').textContent = p ? (p.trainerHo || '-') : '-';
      document.getElementById('af-am-rh').textContent = p ? [p.am, p.rh].filter(Boolean).join(' / ') || '-' : '-';
      document.getElementById('af-region').textContent = p ? [p.subRegion, p.region].filter(Boolean).join(' • ') || '-' : '-';

      if (p && p.trainerHo && !trainerInp.value.trim()) {
        trainerInp.value = p.trainerHo;
      }
      submitBtn.disabled = !selectedParticipant;
    }

    function matchParticipantFromInput() {
      const raw = searchInp.value.trim();
      if (!raw) {
        updateAutofillPreview(null);
        return;
      }
      const stFilter = storeSel.value;
      const pool = stFilter
        ? store.participants.filter((p) => p.store === stFilter)
        : store.participants;

      const exactFormatted = pool.find((p) => {
        const label = `${p.nama} — ${p.store}${p.nik ? ' (' + p.nik + ')' : ''}`;
        return label.toLowerCase() === raw.toLowerCase();
      });
      if (exactFormatted) {
        updateAutofillPreview(exactFormatted);
        return;
      }

      const byNikOrName = pool.find((p) =>
        (p.nik && p.nik.toLowerCase() === raw.toLowerCase()) ||
        p.nama.toLowerCase() === raw.toLowerCase()
      );
      updateAutofillPreview(byNikOrName || null);
    }

    refreshDatalist();
    storeSel.addEventListener('change', () => {
      refreshDatalist();
      matchParticipantFromInput();
    });
    searchInp.addEventListener('input', matchParticipantFromInput);
    searchInp.addEventListener('change', matchParticipantFromInput);

    document.getElementById('abs-staff-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!selectedParticipant) {
        feedbackEl.innerHTML = `<span class="abs-pill abs-pill-no">Pilih nama staff yang terdaftar di daftar Recap terlebih dahulu.</span>`;
        return;
      }

      const materi = document.getElementById('abs-materi').value.trim();
      const trainerName = trainerInp.value.trim();
      const remedial = document.getElementById('abs-remedial').value;
      const attendanceDate = document.getElementById('abs-date').value;
      const pKey = makeParticipantKey(selectedParticipant);

      // Cek apakah sudah absen di tanggal & materi yang sama
      const duplicate = store.attendances.find((a) =>
        makeParticipantKey(a.participant || a) === pKey &&
        String(a.attendanceDate || '') === attendanceDate &&
        String(a.materi || '').trim().toLowerCase() === materi.toLowerCase()
      );
      if (duplicate) {
        feedbackEl.innerHTML = `<span class="abs-pill abs-pill-warn">Staff ini sudah tercatat absen untuk materi "${esc(materi)}" pada ${esc(attendanceDate)}.</span>`;
        return;
      }

      submitBtn.disabled = true;
      submitBtn.textContent = 'Menyimpan Absensi...';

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

        if (res && res.ok) {
          store.attendances.push(record);
          feedbackEl.innerHTML = `
            <div class="abs-card" style="margin-top:12px;margin-bottom:0;border-color:rgba(16,185,129,0.4);">
              <span class="abs-pill abs-pill-ok">Absensi Berhasil Tercatat</span>
              <p style="margin:10px 0 0;font-size:13.5px;">
                <strong>${esc(selectedParticipant.nama)}</strong> (${esc(selectedParticipant.store)})<br/>
                Materi: <strong>${esc(materi)}</strong> • Trainer: <strong>${esc(trainerName)}</strong> • Remedial: <strong>${esc(remedial)}</strong>
              </p>
            </div>
          `;
          searchInp.value = '';
          updateAutofillPreview(null);
        } else {
          throw new Error((res && res.error) || 'Gagal menyimpan');
        }
      } catch (err) {
        feedbackEl.innerHTML = `<span class="abs-pill abs-pill-no">Gagal mengirim absensi: ${esc(err.message)}</span>`;
      } finally {
        submitBtn.textContent = 'Kirim Absensi';
        submitBtn.disabled = !selectedParticipant;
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
    btn.className = studentBtn.className || 'abs-btn-secondary';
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
      ? (resultsSearch.closest('section, .tab-panel, [role="tabpanel"], .card, div[id*="result" i]') || resultsSearch.parentElement?.parentElement)
      : null;

    if (!resultsContainer) return;

    let panel = document.getElementById('absensi-recap-match-panel');
    if (!panel) {
      panel = document.createElement('div');
      panel.id = 'absensi-recap-match-panel';
      panel.className = 'abs-card';
      panel.style.marginTop = '18px';
      resultsContainer.appendChild(panel);
    }

    panel.innerHTML = `
      <div class="abs-header">
        <div>
          <h3 class="abs-title" style="font-size:1.08rem;">Monitoring Absensi & Kelengkapan Pre / Post Test</h3>
          <p class="abs-subtitle">Pencocokan otomatis data Absensi, Pre-Test, dan Post-Test berdasarkan Staff & Store</p>
        </div>
        <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
          <span class="abs-pill" id="abs-match-sync-pill">Memuat...</span>
          <button type="button" class="abs-btn-secondary" id="abs-refresh-match-btn">Refresh Data</button>
          <button type="button" class="abs-btn-secondary" id="abs-export-csv-btn">Export CSV</button>
        </div>
      </div>

      <div class="abs-toolbar">
        <input type="text" id="abs-match-search" class="abs-input" style="max-width:250px;font-size:13.5px;padding:8px 12px;" placeholder="Cari nama, NIK, store, materi..." />
        <select id="abs-match-materi" class="abs-select" style="max-width:220px;font-size:13.5px;padding:8px 12px;">
          <option value="">Semua Materi / Sesi</option>
        </select>
        <select id="abs-match-status" class="abs-select" style="max-width:210px;font-size:13.5px;padding:8px 12px;">
          <option value="all">Semua Status</option>
          <option value="attended">Sudah Absen</option>
          <option value="not_attended">Belum Absen (Tapi Sudah Tes)</option>
          <option value="incomplete_test">Sudah Absen • Tes Belum Lengkap</option>
          <option value="complete_all">Lengkap (Absen + Pre + Post)</option>
          <option value="remedial">Peserta Remedial</option>
        </select>
      </div>

      <div id="abs-summary-pills" class="abs-toolbar" style="margin-bottom:12px;"></div>

      <div class="abs-table-wrap">
        <table class="abs-table">
          <thead>
            <tr>
              <th>Staff & Store</th>
              <th>Materi & Trainer</th>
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

      // 1. Masukkan data dari Absensi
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

      // 2. Cocokkan dengan data Pre-Test dan Post-Test dari Quiz_Results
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

  // =========================================================================
  // INISIALISASI TANPA MENGUBAH APP.JS LAMA
  // =========================================================================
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

    // Jika tab results sudah aktif saat dibuka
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
