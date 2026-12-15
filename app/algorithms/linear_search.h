#ifndef LINEAR_SEARCH_H
#define LINEAR_SEARCH_H

#include "search_strategy.h"

using namespace std;

class LinearSearch : public SearchStrategy {
public:
    SearchResult search(
        const vector<Movie>& movies,
        const string& target
    ) const override;
};

#endif