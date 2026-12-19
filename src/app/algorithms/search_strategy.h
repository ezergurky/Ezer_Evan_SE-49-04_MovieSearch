#ifndef SEARCH_STRATEGY_H
#define SEARCH_STRATEGY_H

#include <cstddef>
#include <string>
#include <vector>

#include "../models/movie.h"

using namespace std;

struct SearchResult {
    const Movie* movie;
    size_t comparisons;
};

class SearchStrategy {
public:
    virtual SearchResult search(
        vector<Movie>& movies,
        const string& target
    ) const = 0;

    virtual ~SearchStrategy() {}
};

#endif
