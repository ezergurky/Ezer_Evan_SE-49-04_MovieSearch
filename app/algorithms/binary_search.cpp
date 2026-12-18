#include "binary_search.h"

#include <cctype>
#include <functional>
#include <string>

#include "merge_sort.h"

using namespace std;

string normalizeTitle(const string& title) {
    string normalizedTitle;

    for (char character : title) {
        normalizedTitle += static_cast<char>(
            tolower(static_cast<unsigned char>(character))
        );
    }

    return normalizedTitle;
}

SearchResult BinarySearch::search(
    vector<Movie>& movies,
    const string& target
) const {
    SearchResult result;
    result.movie = nullptr;
    result.comparisons = 0;

    if (target.empty() || movies.empty()) {
        return result;
    }

    mergeSort(movies);

    string normalizedTarget = normalizeTitle(target);

    function<const Movie*(int, int)> searchRecursively =
        [&](int left, int right) -> const Movie* {
            if (left > right) {
                return nullptr;
            }

            int middle = left + (right - left) / 2;
            string currentTitle = normalizeTitle(movies[middle].title);
            result.comparisons++;

            if (currentTitle == normalizedTarget) {
                return &movies[middle];
            }

            if (currentTitle < normalizedTarget) {
                return searchRecursively(middle + 1, right);
            }

            return searchRecursively(left, middle - 1);
        };

    result.movie = searchRecursively(
        0,
        static_cast<int>(movies.size()) - 1
    );

    return result;
}
