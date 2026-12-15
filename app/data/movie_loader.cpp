
#ifndef MOVIE_LOADER_HPP
#define MOVIE_LOADER_HPP

#include <string>
#include <vector>

#include "models/movie.h"

using namespace std;

struct DatasetSummary {
    size_t totalRows = 0;
    size_t validRows = 0;
    size_t removedRows = 0;

    size_t missingGenres = 0;
    size_t missingPopularity = 0;
    size_t missingReleaseDate = 0;

    size_t malformedRows = 0;
};

bool loadMovies(
    const string& filePath,
    vector<Movie>& movies,
    DatasetSummary& summary,
    string& errorMessage
);

#endif