#ifndef MOVIE_HPP
#define MOVIE_HPP

#include <string>
#include <vector>

using namespace std;

struct Movie {
    string id;
    string title;
    vector<string> genres;
    
    double popularity;
    bool hasPopularity;

    string release_date;
    bool hasReleaseDate;
};

#endif