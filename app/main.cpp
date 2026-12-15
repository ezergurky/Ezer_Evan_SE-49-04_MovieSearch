
#include <iostream>
#include <vector>
#include <string>
#include <sstream>
#include <iomanip>
#include <chrono>

#include "data/csv_loader.h"
#include "algorithms/linear_search.h"

using namespace std;

// Mengamankan karakter agar string bisa dimasukkan ke JSON.
string jsonEscape(const string& value) {

    ostringstream result;

    for (size_t i = 0; i < value.length(); i++) {

        unsigned char c = static_cast<unsigned char>(value[i]);

        switch (c) {
            case '"':
                result << "\\\"";
                break;

            case '\\':
                result << "\\\\";
                break;

            case '\n':
                result << "\\n";
                break;

            case '\r':
                result << "\\r";
                break;

            case '\t':
                result << "\\t";
                break;

            default:
                if (c < 32) {
                    result << "\\u"
                           << hex << setw(4) << setfill('0')
                           << static_cast<int>(c)
                           << dec;
                } else {
                    result << c;
                }
        }
    }

    return result.str();
}

// Mengirim pesan error dalam format JSON.
void printError(const string& message) {

    cout << "{\"success\":false,"
         << "\"message\":\"" << jsonEscape(message) << "\"}"
         << endl;
}

int main(int argc, char* argv[]) {

    // Memastikan argumen pencarian tersedia.
    if (argc < 3) {
        printError("Judul film dan algoritma harus diisi.");
        return 1;
    }

    string target = argv[1];
    string algorithm = argv[2];

    // Membaca dataset.
    vector<Movie> movies;

    if (!loadMovies("data/movies_metadata.csv", movies)) {
        printError("Gagal membaca dataset film.");
        return 1;
    }

    SearchResult result;

    string algorithmName;

    // Menentukan algoritma yang digunakan.
    if (algorithm == "linear") {

        LinearSearch linearSearch;

        // Menghitung waktu eksekusi algoritma saja.
        chrono::high_resolution_clock::time_point start =
            chrono::high_resolution_clock::now();

        result = linearSearch.search(movies, target);

        chrono::high_resolution_clock::time_point finish =
            chrono::high_resolution_clock::now();

        double executionTime =
            chrono::duration<double, milli>(finish - start).count();

        algorithmName = "Linear Search";

        // Mengirim hasil pencarian dalam JSON.
        cout << fixed << setprecision(6);

        cout << "{";
        cout << "\"success\":true,";
        cout << "\"movie\":";

        if (result.movie != nullptr) {

            const Movie& movie = *result.movie;

            cout << "{";

            cout << "\"id\":\""
                 << jsonEscape(movie.id) << "\",";

            cout << "\"title\":\""
                 << jsonEscape(movie.title) << "\",";

            cout << "\"genres\":[";

            for (size_t i = 0; i < movie.genres.size(); i++) {

                cout << "\""
                     << jsonEscape(movie.genres[i])
                     << "\"";

                if (i < movie.genres.size() - 1) {
                    cout << ",";
                }
            }

            cout << "],";

            cout << "\"popularity\":";

            if (movie.hasPopularity) {
                cout << movie.popularity;
            } else {
                cout << "null";
            }

            cout << ",";

            cout << "\"release_date\":";

            if (movie.hasReleaseDate) {
                cout << "\"" << jsonEscape(movie.releaseDate) << "\"";
            } else {
                cout << "null";
            }

            cout << ",";

            cout << "\"poster_path\":\""
                 << jsonEscape(movie.posterPath) << "\"";

            cout << "}";

        } else {
            cout << "null";
        }

        cout << ",";

        cout << "\"metrics\":{";

        cout << "\"algorithm\":\"" << algorithmName << "\",";
        cout << "\"comparisons\":" << result.comparisons << ",";
        cout << "\"execution_time_ms\":" << executionTime;

        cout << "}";

        cout << "}" << endl;

    } else {

        printError("Binary Search belum diimplementasikan.");
        return 0;
    }

    return 0;
}
