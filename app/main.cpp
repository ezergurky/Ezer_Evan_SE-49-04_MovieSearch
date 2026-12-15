
#include <iostream>
#include <iomanip>
#include <vector>
#include <string>

#include "models/movie.hpp"
#include "data/movie_loader.hpp"


int main() {

    std::vector<Movie> movies;

    DatasetSummary summary;

    std::string errorMessage;

    // Membaca dataset
    bool success = loadMovies(
        "data/movies_metadata.csv",
        movies,
        summary,
        errorMessage
    );

    // Memeriksa keberhasilan
    if (!success) {

        std::cerr << "Gagal memuat dataset!\n";
        std::cerr << errorMessage << '\n';

        return 1;
    }

    // Menampilkan ringkasan
    std::cout << "====================================\n";
    std::cout << "       CINEFIND DATASET LOADER       \n";
    std::cout << "====================================\n\n";

    std::cout << "Total data awal      : "
              << summary.totalRows << '\n';

    std::cout << "Data valid           : "
              << summary.validRows << '\n';

    std::cout << "Data dihapus         : "
              << summary.removedRows << '\n';

    std::cout << "Baris tidak valid    : "
              << summary.malformedRows << '\n';

    std::cout << "Genre kosong         : "
              << summary.missingGenres << '\n';

    std::cout << "Popularity kosong    : "
              << summary.missingPopularity << '\n';

    std::cout << "Release date kosong  : "
              << summary.missingReleaseDate << '\n';


    // Menampilkan lima film pertama
    std::cout << "\n=== FIRST FIVE MOVIES ===\n";

    std::size_t limit = std::min(
        static_cast<std::size_t>(5),
        movies.size()
    );

    for (std::size_t i = 0; i < limit; i++) {

        const Movie& movie = movies[i];

        std::cout << "\nMovie " << i + 1 << '\n';

        std::cout << "ID         : "
                  << movie.id << '\n';

        std::cout << "Title      : "
                  << movie.title << '\n';

        std::cout << "Genres     : ";

        for (std::size_t j = 0; j < movie.genres.size(); j++) {

            std::cout << movie.genres[j];

            if (j + 1 < movie.genres.size()) {
                std::cout << ", ";
            }
        }

        std::cout << '\n';

        std::cout << "Popularity : ";

        if (movie.hasPopularity) {

            std::cout << std::fixed
                      << std::setprecision(6)
                      << movie.popularity;

        } else {

            std::cout << "Not Available";
        }

        std::cout << '\n';

        std::cout << "Release    : ";

        if (movie.hasReleaseDate) {

            std::cout << movie.release_date;

        } else {

            std::cout << "Not Available";
        }

        std::cout << '\n';
    }

    std::cout << "\nDataset successfully loaded!\n";

    return 0;
}
