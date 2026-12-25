# CineFind (Movie Finder): Analisis Kompleksitas Linear Search Iteratif vs Binary Search Rekursif pada Pencarian Film (The Movies Dataset)

## 1. Anggota Kelompok

| No | NIM          | Nama Lengkap                   |
|----|--------------|--------------------------------|
| 1  | 103022530022 | Ezer Raditia Nayanta Sembiring |
| 2  | 103022530018 | Evan Oktavianus                |

---

## 2. Deskripsi Studi Kasus

### Latar Belakang
Pada aplikasi streaming film, pengguna perlu memastikan apakah sebuah film tersedia di katalog. Dengan jumlah film yang mencapai puluhan ribu, metode pencarian yang dipilih sangat memengaruhi jumlah operasi dan waktu respons aplikasi. Pemilihan algoritma tidak cukup hanya melihat kompleksitas pencariannya saja, melainkan juga prasyarat data (terurut atau tidak) serta biaya pra-pemrosesan (*preprocessing*).

### User Story
> "Sebagai pengguna aplikasi streaming, saya ingin mencari film berdasarkan `title` dari 45.000 film, sehingga saya bisa memastikan film yang dicari tersedia di katalog."

### Dataset
Aplikasi menggunakan **The Movies Dataset** dari [Kaggle](https://www.kaggle.com/datasets/rounakbanik/the-movies-dataset), yang memuat metadata puluhan ribu film (45.390 entri film yang berhasil dimuat dari `movies_metadata.csv`). Kolom yang diparsing dan digunakan meliputi:
- `title` sebagai kunci pencarian utama (*search key*).
- Kolom pendukung yang ditampilkan di antarmuka web: `id` (identitas film), `genres` (daftar genre), `popularity` (skor popularitas), `release_date` (tanggal/tahun rilis), dan `poster_path` (poster film).

### Fitur Aplikasi
- Pencarian film berdasarkan `title` secara *case-insensitive*.
- Pilihan mode algoritma melalui *dropdown/toggle* di antarmuka web: **Linear Search (Iteratif)** atau **Binary Search (Rekursif)**.
- Menampilkan jumlah langkah/perbandingan (`comparisons`) serta waktu eksekusi pada setiap pencarian.
- Pengurutan data berdasarkan `title` menggunakan **Merge Sort manual** sebelum Binary Search dijalankan.
- Seluruh algoritma pencarian dan pengurutan diimplementasikan sendiri secara manual (tanpa fungsi pencarian atau pengurutan bawaan STL seperti `std::find`, `std::binary_search`, maupun `std::sort`).
- Kedua algoritma diakses melalui satu kontrak/antarmuka yang sama (**Strategy Pattern**) sehingga dapat dipertukarkan tanpa mengubah kode pemanggil.
- Halaman **Performance Lab** untuk menjalankan benchmark pada ukuran data **n = 100 s.d. 1.000** (*best*, *average*, dan *worst case*) beserta grafik perbandingan *running time*.

### Teknologi & Struktur Proyek

| Komponen | Teknologi |
|----------|-----------|
| Frontend | HTML, CSS, JavaScript |
| Server / Penghubung API | Node.js (`src/server.js`) |
| Backend Algoritma | C++17 (`src/app/`) |
| Pengukuran Waktu | `std::chrono::high_resolution_clock` |

```text
Ezer_Evan_SE-49-04_MovieSearch/
├── README.md
├── screenshots/                     # Dokumentasi tampilan aplikasi & grafik benchmark
└── src/
    ├── index.html                   # Antarmuka web utama & Performance Lab
    ├── server.js                    # Server Node.js penghubung frontend ke binary C++
    ├── static/                      # Asset CSS & JavaScript (style.css, script.js)
    ├── data/
    │   └── movies_metadata.csv      # Dataset The Movies Dataset
    ├── build/                       # Hasil kompilasi (cinefind.exe & binary unit test)
    ├── tests/                       # Unit test (test_csv_loader.cpp, test_linear_search.cpp)
    └── app/
        ├── main.cpp                 # Entry point pencarian & benchmark C++
        ├── models/movie.h           # Struct data Movie
        ├── data/csv_loader.*        # Parser CSV dataset film
        └── algorithms/
            ├── search_strategy.h    # Interface Strategy Pattern & struct SearchResult
            ├── linear_search.*      # Implementasi Linear Search iteratif
            ├── binary_search.*      # Implementasi Binary Search rekursif
            └── merge_sort.*         # Implementasi Merge Sort manual
```

---

## 3. Deskripsi Algoritma & Relevansi dengan Studi Kasus

### 3.1. Linear Search (Iteratif)

Linear Search mencari data dengan memeriksa elemen satu per satu secara berurutan dari indeks pertama (`0`) hingga `title` ditemukan atau seluruh data selesai diperiksa. Algoritma ini **tidak mensyaratkan data terurut**, sehingga dapat langsung dijalankan pada dataset mentah.

#### Detail Implementasi (`LinearSearch::search`)
- Sebagai *defensive programming* di level fungsi (misalnya saat dipanggil lewat unit test atau API langsung), jika kata kunci kosong, fungsi langsung mengembalikan hasil "tidak ditemukan" tanpa perbandingan. *(Pada antarmuka web, input kosong sudah dicegah lebih dulu oleh validasi frontend sebelum menjalankan algoritma).*
- Pencarian bersifat *case-insensitive*: kata kunci dan setiap `title` dinormalisasi ke huruf kecil lewat `normalizeLinearTitle` sebelum dibandingkan.
- Diimplementasikan secara **iteratif** dengan satu perulangan `for` dari indeks `0` hingga `movies.size() - 1`.
- Setiap iterasi menambah counter `comparisons` sebanyak `1`, sehingga `comparisons` sama dengan jumlah film yang diperiksa.
- Linear Search **tidak mengubah urutan data**. Jika terdapat beberapa film dengan `title` yang sama, film yang dikembalikan adalah **kemunculan pertama**.
- Hasil dikembalikan dalam struct `SearchResult` berisi pointer `movie` (`nullptr` jika tidak ditemukan) dan jumlah `comparisons`.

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
    if target kosong: return (nullptr, 0)
    target = lowercase(target)
    comparisons = 0
    for i = 0 to n - 1:
        comparisons = comparisons + 1
        if lowercase(movies[i].title) == target:
            return (&movies[i], comparisons)
    return (nullptr, comparisons)
```

#### Relevansi dengan Studi Kasus
- Berfungsi sebagai **baseline** pembanding karena sederhana dan tidak memerlukan *preprocessing* (*sorting*).
- Cocok untuk katalog film yang sangat dinamis (sering ada penambahan/penghapusan judul baru), karena tidak perlu mengurutkan ulang data.
- Pada ~45.000 film, *worst case* mencapai seluruh jumlah data sehingga pertumbuhan waktu `O(n)` terlihat jelas saat ukuran data dinaikkan di benchmark.
- Mewakili kebutuhan *user story* secara langsung, termasuk skenario judul film tidak tersedia di katalog (*worst case*).

#### Analisis Kompleksitas Linear Search
Operasi dasar (*basic operation*) adalah perbandingan judul film dengan target.
- **Best Case:** Target berada di indeks ke-0 → `C_best(n) = 1` ∈ **O(1)**.
- **Average Case:** Jika peluang target berada di tiap indeks seragam, rata-rata perbandingan adalah `(n + 1) / 2` ∈ **O(n)**.
- **Worst Case:** Target berada di indeks terakhir atau tidak ada dalam dataset → `C_worst(n) = n` ∈ **O(n)**.
- **Space Complexity:** **O(1)** terhadap `n` (hanya menggunakan variabel indeks dan counter).

> **Catatan:** Setiap perbandingan membuat string baru lewat `normalizeLinearTitle`, sehingga ada faktor konstanta tambahan yang bergantung pada panjang `title`. Terhadap jumlah data `n`, kompleksitas tetap **O(n)**.

---

### 3.2. Binary Search (Rekursif)

Binary Search mencari data dengan membagi ruang pencarian menjadi dua bagian sama besar pada setiap langkah (*decrease by a constant factor*). Algoritma ini **mensyaratkan data sudah terurut** berdasarkan `title`, sehingga sebelum pencarian dijalankan, data diurutkan terlebih dahulu menggunakan Merge Sort manual.

#### Detail Implementasi (`BinarySearch::search`)
- Jika kata kunci atau dataset kosong, fungsi langsung mengembalikan hasil "tidak ditemukan" tanpa perbandingan.
- Setiap kali `search()` dipanggil, dataset diurutkan terlebih dahulu dengan `mergeSort(movies)` agar prasyarat data terurut selalu terpenuhi.
- Pencarian bersifat *case-insensitive*: kata kunci dan `title` dinormalisasi ke huruf kecil lewat `normalizeTitle`. Merge Sort memakai normalisasi yang sama agar urutan data konsisten dengan perbandingan saat pencarian.
- Rekursi diimplementasikan secara manual menggunakan lambda `searchRecursively(left, right)` (dibungkus `std::function`).
- Setiap pemanggilan rekursif yang memeriksa elemen tengah menambah counter `comparisons` sebanyak `1`. Counter ini **hanya menghitung tahap pencarian**, tidak termasuk perbandingan di dalam Merge Sort.
- Jika terdapat beberapa film dengan `title` yang sama, film yang dikembalikan adalah entri yang pertama kali cocok di titik tengah (`middle`), bukan selalu kemunculan pertama.
- Hasil dikembalikan dalam struct `SearchResult` berisi pointer `movie` (`nullptr` jika tidak ditemukan) dan jumlah `comparisons`.

#### Langkah Kerja
1. Cek kata kunci dan dataset. Jika kosong, kembalikan "tidak ditemukan".
2. Urutkan dataset berdasarkan `title` dengan Merge Sort.
3. Normalisasi kata kunci menjadi huruf kecil.
4. Tentukan `left = 0` dan `right = n - 1`.
5. Jika `left > right`, kembalikan "tidak ditemukan" (*base case*).
6. Hitung `middle = left + (right - left) / 2`.
7. Normalisasi `title[middle]`, lalu tambah `comparisons`.
8. Jika `title[middle]` sama dengan kata kunci, kembalikan film tersebut.
9. Jika `title[middle]` lebih kecil dari kata kunci, panggil rekursif pada bagian kanan (`middle + 1` sampai `right`).
10. Jika lebih besar, panggil rekursif pada bagian kiri (`left` sampai `middle - 1`).

#### Pseudocode
```text
function binarySearch(movies, target):
    if target kosong atau movies kosong: return (nullptr, 0)
    mergeSort(movies)
    target = lowercase(target)
    comparisons = 0
    return searchRecursively(0, n - 1)

function searchRecursively(left, right):
    if left > right:
        return (nullptr, comparisons)
    middle = left + (right - left) / 2
    comparisons = comparisons + 1
    currentTitle = lowercase(movies[middle].title)
    if currentTitle == target:
        return (&movies[middle], comparisons)
    if currentTitle < target:
        return searchRecursively(middle + 1, right)
    return searchRecursively(left, middle - 1)
```

#### Relevansi dengan Studi Kasus
- Pada tahap pencarian, untuk 45.390 film, Binary Search hanya memerlukan maksimal `⌊log₂ 45.390⌋ + 1 = 16` perbandingan—sangat kontras dibandingkan hingga 45.390 perbandingan pada Linear Search.
- Sangat ideal untuk katalog aplikasi streaming yang relatif statis dan menerima ribuan kueri pencarian secara berulang karena kunci pencarian (`title`) dapat diurutkan.
- Memenuhi tujuan analisis algoritma: menunjukkan bahwa efisiensi nyata bergantung pada prasyarat data dan biaya *preprocessing*, bukan hanya jumlah perbandingan.

#### Analisis Kompleksitas Binary Search
Pada tahap pencarian murni, relasi rekurensi untuk *worst case* adalah:

```text
T(n) = T(n / 2) + c, dengan T(1) = c
```

Dengan *Master Theorem* (`a = 1, b = 2, d = 0` → `a = b^d`), diperoleh `T(n) = Θ(log n)`.
- **Tahap pencarian saja:** Best case **O(1)** (target tepat di `middle` pertama), Average & Worst case **O(log n)**, Space complexity **O(log n)** karena kedalaman *call stack* rekursi.
- **Total pada implementasi aplikasi ini (Sort + Cari):** Karena `mergeSort` (**O(n log n)**) dijalankan di dalam `BinarySearch::search()`, total waktu eksekusi satu kali pemanggilan menjadi `O(n log n) + O(log n)` = **O(n log n)** dengan Space Complexity **O(n)**.

---

### 3.3. Algoritma Pendukung: Merge Sort (Manual)

Merge Sort digunakan untuk mengurutkan dataset berdasarkan `title` sebelum Binary Search dijalankan menggunakan pendekatan *divide and conquer*:
1. `mergeSortParts` membagi data menjadi dua bagian secara rekursif hingga tersisa satu elemen.
2. `mergeParts` menggabungkan dua bagian terurut dengan membandingkan `title` yang sudah dinormalisasi, lalu menyalinnya kembali ke vector utama melalui vector sementara.

Relasi rekurensi Merge Sort adalah:

```text
T(n) = 2T(n / 2) + c·n
```

Berdasarkan *Master Theorem* (`a = 2, b = 2, d = 1` → `a = b^d`), karakteristik Merge Sort adalah:
- **Stabil:** penggunaan operator `<=` saat penggabungan mempertahankan urutan relatif film dengan `title` sama.
- **Waktu:** **Θ(n log n)** pada *best*, *average*, dan *worst case*.
- **Ruang:** **O(n)** untuk vector sementara saat penggabungan.
- **Konstanta:** setiap perbandingan memanggil `normalizeTitle` dua kali (membuat string baru), sehingga faktor konstanta waktunya cukup besar.

---

### 3.4. Strategy Pattern

Kedua algoritma pencarian diimplementasikan dengan **Strategy Pattern** melalui interface abstrak `SearchStrategy` (`src/app/algorithms/search_strategy.h`) agar dapat dipertukarkan tanpa mengubah kode pemanggil.

```text
            SearchStrategy  (abstract class / interface)
            + search(movies, target) : SearchResult
                    ▲
          ┌─────────┴──────────┐
    LinearSearch          BinarySearch
    (iteratif)            (rekursif)
```

- `SearchStrategy` adalah kelas abstrak dengan satu method *pure virtual* `search(vector<Movie>& movies, const string& target) const` serta *virtual destructor*.
- `LinearSearch` dan `BinarySearch` adalah kelas turunan yang masing-masing mengimplementasikan `search()`.
- **Kontrak Hasil (`SearchResult`):**

| Field | Tipe | Keterangan |
|-------|------|------------|
| `movie` | `const Movie*` | Pointer ke film yang ditemukan, `nullptr` jika tidak ditemukan |
| `comparisons` | `size_t` | Jumlah perbandingan `title` yang dilakukan pada tahap pencarian |

- **Manfaat pada Aplikasi Ini:** Pemanggil (`main.cpp` untuk fitur pencarian maupun benchmark) cukup memegang pointer `SearchStrategy*` lalu menukar strategi sesuai pilihan pengguna di UI. Menambah algoritma baru cukup membuat kelas turunan baru tanpa mengubah kode pemanggil, dan benchmark menjadi adil karena kedua algoritma dijalankan lewat alur pemanggilan yang identik.

---

## 4. Cara Menjalankan Aplikasi

### Prasyarat
- [Node.js](https://nodejs.org/) (disarankan versi 18 ke atas)
- Compiler C++ dengan dukungan C++17 (contoh: `g++` dari MinGW-w64)
- Dataset `movies_metadata.csv` dari [The Movies Dataset (Kaggle)](https://www.kaggle.com/datasets/rounakbanik/the-movies-dataset) di folder `src/data/`

### Langkah-langkah Instalasi & Eksekusi Lokal

1. **Clone repositori**
   ```bash
   git clone [https://github.com/ezergurky/Ezer_Evan_SE-49-04_MovieSearch.git](https://github.com/ezergurky/Ezer_Evan_SE-49-04_MovieSearch.git)
   cd Ezer_Evan_SE-49-04_MovieSearch/src
   ```

2. **Pastikan dataset tersedia**
   Pastikan file `movies_metadata.csv` sudah berada di `src/data/movies_metadata.csv` (relatif dari folder `src/`: `data/movies_metadata.csv`).

3. **Compile backend C++**
   ```bash
   mkdir build
   g++ -std=c++17 -O2 -Iapp -o build/cinefind.exe app/main.cpp app/algorithms/binary_search.cpp app/algorithms/linear_search.cpp app/algorithms/merge_sort.cpp app/data/csv_loader.cpp
   ```
   *(Flag `-Iapp` menambahkan folder `app/` ke include path agar header seperti `models/movie.h` terbaca).*

4. **Jalankan server Node.js**
   ```bash
   node server.js
   ```

5. **Buka aplikasi di browser**
   Buka alamat lokal yang muncul di terminal saat server dijalankan, misalnya:
   ```text
   http://localhost:3000
   ```
   *(Sesuaikan nomor port apabila dikonfigurasi berbeda pada `src/server.js`).*

---

## 5. Screenshot Aplikasi dan Penjelasannya

### 5.1. Halaman Awal
![Halaman Awal](screenshots/01-halaman-awal.png)

Menampilkan antarmuka utama **CineFind** yang memuat kolom pencarian judul film (`title`), pemilih algoritma (*Linear Search* atau *Binary Search*), serta akses menuju halaman pengujian performa (*Performance Lab*).

### 5.2. Pencarian dengan Linear Search
![Linear Search](screenshots/02-linear-search.png)

Menampilkan hasil pencarian film menggunakan **Linear Search (Iteratif)** beserta detail film yang ditemukan (judul, poster, tahun rilis, genre, popularitas, dan ID film), jumlah perbandingan (`comparisons`) yang ditempuh secara sekuensial, serta waktu eksekusi pencarian.

### 5.3. Pencarian dengan Binary Search
![Binary Search](screenshots/03-binary-search.png)

Menampilkan hasil pencarian film menggunakan **Binary Search (Rekursif)**. Jumlah perbandingan (`comparisons`) jauh lebih kecil dibandingkan Linear Search karena ruang pencarian dibagi dua pada setiap pemanggilan rekursif, sedangkan waktu eksekusi mencakup proses pengurutan Merge Sort.

### 5.4. Film Tidak Ditemukan
![Tidak Ditemukan](screenshots/04-tidak-ditemukan.png)

Menampilkan kondisi ketika judul film yang dicari tidak tersedia di katalog (*worst case*). Aplikasi menampilkan pesan bahwa film tidak ditemukan beserta total perbandingan hingga pencarian berakhir.

---

## 6. Hasil Pengujian dan Grafik Running Time

### Metodologi & Alasan Pemilihan Skenario
- Pengujian dijalankan melalui halaman **Performance Lab** pada 6 variasi ukuran data: **n = 100, 200, 400, 600, 800, dan 1.000 film**, yang diambil dari dataset 45.390 film.
- Waktu eksekusi diukur dengan `std::chrono::high_resolution_clock` (dalam milidetik) dan jumlah perbandingan dihitung dengan counter `comparisons`.
- Waktu Binary Search mencakup proses Merge Sort karena `mergeSort()` dipanggil di dalam `BinarySearch::search()`.
- **Definisi & Alasan Pemilihan Skenario:**
  - **Best Case:**
    - *Linear Search:* target di **indeks pertama (`0`)** karena langsung ditemukan pada perbandingan pertama (`O(1)`).
    - *Binary Search:* target tepat di **titik tengah (`middle`) pada pengecekan pertama** setelah data terurut, sehingga langsung cocok pada pemanggilan rekursif pertama (`O(1)` pada tahap pencarian).
  - **Average Case:**
    - *Linear Search:* target di **posisi tengah data** (`≈ n/2`), mewakili rata-rata jumlah perbandingan teoretis ketika posisi target tersebar merata.
    - *Binary Search:* target pada **posisi non-tengah yang tipikal** di dalam ruang pencarian, mewakili kedalaman rekursi rata-rata pada kelas `O(log n)`.
  - **Worst Case:**
    - *Linear Search:* target di **posisi terakhir (`n - 1`)** (atau tidak ada), memaksa algoritma memeriksa seluruh `n` elemen (`O(n)`).
    - *Binary Search:* target di **ujung ruang pencarian / kedalaman daun rekursi terdalam** (atau tidak ada), memaksa pembelahan penuh hingga `⌊log₂ n⌋ + 1` langkah (`O(log n)`).

### 6.1. Hasil Best Case

| n | Linear (ms) | Linear cmp | Binary (ms) | Binary cmp |
|---|-------------|------------|-------------|------------|
| 100 | 0.0000 | 1 | 1.0413 | 1 |
| 200 | 0.0000 | 1 | 3.1243 | 1 |
| 400 | 0.0000 | 1 | 5.2070 | 1 |
| 600 | 0.0000 | 1 | 9.3723 | 1 |
| 800 | 0.0000 | 1 | 13.5386 | 1 |
| 1.000 | 0.0000 | 1 | 15.6189 | 1 |

![Best Case](screenshots/05-benchmark-best.png)

### 6.2. Hasil Average Case

| n | Linear (ms) | Linear cmp | Binary (ms) | Binary cmp |
|---|-------------|------------|-------------|------------|
| 100 | 0.0000 | 51 | 0.7810 | 5 |
| 200 | 0.0000 | 101 | 5.0797 | 7 |
| 400 | 0.7811 | 201 | 10.8164 | 8 |
| 600 | 0.0526 | 301 | 10.9299 | 8 |
| 800 | 0.0000 | 401 | 12.4212 | 9 |
| 1.000 | 0.0000 | 501 | 22.5072 | 9 |

![Average Case](screenshots/06-benchmark-average.png)

### 6.3. Hasil Worst Case

| n | Linear (ms) | Linear cmp | Binary (ms) | Binary cmp |
|---|-------------|------------|-------------|------------|
| 100 | 0.9428 | 100 | 1.1043 | 6 |
| 200 | 0.0000 | 200 | 3.3221 | 7 |
| 400 | 0.0000 | 400 | 7.0199 | 8 |
| 600 | 0.0000 | 600 | 11.0217 | 9 |
| 800 | 0.3324 | 800 | 12.6670 | 10 |
| 1.000 | 1.0438 | 1.000 | 14.4066 | 10 |

![Worst Case](screenshots/07-benchmark-worst.png)

### Keterbatasan Pengukuran Waktu
Nilai waktu pada Linear Search banyak yang tercatat `0.0000 ms`. Hal ini bukan berarti pencarian berlangsung nol detik, melainkan durasi eksekusinya lebih kecil dari resolusi timer sistem (sekitar ~1 ms pada lingkungan pengujian Windows/MinGW). Oleh karena itu, **jumlah perbandingan (`comparisons`) dijadikan metrik utama** untuk membandingkan pertumbuhan kedua algoritma secara akurat, sedangkan **waktu eksekusi (ms)** dipakai untuk menunjukkan dampak nyata *overhead* pengurutan (*sorting*) dan alokasi string.

---

## 7. Tabel Rangkuman Kelas Kompleksitas

| Algoritma | Best Case | Average Case | Worst Case | Space Complexity |
|-----------|-----------|--------------|------------|------------------|
| **Linear Search (Iteratif)** | `O(1)` | `O(n)` | `O(n)` | `O(1)` |
| **Binary Search (Rekursif)** *(tahap pencarian saja)* | `O(1)` | `O(log n)` | `O(log n)` | `O(log n)` |
| **Merge Sort (Manual)** | `O(n log n)` | `O(n log n)` | `O(n log n)` | `O(n)` |
| **Binary Search pada aplikasi ini** *(Sort + Cari)* | `O(n log n)` | `O(n log n)` | `O(n log n)` | `O(n)` |

---

## 8. Analisis Perbandingan & Kesesuaian Hasil Empiris dengan Teori

1. **Jumlah Perbandingan (`O(n)` vs `O(log n)`):**
   - Pada *average case*, Linear Search mencatat `51, 101, 201, 301, 401, 501` perbandingan untuk `n = 100` hingga `1.000` (mengikuti pola `n/2 + 1` ∈ `O(n)`), dan pada *worst case* tepat sebesar `n` (`1.000` perbandingan untuk `n = 1.000`).
   - Sebaliknya, Binary Search hanya memerlukan `5` sampai `10` perbandingan untuk `n = 100` hingga `1.000` (tumbuh lambat sesuai `O(log n)`). Pada *worst case* `n = 1.000`, Binary Search melakukan **100× lebih sedikit perbandingan** daripada Linear Search. Untuk keseluruhan katalog 45.390 film, Binary Search hanya membutuhkan sekitar 16 perbandingan.

2. **Waktu Eksekusi Riil (Pengaruh Biaya Sorting):**
   - Berkebalikan dengan jumlah perbandingan, waktu total Binary Search (`0,78–22,51 ms`) justru lebih besar dibandingkan Linear Search (`0,00–1,04 ms`) dan terus meningkat seiring bertambahnya `n`, bahkan pada *best case* (`1,04 ms` ke `15,62 ms` meski `comparisons = 1`).
   - Hal ini **tetap konsisten dengan teori**: karena `BinarySearch::search()` memanggil Merge Sort `O(n log n)` pada setiap pencarian, waktu eksekusi total didominasi oleh proses pengurutan, bukan pencariannya. Selain itu, setiap perbandingan membuat string baru lewat `normalizeTitle` yang menambah faktor konstanta.

3. **Pengaruh Kondisi Data:**
   - Pada *best case*, Linear Search (1 perbandingan) menyamai tahap pencarian Binary Search tanpa perlu pengurutan. Namun pada *worst case*, Linear Search harus memeriksa seluruh data, sedangkan tahap pencarian Binary Search tetap stabil di `O(log n)` selama prasyarat data terurut terpenuhi.

### Mini ADR (Architecture Decision Record): Pemilihan Algoritma Pencarian

- **Konteks:** Pencarian film berdasarkan `title` pada katalog 45.390 data. Linear Search berbiaya `O(n)` per pencarian tanpa *preprocessing*, sedangkan Binary Search berbiaya `O(log n)` per pencarian tetapi mensyaratkan data terurut dengan biaya *sorting* awal `O(n log n)`.
- **Keputusan:**
  - **Linear Search cukup dipakai** jika pencarian jarang dilakukan, dataset kecil, atau katalog sering berubah (*write-heavy*: sering tambah/hapus film) sehingga biaya pengurutan ulang tidak sebanding dengan penghematan waktu pencarian.
  - **Binary Search lebih unggul** jika katalog relatif statis (*read-heavy*) dan dicari berulang kali, **dengan syarat data diurutkan sekali di awal saat dimuat (*pre-sorting*)**, bukan pada setiap pemanggilan pencarian.
- **Analisis Titik Impas (*Break-Even*) dengan Biaya Sorting:**
  Untuk `k` kali pencarian pada `n` data:
  - Total biaya Linear Search: `O(k · n)`
  - Total biaya Binary Search + 1× Merge Sort di awal: `O(n log n + k log n)`

  Binary Search mulai mengalahkan Linear Search ketika biaya pengurutan di awal terbayar oleh jumlah pencarian (`k · n > n log n + k log n`, atau secara asimtotik saat `k > log₂ n`). Pada `n = 45.390` film (`log₂ 45.390 ≈ 16`), **jika dilakukan lebih dari ~16 kali pencarian pada data yang sudah diurutkan sekali di awal**, Binary Search menjadi jauh lebih efisien secara total dibandingkan Linear Search.
- **Konsekuensi & Rekomendasi Perbaikan:**
  Implementasi saat ini memanggil `mergeSort` di dalam setiap `BinarySearch::search()` untuk menjamin prasyarat data terurut pada Strategy Pattern, sehingga keunggulan waktu `O(log n)` belum tampak pada benchmark waktu riil. Perbaikan arsitektur yang disarankan adalah memindahkan `mergeSort` ke tahap pemuatan data (*load data*) atau menyimpan salinan terurut sehingga biaya `O(n log n)` hanya dibayar satu kali.

---

## 9. Referensi

1. Banik, R. (2017). *The Movies Dataset*. Kaggle. https://www.kaggle.com/datasets/rounakbanik/the-movies-dataset
2. Cormen, T. H., Leiserson, C. E., Rivest, R. L., & Stein, C. (2022). *Introduction to Algorithms* (4th ed.). MIT Press.
3. Levitin, A. (2012). *Introduction to the Design and Analysis of Algorithms* (3rd ed.). Pearson.
4. Gamma, E., Helm, R., Johnson, R., & Vlissides, J. (1994). *Design Patterns: Elements of Reusable Object-Oriented Software*. Addison-Wesley.
5. cppreference.com. *std::chrono::high_resolution_clock*. https://en.cppreference.com/w/cpp/chrono/high_resolution_clock
6. Materi perkuliahan Analisis Kompleksitas Algoritma, Program Studi S1 Rekayasa Perangkat Lunak, Telkom University.
