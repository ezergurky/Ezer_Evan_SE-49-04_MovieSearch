const searchForm = document.getElementById("search-form");
const searchInput = document.getElementById("movie-title");
const algorithmSelect = document.getElementById("algorithm");
const formNote = document.getElementById("form-note");

const resultEmpty = document.getElementById("result-empty");
const resultContent = document.getElementById("result-content");

const previewPoster = document.getElementById("preview-poster");
const posterFallback = document.getElementById("poster-fallback");

const scenarioSelect = document.getElementById("scenario");
const benchmarkButton = document.getElementById("benchmark-button");
const benchmarkNote = document.getElementById("benchmark-note");
const benchmarkStatusBadge = document.getElementById("benchmark-status-badge");
const benchmarkTbody = document.getElementById("benchmark-tbody");
const sizeChips = [...document.querySelectorAll(".size-chip")];

const chartGrid = document.getElementById("chart-grid");
const chartEmptyMessage = document.getElementById("chart-empty-message");
const chartXLabels = document.getElementById("chart-x-labels");
const chartCanvas = document.getElementById("benchmark-chart-canvas");
const chartSubtitle = document.getElementById("chart-subtitle");

const complexityKicker = document.getElementById("complexity-kicker");
const linearComplexityItem = document.getElementById("linear-complexity-item");
const binaryComplexityItem = document.getElementById("binary-complexity-item");
const linearBigO = document.getElementById("linear-big-o");
const binaryBigO = document.getElementById("binary-big-o");
const linearLiveMeta = document.getElementById("linear-live-meta");
const binaryLiveMeta = document.getElementById("binary-live-meta");
const complexityNote = document.getElementById("complexity-note");

const BENCHMARK_SIZES = [100, 200, 400, 600, 800, 1000];

const COMPLEXITY_PROFILES = {
    best: {
        label: "Best case",
        linear: "O(1)",
        binary: "O(1)",
        note: "Best case terjadi saat target berada di elemen pertama (Linear Search) atau tepat di titik tengah data terurut (Binary Search)."
    },
    average: {
        label: "Average case",
        linear: "O(n)",
        binary: "O(log n)",
        note: "Binary Search memerlukan data yang sudah diurutkan berdasarkan judul film, namun rata-rata jauh lebih sedikit melakukan perbandingan dibanding Linear Search."
    },
    worst: {
        label: "Worst case",
        linear: "O(n)",
        binary: "O(log n)",
        note: "Saat film tidak ditemukan, Linear Search memeriksa seluruh n record sedangkan Binary Search memotong ruang pencarian setengahnya di tiap iterasi."
    }
};

let latestBenchmarkData = null;
let selectedSize = 100;

function formatNumber(value) {
    return Number(value).toLocaleString("en-US");
}

function formatMs(value) {
    const num = Number(value);
    if (!Number.isFinite(num)) return "—";
    if (num < 0.01) return `${num.toFixed(5)} ms`;
    return `${num.toFixed(4)} ms`;
}

function buildPosterUrl(posterPath) {
    if (!posterPath) {
        return "";
    }

    const path = posterPath.trim();

    if (path.startsWith("http://") || path.startsWith("https://")) {
        return path;
    }

    const normalizedPath = path.startsWith("/") ? path : `/${path}`;

    return `https://image.tmdb.org/t/p/w500${normalizedPath}`;
}

function updateMetrics(metrics) {
    document.getElementById("metric-algorithm").textContent =
        metrics.algorithm || "—";

    document.getElementById("metric-comparisons").textContent =
        metrics.comparisons !== undefined
            ? formatNumber(metrics.comparisons)
            : "—";

    const executionTime = Number(metrics.execution_time_ms);

    document.getElementById("metric-time").textContent =
        Number.isFinite(executionTime)
            ? `${executionTime.toFixed(4)} ms`
            : "—";

    const algoName = String(metrics.algorithm || "").toLowerCase();
    linearComplexityItem.classList.toggle("is-highlighted", algoName.includes("linear"));
    binaryComplexityItem.classList.toggle("is-highlighted", algoName.includes("binary"));
}

function showNotFound() {
    resultContent.hidden = true;
    resultEmpty.hidden = false;

    resultEmpty.querySelector("h3").textContent = "MOVIE NOT FOUND";
    resultEmpty.querySelector("p").textContent =
        "Judul film tidak ditemukan di dalam dataset. Coba judul yang lain.";

    previewPoster.removeAttribute("src");
    previewPoster.hidden = true;
    posterFallback.hidden = false;
}

function renderCineFindResult(movie, metrics) {
    updateMetrics(metrics);

    if (!movie) {
        showNotFound();
        return;
    }

    resultEmpty.hidden = true;
    resultContent.hidden = false;

    document.getElementById("preview-title").textContent =
        movie.title || "Untitled";

    document.getElementById("preview-id").textContent =
        movie.id || "Not available";

    let genreText = "Genre unavailable";

    if (Array.isArray(movie.genres) && movie.genres.length > 0) {
        genreText = movie.genres.join(", ");
    }

    document.getElementById("preview-genre").textContent = genreText;

    const releaseDate = movie.release_date || "";
    const yearMatch = String(releaseDate).match(/\d{4}/);

    document.getElementById("preview-year").textContent =
        yearMatch ? yearMatch[0] : "Year unavailable";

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

function showSearchError(message) {
    resultContent.hidden = true;
    resultEmpty.hidden = false;

    resultEmpty.querySelector("h3").textContent = "SEARCH ERROR";
    resultEmpty.querySelector("p").textContent = message;

    document.getElementById("metric-algorithm").textContent = "—";
    document.getElementById("metric-comparisons").textContent = "—";
    document.getElementById("metric-time").textContent = "—";

    previewPoster.removeAttribute("src");
    previewPoster.hidden = true;
    posterFallback.hidden = false;
}

function resetEmptyState() {
    resultEmpty.querySelector("h3").textContent = "YOUR NEXT MOVIE IS WAITING";
    resultEmpty.querySelector("p").textContent =
        "Hasil pencarian film akan muncul di sini, lengkap dengan poster dan informasi film.";
}

searchForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const title = searchInput.value.trim();
    const algorithm = algorithmSelect.value;

    if (!title) {
        formNote.textContent = "Masukkan judul film terlebih dahulu.";
        searchInput.focus();
        return;
    }

    const submitButton = searchForm.querySelector('button[type="submit"]');

    try {
        submitButton.disabled = true;
        submitButton.textContent = "Searching...";

        formNote.textContent = `Sedang mencari "${title}"...`;
        resetEmptyState();

        const response = await fetch("/api/search", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ title, algorithm })
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || "Pencarian gagal.");
        }

        renderCineFindResult(data.movie, data.metrics);

        if (data.movie) {
            formNote.textContent = `Film "${data.movie.title}" berhasil ditemukan.`;
        } else {
            formNote.textContent = `Film "${title}" tidak ditemukan.`;
        }
    } catch (error) {
        showSearchError(error.message);
        formNote.textContent = "Terjadi kesalahan saat melakukan pencarian.";
    } finally {
        submitButton.disabled = false;
        submitButton.innerHTML = "Find Movie <span>→</span>";
    }
});

function getLegendColors() {
    const linearEl = document.querySelector(".legend-linear");
    const binaryEl = document.querySelector(".legend-binary");

    const linearColor = linearEl
        ? getComputedStyle(linearEl).backgroundColor
        : "";
    const binaryColor = binaryEl
        ? getComputedStyle(binaryEl).backgroundColor
        : "";

    const isValid = (c) => c && c !== "rgba(0, 0, 0, 0)" && c !== "transparent";

    return {
        linear: isValid(linearColor) ? linearColor : "#ef4444",
        binary: isValid(binaryColor) ? binaryColor : "#38bdf8"
    };
}

function updateComplexityCard(scenarioKey, activeRow = null) {
    const profile = COMPLEXITY_PROFILES[scenarioKey] || COMPLEXITY_PROFILES.average;

    complexityKicker.textContent = `BIG-O ANALYSIS · ${profile.label.toUpperCase()}`;
    linearBigO.textContent = profile.linear;
    binaryBigO.textContent = profile.binary;

    if (!activeRow) {
        linearLiveMeta.textContent = "Iterative · Menunggu benchmark";
        binaryLiveMeta.textContent = "Recursive · Menunggu benchmark";
        complexityNote.textContent = profile.note;
        linearComplexityItem.classList.remove("is-highlighted");
        binaryComplexityItem.classList.remove("is-highlighted");
        return;
    }

    const linMs = Number(activeRow.linear.execution_time_ms);
    const binMs = Number(activeRow.binary.execution_time_ms);
    const linCmp = activeRow.linear.comparisons;
    const binCmp = activeRow.binary.comparisons;

    linearLiveMeta.textContent = `n=${formatNumber(activeRow.size)} · ${formatNumber(linCmp)} cmp · ${formatMs(linMs)}`;
    binaryLiveMeta.textContent = `n=${formatNumber(activeRow.size)} · ${formatNumber(binCmp)} cmp · ${formatMs(binMs)}`;

    const fasterAlgo = linMs <= binMs ? "Linear Search" : "Binary Search";
    const ratio =
        Math.min(linMs, binMs) > 0
            ? (Math.max(linMs, binMs) / Math.min(linMs, binMs)).toFixed(2)
            : null;

    linearComplexityItem.classList.toggle("is-highlighted", linMs < binMs);
    binaryComplexityItem.classList.toggle("is-highlighted", binMs <= linMs);

    complexityNote.textContent =
        `${profile.note} Pada n = ${formatNumber(activeRow.size)}, perbandingan turun dari ${formatNumber(linCmp)} (Linear) menjadi ${formatNumber(binCmp)} (Binary)` +
        (ratio ? `, dengan ${fasterAlgo} ${ratio}x lebih cepat pada pengujian ini.` : ".");
}

function renderBenchmarkTable(results) {
    benchmarkTbody.innerHTML = "";

    results.forEach((row) => {
        const tr = document.createElement("tr");
        tr.dataset.size = String(row.size);

        if (row.size === selectedSize) {
            tr.classList.add("is-active-row");
        }

        const linMs = Number(row.linear.execution_time_ms);
        const binMs = Number(row.binary.execution_time_ms);
        const cmpRatio =
            row.binary.comparisons > 0
                ? `${(row.linear.comparisons / row.binary.comparisons).toFixed(1)}x fewer cmp`
                : row.status;

        tr.innerHTML = `
            <td><strong>${formatNumber(row.size)}</strong></td>
            <td>${row.scenario}</td>
            <td>
                ${formatMs(linMs)}
                <span class="table-cell-sub">${formatNumber(row.linear.comparisons)} comparisons</span>
            </td>
            <td>
                ${formatMs(binMs)}
                <span class="table-cell-sub">${formatNumber(row.binary.comparisons)} comparisons</span>
            </td>
            <td>
                <span class="status-pill is-done">${row.status || "Done"}</span>
                <span class="table-cell-sub">${cmpRatio}</span>
            </td>
        `;

        tr.addEventListener("click", () => {
            selectActiveSize(row.size);
        });

        benchmarkTbody.appendChild(tr);
    });
}

function renderBenchmarkChart(results, scenarioLabel) {
    const colors = getLegendColors();

    chartGrid.hidden = true;
    chartEmptyMessage.hidden = true;
    chartXLabels.hidden = true;
    chartCanvas.hidden = false;

    chartSubtitle.textContent = `Running time (${scenarioLabel}) berdasarkan ukuran input`;

    const width = 620;
    const height = 250;
    const pad = { top: 26, right: 24, bottom: 34, left: 64 };
    const plotW = width - pad.left - pad.right;
    const plotH = height - pad.top - pad.bottom;

    const allValues = results.flatMap((r) => [
        Number(r.linear.execution_time_ms) || 0,
        Number(r.binary.execution_time_ms) || 0
    ]);

    const rawMax = Math.max(...allValues, 0.001);
    const maxY = rawMax * 1.18;

    const getX = (index) => {
        if (results.length <= 1) return pad.left + plotW / 2;
        return pad.left + (index / (results.length - 1)) * plotW;
    };

    const getY = (val) => pad.top + plotH - (val / maxY) * plotH;

    const gridLines = 4;
    let gridSvg = "";

    for (let i = 0; i <= gridLines; i++) {
        const y = pad.top + (plotH / gridLines) * i;
        const tickVal = maxY * (1 - i / gridLines);
        const label = tickVal < 0.1 ? `${tickVal.toFixed(3)}` : `${tickVal.toFixed(2)}`;

        gridSvg += `
            <line x1="${pad.left}" y1="${y}" x2="${width - pad.right}" y2="${y}"
                  stroke="rgba(255,255,255,0.10)" stroke-dasharray="4 4" />
            <text x="${pad.left - 10}" y="${y + 4}" text-anchor="end"
                  fill="rgba(255,255,255,0.58)" font-size="11" font-family="DM Sans, sans-serif">
                ${label} ms
            </text>
        `;
    }

    const linearPoints = results.map((r, i) => ({
        x: getX(i),
        y: getY(Number(r.linear.execution_time_ms) || 0),
        row: r
    }));

    const binaryPoints = results.map((r, i) => ({
        x: getX(i),
        y: getY(Number(r.binary.execution_time_ms) || 0),
        row: r
    }));

    const toPolyline = (pts) => pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");

    const toAreaPath = (pts) => {
        const baseY = pad.top + plotH;
        const linePart = pts.map((p) => `L ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ");
        return `M ${pts[0].x.toFixed(1)} ${baseY} ${linePart} L ${pts[pts.length - 1].x.toFixed(1)} ${baseY} Z`;
    };

    const activeIdx = Math.max(
        0,
        results.findIndex((r) => r.size === selectedSize)
    );
    const activeX = getX(activeIdx);

    const xLabelsSvg = results
        .map((r, i) => {
            const isSelected = r.size === selectedSize;
            return `
                <text x="${getX(i)}" y="${height - 8}" text-anchor="middle"
                      fill="${isSelected ? "#ffffff" : "rgba(255,255,255,0.62)"}"
                      font-weight="${isSelected ? "700" : "500"}"
                      font-size="11" font-family="DM Sans, sans-serif">
                    ${formatNumber(r.size)}
                </text>
            `;
        })
        .join("");

    const dotsSvg = results
        .map((r, i) => {
            const lp = linearPoints[i];
            const bp = binaryPoints[i];
            const isSelected = r.size === selectedSize;
            const radius = isSelected ? 6 : 4.5;

            return `
                <g class="chart-group" data-size="${r.size}">
                    <circle class="chart-point" cx="${lp.x}" cy="${lp.y}" r="${radius}"
                            fill="${colors.linear}" stroke="#090a0e" stroke-width="2"
                            data-size="${r.size}" />
                    <circle class="chart-point" cx="${bp.x}" cy="${bp.y}" r="${radius}"
                            fill="${colors.binary}" stroke="#090a0e" stroke-width="2"
                            data-size="${r.size}" />
                </g>
            `;
        })
        .join("");

    const activeRow = results[activeIdx];

    chartCanvas.innerHTML = `
        <div class="chart-tooltip" id="chart-tooltip">
            <strong>n = ${formatNumber(activeRow.size)} · ${activeRow.scenario}</strong>
            <div>Linear: ${formatMs(activeRow.linear.execution_time_ms)} (${formatNumber(activeRow.linear.comparisons)} cmp)</div>
            <div>Binary: ${formatMs(activeRow.binary.execution_time_ms)} (${formatNumber(activeRow.binary.comparisons)} cmp)</div>
        </div>
        <svg class="chart-svg" viewBox="0 0 ${width} ${height}" role="img" aria-label="Execution Time Comparison Chart">
            <defs>
                <linearGradient id="linearAreaGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stop-color="${colors.linear}" stop-opacity="0.24" />
                    <stop offset="100%" stop-color="${colors.linear}" stop-opacity="0.01" />
                </linearGradient>
                <linearGradient id="binaryAreaGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stop-color="${colors.binary}" stop-opacity="0.22" />
                    <stop offset="100%" stop-color="${colors.binary}" stop-opacity="0.01" />
                </linearGradient>
            </defs>

            ${gridSvg}

            <line x1="${activeX}" y1="${pad.top}" x2="${activeX}" y2="${pad.top + plotH}"
                  stroke="rgba(255,255,255,0.22)" stroke-width="1.5" stroke-dasharray="3 3" />

            <path d="${toAreaPath(linearPoints)}" fill="url(#linearAreaGrad)" />
            <path d="${toAreaPath(binaryPoints)}" fill="url(#binaryAreaGrad)" />

            <polyline fill="none" stroke="${colors.linear}" stroke-width="2.5"
                      stroke-linecap="round" stroke-linejoin="round"
                      points="${toPolyline(linearPoints)}" />

            <polyline fill="none" stroke="${colors.binary}" stroke-width="2.5"
                      stroke-linecap="round" stroke-linejoin="round"
                      points="${toPolyline(binaryPoints)}" />

            ${dotsSvg}
            ${xLabelsSvg}
        </svg>
    `;

    chartCanvas.querySelectorAll(".chart-point").forEach((point) => {
        point.addEventListener("mouseenter", () => {
            const size = Number(point.dataset.size);
            const row = results.find((r) => r.size === size);
            const tooltip = document.getElementById("chart-tooltip");
            if (row && tooltip) {
                tooltip.innerHTML = `
                    <strong>n = ${formatNumber(row.size)} · ${row.scenario}</strong>
                    <div>Linear: ${formatMs(row.linear.execution_time_ms)} (${formatNumber(row.linear.comparisons)} cmp)</div>
                    <div>Binary: ${formatMs(row.binary.execution_time_ms)} (${formatNumber(row.binary.comparisons)} cmp)</div>
                `;
            }
        });

        point.addEventListener("click", () => {
            selectActiveSize(Number(point.dataset.size));
        });
    });
}

function selectActiveSize(size) {
    selectedSize = size;

    sizeChips.forEach((chip) => {
        chip.classList.toggle("active", Number(chip.dataset.size) === size);
    });

    if (!latestBenchmarkData) {
        return;
    }

    const activeRow =
        latestBenchmarkData.results.find((r) => r.size === size) ||
        latestBenchmarkData.results[0];

    renderBenchmarkTable(latestBenchmarkData.results);
    renderBenchmarkChart(
        latestBenchmarkData.results,
        latestBenchmarkData.scenario_label
    );
    updateComplexityCard(latestBenchmarkData.scenario, activeRow);

    if (activeRow) {
        benchmarkNote.textContent =
            `Fokus n = ${formatNumber(activeRow.size)} (${activeRow.scenario}) — ` +
            `Linear: ${formatMs(activeRow.linear.execution_time_ms)} (${formatNumber(activeRow.linear.comparisons)} cmp) | ` +
            `Binary: ${formatMs(activeRow.binary.execution_time_ms)} (${formatNumber(activeRow.binary.comparisons)} cmp).`;
    }
}

sizeChips.forEach((chip) => {
    chip.addEventListener("click", () => {
        const size = Number(chip.dataset.size);
        selectActiveSize(size);
    });
});

scenarioSelect.addEventListener("change", () => {
    const scenarioKey = scenarioSelect.value;
    const matchingRow =
        latestBenchmarkData && latestBenchmarkData.scenario === scenarioKey
            ? latestBenchmarkData.results.find((r) => r.size === selectedSize)
            : null;

    updateComplexityCard(scenarioKey, matchingRow);
});

async function runBenchmark() {
    const scenario = scenarioSelect.value;

    try {
        benchmarkButton.disabled = true;
        benchmarkButton.textContent = "Running...";
        benchmarkStatusBadge.textContent = "RUNNING";
        benchmarkNote.textContent = `Menjalankan benchmark (${scenarioSelect.options[scenarioSelect.selectedIndex].text}) untuk n = 100 s.d. 1,000...`;

        const response = await fetch("/api/benchmark", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                scenario,
                sizes: BENCHMARK_SIZES
            })
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || "Benchmark gagal dijalankan.");
        }

        latestBenchmarkData = data;
        benchmarkStatusBadge.textContent = "COMPLETED";

        if (data.dataset_size) {
            const heroCount = document.getElementById("hero-dataset-count");
            if (heroCount) {
                heroCount.textContent = `${formatNumber(data.dataset_size)}`;
            }
        }

        selectActiveSize(selectedSize);
    } catch (error) {
        benchmarkStatusBadge.textContent = "ERROR";
        benchmarkNote.textContent = `Gagal menjalankan benchmark: ${error.message}`;
    } finally {
        benchmarkButton.disabled = false;
        benchmarkButton.textContent = "Run benchmark →";
    }
}

benchmarkButton.addEventListener("click", runBenchmark);

updateComplexityCard(scenarioSelect.value, null);

const navLinks = [...document.querySelectorAll(".nav-link")];

const sections = ["search", "benchmark", "about"]
    .map((id) => document.getElementById(id))
    .filter((section) => section !== null);

if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
        (entries) => {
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
        },
        {
            rootMargin: "-20% 0px -65% 0px"
        }
    );

    sections.forEach((section) => observer.observe(section));
}