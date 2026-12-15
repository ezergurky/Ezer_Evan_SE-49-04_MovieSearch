const searchForm = document.getElementById('search-form');
const searchInput = document.getElementById('movie-title');
const algorithmSelect = document.getElementById('algorithm');
const formNote = document.getElementById('form-note');

// UI-only interactions. Search logic and benchmark execution will be added later.
searchForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const title = searchInput.value.trim();

    if (!title) {
        formNote.textContent = 'Masukkan judul film terlebih dahulu.';
        searchInput.focus();
        return;
    }

    const algorithmName = algorithmSelect.value === 'linear'
        ? 'Linear Search (Iterative)'
        : 'Binary Search (Recursive)';

    formNote.textContent = `UI preview: permintaan pencarian “${title}” dengan ${algorithmName} siap dihubungkan ke backend.`;
    document.getElementById('result-empty').classList.add('hidden');
    document.getElementById('result-content').classList.remove('hidden');
    document.getElementById('preview-title').textContent = title;
    document.getElementById('preview-genre').textContent = 'Dataset result pending';
    document.getElementById('preview-year').textContent = 'Year —';
    document.getElementById('metric-algorithm').textContent = algorithmSelect.value === 'linear' ? 'Linear Search' : 'Binary Search';
    document.getElementById('metric-comparisons').textContent = '—';
    document.getElementById('metric-time').textContent = '—';
});

document.querySelectorAll('.size-chip').forEach((chip) => {
    chip.addEventListener('click', () => {
        document.querySelectorAll('.size-chip').forEach((item) => item.classList.remove('active'));
        chip.classList.add('active');
    });
});

document.getElementById('benchmark-button').addEventListener('click', () => {
    const scenario = document.getElementById('scenario').value;
    const activeSize = document.querySelector('.size-chip.active')?.textContent ?? '100';
    window.alert(`UI preview saja: konfigurasi benchmark ${scenario}, n = ${activeSize}. Algoritma benchmark belum diimplementasikan.`);
});

// Highlight the navigation item for the section currently in view.
const navLinks = [...document.querySelectorAll('.nav-link')];
const sections = ['search', 'benchmark', 'about'].map((id) => document.getElementById(id));
const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
        if (entry.isIntersecting) {
            navLinks.forEach((link) => {
                link.classList.toggle('active', link.getAttribute('href') === `#${entry.target.id}`);
            });
        }
    });
}, { rootMargin: '-20% 0px -65% 0px' });
sections.forEach((section) => observer.observe(section));
