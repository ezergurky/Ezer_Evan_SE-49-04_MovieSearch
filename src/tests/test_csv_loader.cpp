
#include <iostream>
#include <vector>

#include "data/csv_loader.h"

using namespace std;

int main() {

    vector<Movie> movies;

    // Membaca dataset Kaggle
    bool success = loadMovies("data/movies_metadata.csv", movies);

    cout << "===== CSV LOADER TEST =====" << endl;

    if (!success) {
        cout << "Gagal membaca dataset." << endl;
        return 1;
    }

    cout << "Dataset berhasil dibaca." << endl;
    cout << "Total Movies: " << movies.size() << endl;

    cout << endl;
    cout << "===== SAMPLE DATA =====" << endl;

    // Menampilkan maksimal 5 film pertama
    for (size_t i = 0; i < 5 && i < movies.size(); i++) {

        cout << endl;
        cout << "Movie " << i + 1 << endl;
        cout << "ID: " << movies[i].id << endl;
        cout << "Title: " << movies[i].title << endl;

        cout << "Genres: ";

        for (size_t j = 0; j < movies[i].genres.size(); j++) {
            cout << movies[i].genres[j];

            if (j < movies[i].genres.size() - 1) {
                cout << ", ";
            }
        }

        cout << endl;
        cout << "Popularity: ";

        if (movies[i].hasPopularity) {
            cout << movies[i].popularity << endl;
        } else {
            cout << "Not Available" << endl;
        }

        cout << "Release Date: ";

        if (movies[i].hasReleaseDate) {
            cout << movies[i].releaseDate << endl;
        } else {
            cout << "Not Available" << endl;
        }

        cout << "Poster Path: ";

        if (!movies[i].posterPath.empty()) {
            cout << movies[i].posterPath << endl;
        } else {
            cout << "Not Available" << endl;
        }
    }

    return 0;
}
