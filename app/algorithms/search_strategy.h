#ifndef SEARCH_STRATEGY_H
#define SEARCH_STRATEGY_H

#include <vector>
#include <string>
#include <cstddef>

#include "models/movie.h"

struct SearchResult {
    const Movie* movie;
    size_t comparisons;
};

class SearchStrategy {
public:
    virtual SearchResult search(
        const vector<Movie>& movies,
        const string& target
    ) const = 0;

    virtual ~SearchStrategy() {}
};

#endif