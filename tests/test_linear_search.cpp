
#include <iostream>
#include <vector>
#include <string>

#include "models/movie.h"
#include "algorithms/linear_search.h"

using namespace std;

int main() {

    // Membuat data film untuk pengujian
    vector<Movie> movies = {
        {"862", "Toy Story", {"Animation", "Comedy"}, 21.9, true, "1995-10-30", true},
        {"8844", "Jumanji", {"Adventure", "Fantasy"}, 17.0, true, "1995-12-15", true},
        {"15602", "Grumpier Old Men", {"Comedy", "Romance"}, 11.7, true, "1995-12-22", true},
        {"31357", "Waiting to Exhale", {"Comedy", "Drama"}, 3.8, true, "1995-12-22", true}
    };

    // Membuat objek LinearSearch
    LinearSearch linearSearch;

    // Judul film yang ingin dicari
    string target = "Grumpier Old Men";

    // Melakukan pencarian
    SearchResult result = linearSearch.search(movies, target);

    // Menampilkan hasil pencarian
    cout << "===== LINEAR SEARCH TEST =====" << endl;
    cout << "Target: " << target << endl;

    if (result.movie != nullptr) {
        cout << "Status: FOUND" << endl;
        cout << "Movie ID: " << result.movie->id << endl;
        cout << "Movie Title: " << result.movie->title << endl;
    } else {
        cout << "Status: NOT FOUND" << endl;
    }

    cout << "Comparisons: " << result.comparisons << endl;

    return 0;
}
