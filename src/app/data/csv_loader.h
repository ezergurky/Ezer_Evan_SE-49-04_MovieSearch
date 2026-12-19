
#ifndef CSV_LOADER_H
#define CSV_LOADER_H

#include <string>
#include <vector>

#include "models/movie.h"

using namespace std;

bool loadMovies(
    const string& filename,
    vector<Movie>& movies
);

#endif
