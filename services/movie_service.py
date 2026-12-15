
import ast
from pathlib import Path

import pandas as pd


# Lokasi utama project
BASE_DIR = Path(__file__).resolve().parent.parent

# Lokasi dataset
DATASET_PATH = BASE_DIR / "data" / "movies_metadata.csv"

# Kolom yang digunakan CineFind
REQUIRED_COLUMNS = [
    "id",
    "title",
    "genres",
    "popularity",
    "release_date"
]


def parse_genres(value):
    """
    Mengubah genres dari string menjadi list nama genre.
    """

    if not isinstance(value, str) or not value.strip():
        return []

    try:
        genres_data = ast.literal_eval(value)
    except (ValueError, SyntaxError):
        return []

    if not isinstance(genres_data, list):
        return []

    result = []

    for genre in genres_data:
        if isinstance(genre, dict):
            name = genre.get("name")

            if isinstance(name, str) and name.strip():
                result.append(name.strip())

    return result


def load_movies():
    """
    Membaca dan membersihkan dataset film.
    """

    # Memastikan dataset tersedia
    if not DATASET_PATH.exists():
        raise FileNotFoundError(
            f"Dataset tidak ditemukan: {DATASET_PATH}"
        )

    # Membaca seluruh dataset
    df = pd.read_csv(
        DATASET_PATH,
        low_memory=False
    )

    # Memastikan kolom tersedia
    missing_columns = [
        column for column in REQUIRED_COLUMNS
        if column not in df.columns
    ]

    if missing_columns:
        raise ValueError(
            f"Kolom tidak ditemukan: {missing_columns}"
        )

    # Mengambil kolom yang dibutuhkan
    df = df[REQUIRED_COLUMNS].copy()

    initial_count = len(df)

    # Membersihkan kolom teks
    for column in ["id", "title", "genres", "release_date"]:
        df[column] = (
            df[column]
            .fillna("")
            .astype(str)
            .str.strip()
        )

    # Mengubah popularity menjadi angka
    df["popularity"] = pd.to_numeric(
        df["popularity"],
        errors="coerce"
    )

    # Menghapus film yang tidak memiliki judul
    df = df[df["title"] != ""].copy()

    # Mengubah genres menjadi list
    df["genres"] = df["genres"].apply(parse_genres)

    # Membentuk data menjadi list of dictionary
    movies = []

    for record in df.to_dict(orient="records"):

        popularity = record["popularity"]

        if pd.isna(popularity):
            popularity = None
        else:
            popularity = float(popularity)

        movie = {
            "id": record["id"],
            "title": record["title"],
            "genres": record["genres"],
            "popularity": popularity,
            "release_date": record["release_date"] or None
        }

        movies.append(movie)

    # Membuat ringkasan hasil cleaning
    summary = {
        "initial_count": initial_count,
        "valid_count": len(movies),
        "removed_count": initial_count - len(movies),

        "missing_popularity": sum(
            movie["popularity"] is None
            for movie in movies
        ),

        "missing_genres": sum(
            len(movie["genres"]) == 0
            for movie in movies
        ),

        "missing_release_date": sum(
            movie["release_date"] is None
            for movie in movies
        )
    }

    return movies, summary
