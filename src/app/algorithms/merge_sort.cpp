#include "merge_sort.h"

#include <string>
#include <vector>

using namespace std;

string normalizeTitle(const string& title);

namespace {

void mergeParts(
    vector<Movie>& movies,
    int left,
    int middle,
    int right
) {
    vector<Movie> temporary;
    int leftIndex = left;
    int rightIndex = middle + 1;

    while (leftIndex <= middle && rightIndex <= right) {
        if (normalizeTitle(movies[leftIndex].title)
            <= normalizeTitle(movies[rightIndex].title)) {
            temporary.push_back(movies[leftIndex]);
            leftIndex++;
        } else {
            temporary.push_back(movies[rightIndex]);
            rightIndex++;
        }
    }

    while (leftIndex <= middle) {
        temporary.push_back(movies[leftIndex]);
        leftIndex++;
    }

    while (rightIndex <= right) {
        temporary.push_back(movies[rightIndex]);
        rightIndex++;
    }

    for (int i = 0; i < static_cast<int>(temporary.size()); i++) {
        movies[left + i] = temporary[i];
    }
}

void mergeSortParts(vector<Movie>& movies, int left, int right) {
    if (left >= right) {
        return;
    }

    int middle = left + (right - left) / 2;

    mergeSortParts(movies, left, middle);
    mergeSortParts(movies, middle + 1, right);
    mergeParts(movies, left, middle, right);
}

}

void mergeSort(vector<Movie>& movies) {
    if (movies.size() < 2) {
        return;
    }

    mergeSortParts(movies, 0, static_cast<int>(movies.size()) - 1);
}
