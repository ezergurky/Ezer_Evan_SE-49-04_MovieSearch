#ifndef BINARY_SEARCH_H
#define BINARY_SEARCH_H

#include "search_strategy.h"

using namespace std;

class BinarySearch : public SearchStrategy {
public:
    SearchResult search(
        vector<Movie>& movies,
        const string& target
    ) const override;
};

#endif
