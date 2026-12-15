
#include "linear_search.h"

#include <cctype>
#include <string>

using namespace std;

// Mengubah judul menjadi huruf kecil
string normalizeTitle(const string& title) {
    string result = title;

    for (size_t i = 0; i < result.length(); i++) {
        result[i] = tolower(static_cast<unsigned char>(result[i]));
    }

    return result;
}

// Algoritma Linear Search
SearchResult LinearSearch::search(
    const vector<Movie>& movies,
    const string& target
) const {

    SearchResult result;
    result.movie = nullptr;
    result.comparisons = 0;

    string normalizedTarget = normalizeTitle(target);

    if (normalizedTarget.empty()) {
        return result;
    }

    for (size_t i = 0; i < movies.size(); i++) {

        result.comparisons++;

        string currentTitle = normalizeTitle(movies[i].title);

        if (currentTitle == normalizedTarget) {
            result.movie = &movies[i];
            return result;
        }
    }

    return result;
}
