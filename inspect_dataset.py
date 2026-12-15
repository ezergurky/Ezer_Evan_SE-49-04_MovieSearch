import pandas as pd

file_path = "data/movies_metadata.csv"

# Membaca seluruh dataset
movies = pd.read_csv(
    file_path,
    low_memory=False
)

print("=== DATASET INFORMATION ===")
print("Jumlah baris:", len(movies))
print("Jumlah kolom:", len(movies.columns))

print("\n=== ALL COLUMN NAMES ===")
print(movies.columns.tolist())

# Memilih kolom yang diperlukan CineFind
required_columns = [
    "id",
    "title",
    "genres",
    "popularity",
    "release_date"
]

# Memastikan seluruh kolom tersedia
missing_columns = [
    column for column in required_columns
    if column not in movies.columns
]

if missing_columns:
    raise ValueError(
        f"Kolom tidak ditemukan: {missing_columns}"
    )

selected_movies = movies[required_columns].copy()

print("\n=== SELECTED DATA ===")
print(selected_movies.head())

print("\n=== MISSING VALUES ===")
print(selected_movies.isnull().sum())

print("\n=== DATA TYPES ===")
print(selected_movies.dtypes)