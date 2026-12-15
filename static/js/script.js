
const searchForm = document.getElementById("search-form");
const searchInput = document.getElementById("movie-title");
const algorithmSelect = document.getElementById("algorithm");
const formNote = document.getElementById("form-note");

const resultEmpty = document.getElementById("result-empty");
const resultContent = document.getElementById("result-content");

const previewPoster = document.getElementById("preview-poster");
const posterFallback = document.getElementById("poster-fallback");

// Mengubah poster_path menjadi URL gambar TMDB.
function buildPosterUrl(posterPath) {
    if (!posterPath) {
        return "";
    }

    const path = posterPath.trim();

    // Jika sudah berupa URL lengkap, gunakan langsung.
    if (path.startsWith("http://") || path.startsWith("https://")) {
        return path;
    }

    // Jika masih berupa path dari dataset, tambahkan base URL TMDB.
    const normalizedPath = path.startsWith("/") ? path : `/${path}`;

    return `https://image.tmdb.org/t/p/w500${normalizedPath}`;
}

// Menampilkan hasil pencarian film.
function renderCineFindResult(movie, metrics = {}) {
    if (!movie) {
        return;
    }

    resultEmpty.hidden = true;
    resultContent.hidden = false;

    // Informasi film.
    document.getElementById("preview-title").textContent =
        movie.title || "Untitled";

    document.getElementById("preview-id").textContent =
        movie.id || "Not available";

    // Genre dapat diterima sebagai array maupun string.
    let genreText = "Genre unavailable";

    if (Array.isArray(movie.genres) && movie.genres.length > 0) {
        genreText = movie.genres.join(", ");
    } else if (typeof movie.genres === "string" && movie.genres.trim()) {
        genreText = movie.genres;
    }

    document.getElementById("preview-genre").textContent = genreText;

    // Mengambil tahun dari release_date.
    const releaseDate = movie.release_date || movie.releaseDate || "";
    const yearMatch = String(releaseDate).match(/\d{4}/);

    document.getElementById("preview-year").textContent =
        yearMatch ? yearMatch[0] : "Year unavailable";

    // Poster dapat menggunakan poster_path atau posterPath.
    const posterPath = movie.poster_path || movie.posterPath || "";
    const posterUrl = buildPosterUrl(posterPath);

    if (posterUrl) {
        previewPoster.src = posterUrl;
        previewPoster.hidden = false;
        posterFallback.hidden = true;
    } else {
        previewPoster.removeAttribute("src");
        previewPoster.hidden = true;
        posterFallback.hidden = false;
    }

    // Informasi algoritma dan hasil pengukuran.
    document.getElementById("metric-algorithm").textContent =
        metrics.algorithm || "—";

    document.getElementById("metric-comparisons").textContent =
        metrics.comparisons !== undefined
            ? metrics.comparisons
            : "—";

    document.getElementById("metric-time").textContent =
        metrics.executionTime || "—";
}

// Jika gambar poster gagal dimuat, tampilkan fallback.
previewPoster.addEventListener("error", () => {
    previewPoster.hidden = true;
    posterFallback.hidden = false;
});

// Form pencarian saat ini masih menunggu koneksi backend C++.
searchForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const title = searchInput.value.trim();

    if (!title) {
        formNote.textContent = "Masukkan judul film terlebih dahulu.";
        searchInput.focus();
        return;
    }

    const algorithmName = algorithmSelect.value === "linear"
        ? "Linear Search"
        : "Binary Search";

    formNote.textContent =
        `Pencarian "${title}" menggunakan ${algorithmName}. Backend C++ belum dihubungkan.`;
});

// Memilih ukuran data benchmark.
document.querySelectorAll(".size-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
        document.querySelectorAll(".size-chip").forEach((item) => {
            item.classList.remove("active");
        });

        chip.classList.add("active");
    });
});

// Benchmark belum dijalankan oleh backend.
document.getElementById("benchmark-button").addEventListener("click", () => {
    const scenario = document.getElementById("scenario").value;

    const activeSize = document.querySelector(".size-chip.active");
    const size = activeSize ? activeSize.textContent : "100";

    document.getElementById("benchmark-note").textContent =
        `Konfigurasi dipilih: ${scenario}, n = ${size}. Backend benchmark belum dihubungkan.`;
});

// Navigasi mengikuti section yang sedang terlihat.
const navLinks = [...document.querySelectorAll(".nav-link")];

const sections = ["search", "benchmark", "about"]
    .map((id) => document.getElementById(id))
    .filter((section) => section !== null);

if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                navLinks.forEach((link) => {
                    link.classList.toggle(
                        "active",
                        link.getAttribute("href") === `#${entry.target.id}`
                    );
                });
            }
        });
    }, {
        rootMargin: "-20% 0px -65% 0px"
    });

    sections.forEach((section) => observer.observe(section));
}

// Fungsi ini nantinya dipanggil setelah backend mengirim hasil pencarian.
window.renderCineFindResult = renderCineFindResult;
