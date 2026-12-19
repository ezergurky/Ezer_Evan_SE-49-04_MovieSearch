
#include "csv_loader.h"

#include <iostream>
#include <fstream>
#include <sstream>
#include <map>
#include <cstdlib>

using namespace std;

vector<string> splitCSV(const string& line) {
    vector<string> columns;
    string value;
    bool insideQuotes = false;

    for (size_t i = 0; i < line.length(); i++) {
        char c = line[i];

        if (c == '"') {
            if (insideQuotes && i + 1 < line.length()
                && line[i + 1] == '"') {
                value += '"';
                i++;
            } else {
                insideQuotes = !insideQuotes;
            }
        }
        else if (c == ',' && !insideQuotes) {
            columns.push_back(value);
            value.clear();
        }
        else {
            value += c;
        }
    }

    columns.push_back(value);

    return columns;
}


vector<string> getGenres(const string& genreData) {
    vector<string> genres;

    size_t position = 0;

    while (true) {
        size_t namePosition = genreData.find("'name'", position);

        if (namePosition == string::npos) {
            break;
        }

        size_t start = genreData.find('\'', namePosition + 6);

        if (start == string::npos) {
            break;
        }

        size_t end = genreData.find('\'', start + 1);

        if (end == string::npos) {
            break;
        }

        genres.push_back(
            genreData.substr(start + 1, end - start - 1)
        );

        position = end + 1;
    }

    return genres;
}


bool loadMovies(
    const string& filename,
    vector<Movie>& movies
) {
    ifstream file(filename.c_str());

    if (!file.is_open()) {
        cerr << "Gagal membuka file: " << filename << endl;
        return false;
    }

    string line;

    if (!getline(file, line)) {
        file.close();
        return false;
    }

    vector<string> headers = splitCSV(line);

    map<string, int> columnIndex;

    for (size_t i = 0; i < headers.size(); i++) {
        columnIndex[headers[i]] = static_cast<int>(i);
    }

    if (columnIndex.find("id") == columnIndex.end() ||
        columnIndex.find("title") == columnIndex.end() ||
        columnIndex.find("genres") == columnIndex.end() ||
        columnIndex.find("popularity") == columnIndex.end() ||
        columnIndex.find("release_date") == columnIndex.end()) {

        cerr << "Kolom dataset tidak lengkap." << endl;
        file.close();
        return false;
    }

    int idIndex = columnIndex["id"];
    int titleIndex = columnIndex["title"];
    int genresIndex = columnIndex["genres"];
    int popularityIndex = columnIndex["popularity"];
    int releaseIndex = columnIndex["release_date"];
    int posterIndex = -1;

    map<string, int>::const_iterator posterColumn = columnIndex.find("poster_path");

    if (posterColumn != columnIndex.end()) {
        posterIndex = posterColumn->second;
    }

    while (getline(file, line)) {
        vector<string> columns = splitCSV(line);

        int requiredIndex = idIndex;

        if (titleIndex > requiredIndex) requiredIndex = titleIndex;
        if (genresIndex > requiredIndex) requiredIndex = genresIndex;
        if (popularityIndex > requiredIndex) requiredIndex = popularityIndex;
        if (releaseIndex > requiredIndex) requiredIndex = releaseIndex;

        if (static_cast<int>(columns.size()) <= requiredIndex) {
            continue;
        }

        Movie movie;

        movie.id = columns[idIndex];
        movie.title = columns[titleIndex];
        movie.genres = getGenres(columns[genresIndex]);

        movie.popularity = 0;
        movie.hasPopularity = false;
        movie.posterPath = "";

        if (posterIndex >= 0 && static_cast<size_t>(posterIndex) < columns.size()) {
            movie.posterPath = columns[posterIndex];
        }

        if (!columns[popularityIndex].empty()) {
            try {
                movie.popularity = stod(columns[popularityIndex]);
                movie.hasPopularity = true;
            }
            catch (...) {
                movie.hasPopularity = false;
            }
        }

        movie.releaseDate = columns[releaseIndex];
        movie.hasReleaseDate = !movie.releaseDate.empty();

        if (!movie.title.empty()) {
            movies.push_back(movie);
        }
    }

    file.close();

    return true;
}
