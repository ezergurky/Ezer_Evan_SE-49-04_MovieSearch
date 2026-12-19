# Movie Finder: Analisis Kompleksitas Linear Search Iteratif vs Binary Search Rekursif pada Pencarian Film (The Movies Dataset)

## Anggota Kelompok

| No | NIM          | Nama Lengkap                   |
|----|--------------|--------------------------------|
| 1  | 103022530022 | Ezer Raditia Nayanta Sembiring |
| 2  | 103022530018 | Evan Oktavianus                |

## Deskripsi Studi Kasus

### Latar Belakang
Pada aplikasi streaming film, pengguna perlu memastikan apakah sebuah film
tersedia di katalog. Dengan jumlah film yang mencapai puluhan ribu, metode
pencarian yang dipilih sangat memengaruhi waktu respons aplikasi.

### User Story
> "Sebagai pengguna aplikasi streaming, saya ingin mencari film berdasarkan
> title dari 45.000 film, sehingga saya bisa memastikan film yang dicari
> tersedia di katalog."

### Dataset
Aplikasi memakai **The Movies Dataset** dari Kaggle
(https://www.kaggle.com/datasets/rounakbanik/the-movies-dataset),
yaitu kumpulan metadata sekitar 45.000 film. Kolom utama yang dipakai:
`title` sebagai kunci pencarian, ditambah kolom pendukung (genres, popularity).

### Fitur Aplikasi
- Pencarian film berdasarkan `title`.
- Pengguna dapat memilih algoritma lewat dropdown/toggle: Linear Search atau Binary Search.
- Menampilkan jumlah langkah/perbandingan (`comparisons`) dan waktu eksekusi setiap pencarian.
- Data diurutkan berdasarkan `title` dengan Merge Sort manual sebelum Binary Search dijalankan.
- Kedua algoritma diakses lewat satu interface yang sama (Strategy Pattern),
  sehingga bisa dipertukarkan tanpa mengubah kode pemanggil.

### Teknologi
| Komponen | Teknologi |
|----------|-----------|
| Frontend | HTML, CSS, JavaScript |
| Server / penghubung API | Node.js |
| Backend algoritma | C++ |
| Pengukuran waktu | `chrono::high_resolution_clock` |

## Deskripsi Algoritma

### 1. Linear Search (Iteratif)

Linear Search mencari data dengan memeriksa elemen satu per satu dari indeks
pertama sampai `title` yang dicari ditemukan atau seluruh data habis.
Algoritma ini **tidak mensyaratkan data terurut**, sehingga bisa langsung
dijalankan pada data apa adanya.

#### Detail Implementasi (`LinearSearch::search`)

- Jika kata kunci kosong, fungsi langsung mengembalikan hasil "tidak
  ditemukan" tanpa perbandingan.
- Pencarian bersifat **case-insensitive**: kata kunci dan setiap `title`
  dinormalisasi ke huruf kecil lewat `normalizeLinearTitle` sebelum
  dibandingkan.
- Algoritma diimplementasikan secara **iteratif** dengan satu loop `for`
  dari indeks 0 sampai `movies.size() - 1`.
- Setiap iterasi menambah counter `comparisons` sebanyak 1, sehingga
  `comparisons` sama dengan jumlah film yang diperiksa.
- Linear Search **tidak mengubah urutan data**. Pencarian berjalan pada
  urutan data yang berlaku saat itu.
- Jika terdapat beberapa film dengan title yang sama, film yang dikembalikan
  adalah **kemunculan pertama** pada urutan data tersebut.
- Hasil dikembalikan dalam struct `SearchResult` berisi pointer `movie`
  (`nullptr` jika tidak ditemukan) dan jumlah `comparisons`.

#### Langkah Kerja

1. Cek kata kunci. Jika kosong, kembalikan "tidak ditemukan".
2. Normalisasi kata kunci menjadi huruf kecil.
3. Mulai dari indeks `i = 0`.
4. Tambah `comparisons`, lalu normalisasi `title` pada indeks `i`.
5. Jika sama dengan kata kunci, kembalikan film tersebut.
6. Jika tidak, naikkan `i` dan ulangi langkah 4.
7. Jika `i` sudah melewati data terakhir, kembalikan "tidak ditemukan".

#### Pseudocode

```text
function linearSearch(movies, target):
    if target kosong: return tidak ditemukan
    target = lowercase(target)
    for i = 0 to n - 1:
        comparisons++
        if lowercase(movies[i].title) == target:
            return movies[i]
    return tidak ditemukan
```

#### Alasan Relevansi

- Menjadi **baseline** pembanding karena paling sederhana dan tidak butuh
  preprocessing apa pun.
- Cocok untuk katalog film yang sering berubah (tambah/hapus film), karena
  tidak perlu mengurutkan ulang data.
- Pada 45.000 film, worst case mencapai 45.000 perbandingan, sehingga
  pertumbuhan waktu O(n) terlihat jelas saat ukuran data dinaikkan di
  benchmark.
- Mewakili kebutuhan user story: memastikan film ada atau tidak di katalog,
  termasuk kasus film yang tidak ada (worst case).

#### Kompleksitas Linear Search

| Aspek | Kompleksitas |
|-------|--------------|
| Best case | O(1), target di indeks pertama |
| Average case | O(n), sekitar n/2 perbandingan |
| Worst case | O(n), target di indeks terakhir atau tidak ada |
| Ruang | O(1) terhadap n |

> **Catatan:** setiap perbandingan membuat string baru lewat
> `normalizeLinearTitle`, sehingga ada faktor konstanta tambahan yang
> bergantung pada panjang title. Terhadap jumlah data n, kompleksitas tetap
> O(n).

### 2. Binary Search (Rekursif)

Binary Search mencari data dengan membagi ruang pencarian menjadi dua pada
setiap langkah. Algoritma ini **mensyaratkan data sudah terurut** berdasarkan
`title`, sehingga sebelum pencarian dijalankan, data diurutkan terlebih dahulu
menggunakan Merge Sort manual.

#### Detail Implementasi (`BinarySearch::search`)

- Jika kata kunci kosong atau dataset kosong, fungsi langsung mengembalikan
  hasil "tidak ditemukan" tanpa perbandingan.
- Setiap kali `search()` dipanggil, dataset diurutkan terlebih dahulu dengan
  `mergeSort(movies)` agar prasyarat data terurut selalu terpenuhi.
- Pencarian bersifat **case-insensitive**: kata kunci dan `title` dinormalisasi
  ke huruf kecil lewat `normalizeTitle`. Merge Sort memakai normalisasi yang
  sama sehingga urutan data konsisten dengan pembandingan saat pencarian.
- Rekursi diimplementasikan dengan lambda `searchRecursively(left, right)`
  (dibungkus `std::function`).
- Setiap pemanggilan rekursif yang memeriksa elemen tengah menambah counter
  `comparisons` sebanyak 1. Counter ini **hanya menghitung tahap pencarian**,
  tidak termasuk perbandingan di dalam Merge Sort.
- Jika terdapat beberapa film dengan title yang sama, film yang dikembalikan
  adalah salah satu yang kebetulan berada di titik tengah pencarian, bukan
  selalu yang pertama.
- Hasil dikembalikan dalam struct `SearchResult` berisi pointer `movie`
  (`nullptr` jika tidak ditemukan) dan jumlah `comparisons`.

#### Langkah Kerja

1. Cek kata kunci dan dataset. Jika kosong, kembalikan "tidak ditemukan".
2. Urutkan dataset berdasarkan `title` dengan Merge Sort.
3. Normalisasi kata kunci menjadi huruf kecil.
4. Tentukan `left = 0` dan `right = n - 1`.
5. Jika `left > right`, kembalikan "tidak ditemukan" (base case).
6. Hitung `middle = left + (right - left) / 2`.
7. Normalisasi `title[middle]`, lalu tambah `comparisons`.
8. Jika `title[middle]` sama dengan kata kunci, kembalikan film tersebut.
9. Jika `title[middle]` lebih kecil dari kata kunci, panggil rekursif pada
   bagian kanan (`middle + 1` sampai `right`).
10. Jika lebih besar, panggil rekursif pada bagian kiri (`left` sampai
    `middle - 1`).

#### Pseudocode

```text
function binarySearch(movies, target):
    if target kosong atau movies kosong: return tidak ditemukan
    mergeSort(movies)
    target = lowercase(target)
    return cari(0, n - 1)

function cari(left, right):
    if left > right: return tidak ditemukan
    middle = left + (right - left) / 2
    comparisons++
    if lowercase(movies[middle].title) == target: return movies[middle]
    if lowercase(movies[middle].title) < target:  return cari(middle + 1, right)
    return cari(left, middle - 1)
```

#### Alasan Relevansi

- Pada tahap pencarian, Binary Search hanya membutuhkan sekitar **16
  perbandingan** untuk 45.000 film (floor(log2 45.000) + 1 = 16), jauh lebih
  sedikit dibandingkan Linear Search yang bisa mencapai 45.000 perbandingan.
- Sangat cocok untuk katalog film yang relatif statis dan dicari berulang
  kali, karena kunci pencarian (`title`) bisa diurutkan.
- Memenuhi tujuan tugas: menunjukkan bahwa efisiensi algoritma bergantung pada
  prasyarat data dan biaya preprocessing, bukan hanya jumlah perbandingan.

#### Kompleksitas Binary Search

| Aspek | Pencarian saja | Pada aplikasi ini (sort + cari) |
|-------|----------------|---------------------------------|
| Best case | O(1), target tepat di tengah | O(n log n) |
| Average case | O(log n) | O(n log n) |
| Worst case | O(log n) | O(n log n) |
| Ruang | O(log n), kedalaman stack rekursi | O(n), vector sementara Merge Sort |

> **Catatan:** karena `mergeSort` dipanggil di dalam setiap `search()`, waktu
> total satu kali pencarian pada aplikasi ini didominasi oleh proses sorting,
> bukan oleh pencariannya. Hal ini dibahas lebih lanjut pada bagian Analisis
> Perbandingan.

### Algoritma Pendukung: Merge Sort (Manual)

Merge Sort digunakan untuk mengurutkan dataset berdasarkan `title` sebelum
Binary Search dijalankan. Algoritma ini memakai pendekatan *divide and conquer*:

1. `mergeSortParts` membagi data menjadi dua bagian secara rekursif sampai
   tersisa satu elemen.
2. `mergeParts` menggabungkan dua bagian yang sudah terurut dengan
   membandingkan `title` yang sudah dinormalisasi, lalu menyalinnya kembali
   ke vector utama lewat vector sementara.

Karakteristik:
- **Stabil**: penggunaan operator `<=` saat penggabungan membuat film dengan
  title sama mempertahankan urutan relatifnya.
- **Waktu**: O(n log n) pada best, average, dan worst case.
- **Ruang**: O(n) untuk vector sementara saat penggabungan.
- Setiap perbandingan memanggil `normalizeTitle` dua kali (membuat string
  baru), sehingga konstanta waktunya cukup besar.

### Strategy Pattern

Kedua algoritma pencarian diimplementasikan dengan **Strategy Pattern** agar
dapat dipertukarkan tanpa mengubah kode pemanggil.

#### Struktur

```text
            SearchStrategy  (interface / abstract class)
            + search(movies, target) : SearchResult
                    ▲
          ┌─────────┴──────────┐
    LinearSearch          BinarySearch
    (iteratif)            (rekursif)
```

- `SearchStrategy` adalah kelas abstrak dengan satu method murni (pure
  virtual) `search(vector<Movie>& movies, const string& target) const`.
- `LinearSearch` dan `BinarySearch` adalah kelas turunan yang masing-masing
  mengimplementasikan `search()` dengan caranya sendiri.
- Destructor `SearchStrategy` bersifat `virtual` sehingga objek turunan
  dapat dihapus dengan aman lewat pointer ke interface.

#### Kontrak Hasil (`SearchResult`)

| Field | Tipe | Keterangan |
|-------|------|------------|
| `movie` | `const Movie*` | Pointer ke film yang ditemukan, `nullptr` jika tidak ditemukan |
| `comparisons` | `size_t` | Jumlah perbandingan `title` yang dilakukan pada tahap pencarian |

#### Manfaat pada Aplikasi Ini

- Pemanggil (server C++ dan benchmark) cukup memegang pointer
  `SearchStrategy*`, lalu memilih `LinearSearch` atau `BinarySearch` sesuai
  pilihan pengguna di dropdown/toggle.
- Menambah algoritma baru (misalnya Jump Search) cukup membuat kelas turunan
  baru tanpa mengubah kode yang sudah ada.
- Benchmark dapat menjalankan kedua algoritma lewat kode yang identik,
  sehingga perbandingannya adil.

## Cara Menjalankan Aplikasi

### Prasyarat
- [Node.js](https://nodejs.org/) (disarankan versi 18 ke atas)
- Compiler C++ dengan dukungan C++17 (contoh: g++ dari MinGW-w64)
- Dataset `movies_metadata.csv` dari The Movies Dataset (Kaggle) di folder `data/`

### Langkah-langkah

1. **Clone repositori**
   ```bash
   git clone https://github.com/<username>/Ezer_Evan_SE-49-04_MovieSearch.git
   cd Ezer_Evan_SE-49-04_MovieSearch/src
   ```

2. **Pastikan dataset tersedia**
   File `movies_metadata.csv` harus berada di `data/movies_metadata.csv`.
   Jika belum ada, unduh dari
   https://www.kaggle.com/datasets/rounakbanik/the-movies-dataset

3. **Compile backend C++**
   ```bash
   mkdir build
   g++ -std=c++17 -O2 -Iapp -o build/cinefind.exe app/main.cpp app/algorithms/binary_search.cpp app/algorithms/linear_search.cpp app/algorithms/merge_sort.cpp app/data/csv_loader.cpp
   ```
   Opsi `-Iapp` menambahkan folder `app/` sebagai lokasi pencarian header
   (misalnya `models/movie.h`).

4. **Jalankan server Node.js**
   ```bash
   node server.js
   ```

5. **Buka aplikasi di browser**
   ```

## Screenshot Aplikasi

### Halaman Awal
![Halaman Awal](screenshots/01-halaman-awal.png)

### Pencarian dengan Linear Search
![Linear Search](screenshots/02-linear-search.png)

### Pencarian dengan Binary Search
![Binary Search](screenshots/03-binary-search.png)

### Film Tidak Ditemukan
![Tidak Ditemukan](screenshots/04-tidak-ditemukan.png)

## Hasil Pengujian dan Grafik Running Time

### Metodologi
- Pengujian dijalankan lewat halaman **Performance Lab** pada aplikasi.
- Ukuran data (n): 100, 200, 400, 600, 800, dan 1.000 film, diambil dari
  dataset 45.390 film.
- Skenario: **best case**, **average case**, dan **worst case**.
  - Linear Search: best = target di indeks pertama, average = target di
    tengah data, worst = target di posisi terakhir.
  - Binary Search: best = target tepat di titik tengah, worst = target di
    ujung ruang pencarian.
- Waktu diukur dengan `chrono::high_resolution_clock`, comparisons dihitung
  dengan counter `comparisons`.
- Waktu Binary Search mencakup proses Merge Sort karena `mergeSort` dipanggil
  di dalam `BinarySearch::search`.

### Hasil Best Case
| n | Linear (ms) | Linear cmp | Binary (ms) | Binary cmp |
|---|-------------|-----------|-------------|-----------|
| 100 | 0.0000 | 1 | 1.0413 | 1 |
| 200 | 0.0000 | 1 | 3.1243 | 1 |
| 400 | 0.0000 | 1 | 5.2070 | 1 |
| 600 | 0.0000 | 1 | 9.3723 | 1 |
| 800 | 0.0000 | 1 | 13.5386 | 1 |
| 1.000 | 0.0000 | 1 | 15.6189 | 1 |

![Best Case](screenshots/05-benchmark-best.png)

### Hasil Average Case
| n | Linear (ms) | Linear cmp | Binary (ms) | Binary cmp |
|---|-------------|-----------|-------------|-----------|
| 100 | 0.0000 | 51 | 0.7810 | 5 |
| 200 | 0.0000 | 101 | 5.0797 | 7 |
| 400 | 0.7811 | 201 | 10.8164 | 8 |
| 600 | 0.0526 | 301 | 10.9299 | 8 |
| 800 | 0.0000 | 401 | 12.4212 | 9 |
| 1.000 | 0.0000 | 501 | 22.5072 | 9 |

![Average Case](screenshots/06-benchmark-average.png)

### Hasil Worst Case
| n | Linear (ms) | Linear cmp | Binary (ms) | Binary cmp |
|---|-------------|-----------|-------------|-----------|
| 100 | 0.9428 | 100 | 1.1043 | 6 |
| 200 | 0.0000 | 200 | 3.3221 | 7 |
| 400 | 0.0000 | 400 | 7.0199 | 8 |
| 600 | 0.0000 | 600 | 11.0217 | 9 |
| 800 | 0.3324 | 800 | 12.6670 | 10 |
| 1.000 | 1.0438 | 1.000 | 14.4066 | 10 |

![Worst Case](screenshots/07-benchmark-worst.png)

### Keterbatasan Pengukuran Waktu
Nilai waktu pada Linear Search banyak yang tercatat 0,0000 ms. Hal ini
bukan berarti pencarian berlangsung nol detik, melainkan durasinya lebih
kecil dari resolusi timer sistem (sekitar 1 ms pada lingkungan pengujian
Windows/MinGW). Karena itu, **jumlah perbandingan (`comparisons`) dijadikan
metrik utama** untuk membandingkan pertumbuhan kedua algoritma, sedangkan
waktu eksekusi dipakai sebagai data pendukung.

## Tabel Kompleksitas

| Algoritma | Best case | Average case | Worst case | Ruang |
|-----------|-----------|--------------|------------|-------|
| Linear Search (iteratif) | O(1) | O(n) | O(n) | O(1) |
| Binary Search (rekursif), tahap pencarian saja | O(1) | O(log n) | O(log n) | O(log n) |
| Merge Sort | O(n log n) | O(n log n) | O(n log n) | O(n) |
| Binary Search pada aplikasi ini (sort + cari) | O(n log n) | O(n log n) | O(n log n) | O(n) |

Kecocokan dengan hasil pengujian (comparisons):
- Linear average: 51, 101, 201, 301, 401, 501 untuk n = 100 sampai 1.000,
  yaitu sekitar n/2, sesuai O(n). Worst case tepat n.
- Binary: hanya 5 sampai 10 perbandingan untuk n sampai 1.000, tumbuh
  lambat sesuai O(log n).

## Analisis Perbandingan

**1. Jumlah perbandingan.** Linear Search tumbuh linear terhadap n
(1.000 perbandingan pada worst case n = 1.000), sedangkan Binary Search
hanya 10 perbandingan. Pada worst case n = 1.000, Binary Search 100x lebih
sedikit perbandingan. Selisihnya makin besar seiring n bertambah, sesuai
teori O(n) vs O(log n). Untuk 45.390 film, Binary Search hanya butuh
sekitar 16 perbandingan.

**2. Waktu eksekusi.** Kebalikan dari jumlah perbandingan, waktu total
Binary Search justru lebih besar (sekitar 1 sampai 22 ms) dibandingkan
Linear Search (sebagian besar di bawah resolusi timer). Penyebabnya,
`BinarySearch::search` memanggil Merge Sort O(n log n) pada setiap
pencarian, sehingga waktunya didominasi proses pengurutan, bukan
pencariannya. Selain itu, tiap perbandingan membuat string baru lewat
`normalizeTitle`, yang menambah faktor konstanta.

**3. Pengaruh kondisi data.** Best case Linear Search (1 perbandingan)
sama dengan Binary Search, tetapi pada worst case Linear Search harus
memeriksa seluruh data. Binary Search stabil di O(log n) pada tahap
pencarian, namun mensyaratkan data terurut.

**4. Kesesuaian teori dan hasil.** Jumlah perbandingan cocok dengan teori.
Waktu eksekusi Binary Search tumbuh mengikuti biaya sorting O(n log n),
bukan O(log n), karena sorting ikut terukur.

### Mini ADR: Kapan Memakai Algoritma Mana

- **Konteks:** pencarian film berdasarkan title pada katalog 45.390 data.
- **Keputusan:**
  - Pakai **Linear Search** jika pencarian jarang atau katalog sering
    berubah, karena tidak butuh pengurutan dan implementasinya sederhana.
  - Pakai **Binary Search** jika katalog relatif statis dan dicari berulang
    kali, dengan syarat data diurutkan **sekali** saat dimuat, bukan pada
    setiap pencarian.
- **Konsekuensi:** implementasi saat ini mengurutkan data di setiap
  pencarian sehingga Binary Search belum menunjukkan keunggulan waktu.
  Perbaikan: pindahkan `mergeSort` ke tahap load data, sehingga biaya
  sorting hanya dibayar satu kali.
- **Kapan Binary Search cukup:** ketika jumlah pencarian cukup banyak
  sehingga biaya sorting O(n log n) terbagi ke banyak pencarian yang
  masing-masing hanya O(log n).

## Referensi

1. Banik, R. (2017). *The Movies Dataset*. Kaggle.
   https://www.kaggle.com/datasets/rounakbanik/the-movies-dataset
2. Cormen, T. H., Leiserson, C. E., Rivest, R. L., & Stein, C. (2022).
   *Introduction to Algorithms* (4th ed.). MIT Press.
3. Gamma, E., Helm, R., Johnson, R., & Vlissides, J. (1994).
   *Design Patterns: Elements of Reusable Object-Oriented Software*.
   Addison-Wesley.
4. cppreference.com. *std::chrono::high_resolution_clock*.
   https://en.cppreference.com/w/cpp/chrono/high_resolution_clock
5. Materi kuliah Analisis Kompleksitas Algoritma, Telkom University.
