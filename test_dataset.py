
from services.movie_service import load_movies


# Memuat dataset
movies, summary = load_movies()


# Menampilkan ringkasan
print("=== CINEFIND DATASET SUMMARY ===")

print("Jumlah data awal :", summary["initial_count"])
print("Jumlah data valid:", summary["valid_count"])
print("Data dihapus     :", summary["removed_count"])

print("\n=== MISSING VALUES AFTER CLEANING ===")

print("Genres kosong     :", summary["missing_genres"])
print("Popularity kosong :", summary["missing_popularity"])
print("Release date kosong:", summary["missing_release_date"])


# Menampilkan lima film pertama
print("\n=== FIRST FIVE MOVIES ===")

for index, movie in enumerate(movies[:5], start=1):

    print(f"\nMovie {index}")
    print("ID         :", movie["id"])
    print("Title      :", movie["title"])
    print("Genres     :", movie["genres"])
    print("Popularity :", movie["popularity"])
    print("Release    :", movie["release_date"])


# Validasi struktur data
print("\n=== DATA VALIDATION ===")

assert len(movies) > 0

for movie in movies:
    assert isinstance(movie["id"], str)
    assert isinstance(movie["title"], str)
    assert movie["title"] != ""
    assert isinstance(movie["genres"], list)

    assert (
        movie["popularity"] is None
        or isinstance(movie["popularity"], float)
    )

print("Semua pemeriksaan struktur data berhasil!")
