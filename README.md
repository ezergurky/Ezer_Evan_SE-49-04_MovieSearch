# CineFind — UI Prototype

Prototype antarmuka web sederhana untuk tugas besar Analisis Kompleksitas Algoritma. Project ini menggunakan Flask sebagai server lokal dan HTML, CSS, serta JavaScript untuk antarmuka.

## Fitur UI saat ini

- Form pencarian judul film.
- Pilihan Linear Search dan Binary Search.
- Area hasil pencarian dan ringkasan metrik.
- Panel konfigurasi benchmark (best, average, worst case dan enam ukuran input).
- Area placeholder grafik dan tabel benchmark.
- Ringkasan kompleksitas teoritis.
- Layout responsif untuk desktop dan layar kecil.

**Catatan:** Ini masih UI prototype. Belum ada dataset, implementasi algoritma, Strategy Pattern, sorting, pengukuran waktu, atau hasil benchmark. Nilai metrik sengaja dibiarkan kosong agar tidak menampilkan hasil yang dibuat-buat.

## Menjalankan project

Pastikan Python sudah terpasang. Dari folder project, jalankan:

### Windows PowerShell

```powershell
py -m venv .venv
.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
pip install -r requirements.txt
python app.py
```

Buka browser di `http://127.0.0.1:5000`.

### Menghentikan server

Tekan `Ctrl + C` pada terminal.
