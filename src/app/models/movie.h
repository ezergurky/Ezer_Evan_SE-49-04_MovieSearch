#ifndef MOVIE_H
#define MOVIE_H

#include <string>
#include <vector>

using namespace std;

struct Movie {
    string id;
    string title;
    vector<string> genres;
    double popularity;
    bool hasPopularity;
    string releaseDate;
    bool hasReleaseDate;
    string posterPath;
};

#endif