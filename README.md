# Form Kuis Pre-Test & Post-Test (Pemadanan static)

Aplikasi kuis bergaya Google Form dengan database peserta otomatis dari spreadsheet **Pemadanan static**.

## Fitur Utama
- **Auto-Suggest & Auto-Fill Nama Peserta**: Ketik nama lengkap (atau NIK/Store) di form pengisian, langsung muncul daftar saran. Saat dipilih/di-tap, seluruh detail (`Store`, `NIK`, `Work Experience`, `SEED Registered Email`, `Positions`, `RH`, `AM`, `Type Store`, `Trainer HO`, `Sub Region`, `Region`) terisi otomatis.
- **Aturan Pre-Test Sebelum Post-Test**: Siswa tidak dapat membuka/mengerjakan **Post-Test** sebelum menyelesaikan **Pre-Test**.
- **Menu Set & Timer (Time)**: Atur timer hitung mundur (menit) terpisah untuk Pre-Test & Post-Test, auto-submit saat waktu habis, jadwal buka/tutup, KKM, acak soal/opsi, serta tema warna Google Form.
- **Customisasi Pilihan Question**: Tambah, edit, duplikat, atur urutan, dan hapus soal dengan tipe **Pilihan Ganda**, **Kotak Centang**, **Benar/Salah**, dan **Jawaban Singkat**, serta target soal (`Pre & Post`, `Khusus Pre-Test`, atau `Khusus Post-Test`).
- **Rekap & Export CSV**: Pantau nilai Pre-Test, Post-Test, peningkatan nilai (Gain), dan ekspor ke CSV/Excel.

## Menjalankan Aplikasi
```bash
/opt/homebrew/bin/node server.js
```
Lalu buka:
- **Trainer / Admin + Form**: `http://localhost:3456` (PIN default Trainer: `1234`)
- **Link Khusus Siswa** (tanpa menu Admin): `http://localhost:3456/?mode=student`

## Sinkronisasi Data Pemadanan static
Di menu **Menu Set & Time**, klik **Sinkronisasi Sekarang**, atau jalankan:
```bash
python3 scripts/sync_participants.py
```
