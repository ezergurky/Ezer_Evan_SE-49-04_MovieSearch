
const searchForm = document.getElementById("search-form");
const searchInput = document.getElementById("movie-title");
const algorithmSelect = document.getElementById("algorithm");
const formNote = document.getElementById("form-note");

const resultEmpty = document.getElementById("result-empty");
const resultContent = document.getElementById("result-content");

const previewPoster = document.getElementById("preview-poster");
const posterFallback = document.getElementById("poster-fallback");

// Mengubah poster_path menjadi URL poster TMDB.
function buildPosterUrl(posterPath) {

    if (!posterPath) {
        return "";
    }

    const path = posterPath.trim();

    if (path.startsWith("http://") || path.startsWith("https://")) {
        return path;
    }

    const normalizedPath = path.startsWith("/")
        ? path
        : `/${path}`;

    return `https://image.tmdb.org/t/p/w500${normalizedPath}`;
}

// Memperbarui informasi metrik pencarian.
function updateMetrics(metrics) {

    document.getElementById("metric-algorithm").textContent =
        metrics.algorithm || "—";

    document.getElementById("metric-comparisons").textContent =
        metrics.comparisons !== undefined
            ? metrics.comparisons
            : "—";

    const executionTime = Number(metrics.execution_time_ms);

    document.getElementById("metric-time").textContent =
        Number.isFinite(executionTime)
            ? `${executionTime.toFixed(4)} ms`
            : "—";
}

// Menampilkan informasi ketika film tidak ditemukan.
function showNotFound() {

    resultContent.hidden = true;
    resultEmpty.hidden = false;

    resultEmpty.querySelector("h3").textContent =
        "MOVIE NOT FOUND";

    resultEmpty.querySelector("p").textContent =
        "Judul film tidak ditemukan di dalam dataset. Coba judul yang lain.";

    previewPoster.removeAttribute("src");
    previewPoster.hidden = true;
    posterFallback.hidden = false;
}

// Menampilkan hasil pencarian film.
function renderCineFindResult(movie, metrics) {

    updateMetrics(metrics);

    if (!movie) {
        showNotFound();
        return;
    }

    resultEmpty.hidden = true;
    resultContent.hidden = false;

    // Judul dan ID film.
    document.getElementById("preview-title").textContent =
        movie.title || "Untitled";

    document.getElementById("preview-id").textContent =
        movie.id || "Not available";

    // Genre film.
    let genreText = "Genre unavailable";

    if (Array.isArray(movie.genres) && movie.genres.length > 0) {
        genreText = movie.genres.join(", ");
    }

    document.getElementById("preview-genre").textContent =
        genreText;

    // Tahun rilis.
    const releaseDate = movie.release_date || "";
    const yearMatch = String(releaseDate).match(/\d{4}/);

    document.getElementById("preview-year").textContent =
        yearMatch ? yearMatch[0] : "Year unavailable";

    // Poster film.
    const posterUrl = buildPosterUrl(movie.poster_path);

    previewPoster.hidden = true;
    previewPoster.removeAttribute("src");
    posterFallback.hidden = false;

    if (posterUrl) {

        previewPoster.onload = () => {
            previewPoster.hidden = false;
            posterFallback.hidden = true;
        };

        previewPoster.onerror = () => {
            previewPoster.hidden = true;
            posterFallback.hidden = false;
        };

        previewPoster.src = posterUrl;
    }
}

// Menampilkan pesan ketika request gagal.
function showSearchError(message) {

    resultContent.hidden = true;
    resultEmpty.hidden = false;

    resultEmpty.querySelector("h3").textContent =
        "SEARCH ERROR";

    resultEmpty.querySelector("p").textContent =
        message;

    document.getElementById("metric-algorithm").textContent = "—";
    document.getElementById("metric-comparisons").textContent = "—";
    document.getElementById("metric-time").textContent = "—";

    previewPoster.removeAttribute("src");
    previewPoster.hidden = true;
    posterFallback.hidden = false;
}

// Mengembalikan tampilan awal result.
function resetEmptyState() {

    resultEmpty.querySelector("h3").textContent =
        "YOUR NEXT MOVIE IS WAITING";

    resultEmpty.querySelector("p").textContent =
        "Hasil pencarian film akan muncul di sini, lengkap dengan poster dan informasi film.";
}

// Proses pencarian.
searchForm.addEventListener("submit", async (event) => {

    event.preventDefault();

    const title = searchInput.value.trim();
    const algorithm = algorithmSelect.value;

    if (!title) {
        formNote.textContent =
            "Masukkan judul film terlebih dahulu.";

        searchInput.focus();
        return;
    }

    const submitButton = searchForm.querySelector(
        'button[type="submit"]'
    );

    try {

        submitButton.disabled = true;
        submitButton.textContent = "Searching...";

        formNote.textContent =
            `Sedang mencari "${title}"...`;

        resetEmptyState();

        const response = await fetch("/api/search", {
            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                title: title,
                algorithm: algorithm
            })
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(
                data.message || "Pencarian gagal."
            );
        }

        renderCineFindResult(
            data.movie,
            data.metrics
        );

        if (data.movie) {
            formNote.textContent =
                `Film "${data.movie.title}" berhasil ditemukan.`;
        } else {
            formNote.textContent =
                `Film "${title}" tidak ditemukan.`;
        }

    } catch (error) {

        showSearchError(error.message);

        formNote.textContent =
            "Terjadi kesalahan saat melakukan pencarian.";

    } finally {

        submitButton.disabled = false;
        submitButton.innerHTML =
            'Find Movie <span>→</span>';
    }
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

// Benchmark masih menunggu implementasi backend.
document.getElementById("benchmark-button").addEventListener("click", () => {

    const scenario = document.getElementById("scenario").value;

    const activeSize = document.querySelector(".size-chip.active");
    const size = activeSize
        ? activeSize.textContent
        : "100";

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
