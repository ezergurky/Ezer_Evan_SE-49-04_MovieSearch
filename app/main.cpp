#include <chrono>
#include <iomanip>
#include <iostream>
#include <sstream>
#include <string>
#include <vector>

#include "algorithms/binary_search.h"
#include "algorithms/linear_search.h"
#include "data/csv_loader.h"

using namespace std;

string jsonEscape(const string& value) {
    ostringstream result;

    for (unsigned char character : value) {
        switch (character) {
            case '"': result << "\\\""; break;
            case '\\': result << "\\\\"; break;
            case '\n': result << "\\n"; break;
            case '\r': result << "\\r"; break;
            case '\t': result << "\\t"; break;
            default:
                if (character < 32) {
                    result << "\\u" << hex << setw(4) << setfill('0')
                           << static_cast<int>(character) << dec;
                } else {
                    result << character;
                }
        }
    }

    return result.str();
}

void printError(const string& message) {
    cout << "{\"success\":false,\"message\":\""
         << jsonEscape(message) << "\"}" << endl;
}

void printMovie(const Movie* movie) {
    if (movie == nullptr) {
        cout << "null";
        return;
    }

    cout << "{";
    cout << "\"id\":\"" << jsonEscape(movie->id) << "\",";
    cout << "\"title\":\"" << jsonEscape(movie->title) << "\",";
    cout << "\"genres\":[";

    for (size_t i = 0; i < movie->genres.size(); i++) {
        cout << "\"" << jsonEscape(movie->genres[i]) << "\"";
        if (i + 1 < movie->genres.size()) cout << ",";
    }

    cout << "],\"popularity\":";
    if (movie->hasPopularity) cout << movie->popularity;
    else cout << "null";

    cout << ",\"release_date\":";
    if (movie->hasReleaseDate) cout << "\"" << jsonEscape(movie->releaseDate) << "\"";
    else cout << "null";

    cout << ",\"poster_path\":\"" << jsonEscape(movie->posterPath) << "\"}";
}

int main(int argc, char* argv[]) {
    if (argc < 3) {
        printError("Judul film dan algoritma harus diisi.");
        return 1;
    }

    string target = argv[1];
    string algorithm = argv[2];
    vector<Movie> movies;

    if (!loadMovies("data/movies_metadata.csv", movies)) {
        printError("Gagal membaca dataset film.");
        return 1;
    }

    LinearSearch linearSearch;
    BinarySearch binarySearch;
    SearchStrategy* strategy = nullptr;
    string algorithmName;

    if (algorithm == "linear") {
        strategy = &linearSearch;
        algorithmName = "Linear Search";
    } else if (algorithm == "binary") {
        strategy = &binarySearch;
        algorithmName = "Binary Search";
    } else {
        printError("Algoritma tidak dikenal.");
        return 1;
    }

    chrono::high_resolution_clock::time_point start = chrono::high_resolution_clock::now();
    SearchResult result = strategy->search(movies, target);
    chrono::high_resolution_clock::time_point finish = chrono::high_resolution_clock::now();

    double executionTime = chrono::duration<double, milli>(finish - start).count();

    cout << fixed << setprecision(6);
    cout << "{\"success\":true,\"movie\":";
    printMovie(result.movie);
    cout << ",\"metrics\":{";
    cout << "\"algorithm\":\"" << algorithmName << "\",";
    cout << "\"comparisons\":" << result.comparisons << ",";
    cout << "\"execution_time_ms\":" << executionTime;
    cout << "}}" << endl;

    return 0;
}
