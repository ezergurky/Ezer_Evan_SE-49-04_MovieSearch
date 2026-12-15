#include <cctype>
#include <string>
#include <vector>

#include "../models/movie.h"

using namespace std;

void selectionSort(vector<Movie>& movies);

string normalizeTitle(const string& title) {
    string normalizedTitle;

    for (char character : title) {
        normalizedTitle += static_cast<char>(tolower(static_cast<unsigned char>(character)));
    }

    return normalizedTitle;
}

int binarySearch(
    vector<Movie>& movies,
    const string& title,
    int& comparisons,
    int left = 0,
    int right = -1,
    bool alreadySorted = false
) {
    if (!alreadySorted) {
        selectionSort(movies);
        right = static_cast<int>(movies.size()) - 1;
    }

    if (left > right) {
        return -1;
    }

    int middle = left + (right - left) / 2;
    string normalizedMovieTitle = normalizeTitle(movies[middle].title);
    string normalizedTarget = normalizeTitle(title);
    comparisons++;

    if (normalizedMovieTitle == normalizedTarget) {
        return middle;
    }

    if (normalizedMovieTitle < normalizedTarget) {
        return binarySearch(
            movies,
            title,
            comparisons,
            middle + 1,
            right,
            true
        );
    }

    return binarySearch(
        movies,
        title,
        comparisons,
        left,
        middle - 1,
        true
    );
}

