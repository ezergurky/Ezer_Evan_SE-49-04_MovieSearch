#include <cctype>
#include <string>
#include <vector>

#include "../models/movie.h"

using namespace std;

string normalizeTitleForSort(const string& title) {
    string normalizedTitle;

    for (char character : title) {
        normalizedTitle += static_cast<char>(tolower(static_cast<unsigned char>(character)));
    }

    return normalizedTitle;
}

void selectionSort(vector<Movie>& movies) {
    for (int i = 0; i < static_cast<int>(movies.size()) - 1; i++) {
        int smallestIndex = i;

        for (int j = i + 1; j < static_cast<int>(movies.size()); j++) {
            if (normalizeTitleForSort(movies[j].title) < normalizeTitleForSort(movies[smallestIndex].title)) {
                smallestIndex = j;
            }
        }

        if (smallestIndex != i) {
            Movie temporary = movies[i];
            movies[i] = movies[smallestIndex];
            movies[smallestIndex] = temporary;
        }
    }
}