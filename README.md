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

(diisi setelah benchmark)

## Tabel Kompleksitas

(diisi setelah benchmark)

## Analisis Perbandingan

(diisi setelah benchmark)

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
