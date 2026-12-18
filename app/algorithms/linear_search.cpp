#include "linear_search.h"

#include <cctype>

using namespace std;

namespace {

string normalizeLinearTitle(const string& title) {
    string result = title;

    for (size_t i = 0; i < result.length(); i++) {
        result[i] = static_cast<char>(tolower(static_cast<unsigned char>(result[i])));
    }

    return result;
}

}

SearchResult LinearSearch::search(
    vector<Movie>& movies,
    const string& target
) const {
    SearchResult result;
    result.movie = nullptr;
    result.comparisons = 0;

    string normalizedTarget = normalizeLinearTitle(target);

    if (normalizedTarget.empty()) {
        return result;
    }

    for (size_t i = 0; i < movies.size(); i++) {
        result.comparisons++;

        string currentTitle = normalizeLinearTitle(movies[i].title);

        if (currentTitle == normalizedTarget) {
            result.movie = &movies[i];
            return result;
        }
    }

    return result;
}
