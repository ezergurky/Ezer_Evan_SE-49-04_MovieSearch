#include <algorithm>
#include <cctype>
#include <chrono>
#include <cmath>
#include <exception>
#include <iomanip>
#include <iostream>
#include <sstream>
#include <string>
#include <vector>

#include "algorithms/binary_search.h"
#include "algorithms/linear_search.h"
#include "data/csv_loader.h"

using namespace std;

string jsonEscape(const string& value) {
    ostringstream result;

    for (unsigned char character : value) {
        switch (character) {
            case '"': result << "\\\""; break;
            case '\\': result << "\\\\"; break;
            case '\n': result << "\\n"; break;
            case '\r': result << "\\r"; break;
            case '\t': result << "\\t"; break;
            default:
                if (character < 32) {
                    result << "\\u" << hex << setw(4) << setfill('0')
                           << static_cast<int>(character) << dec;
                } else {
                    result << character;
                }
        }
    }

    return result.str();
}

string toLowerString(const string& value) {
    string lowered;
    lowered.reserve(value.size());
    for (unsigned char ch : value) {
        lowered.push_back(static_cast<char>(tolower(ch)));
    }
    return lowered;
}

void printError(const string& message) {
    cout << "{\"success\":false,\"message\":\""
         << jsonEscape(message) << "\"}" << endl;
}

void printMovie(const Movie* movie) {
    if (movie == nullptr) {
        cout << "null";
        return;
    }

    cout << "{";
    cout << "\"id\":\"" << jsonEscape(movie->id) << "\",";
    cout << "\"title\":\"" << jsonEscape(movie->title) << "\",";
    cout << "\"genres\":[";

    for (size_t i = 0; i < movie->genres.size(); i++) {
        cout << "\"" << jsonEscape(movie->genres[i]) << "\"";
        if (i + 1 < movie->genres.size()) cout << ",";
    }

    cout << "],\"popularity\":";
    if (movie->hasPopularity) cout << movie->popularity;
    else cout << "null";

    cout << ",\"release_date\":";
    if (movie->hasReleaseDate) cout << "\"" << jsonEscape(movie->releaseDate) << "\"";
    else cout << "null";

    cout << ",\"poster_path\":\"" << jsonEscape(movie->posterPath) << "\"}";
}

vector<size_t> parseSizes(const string& rawSizes) {
    vector<size_t> sizes;
    stringstream ss(rawSizes);
    string token;

    while (getline(ss, token, ',')) {
        try {
            long long parsed = stoll(token);
            if (parsed > 0) {
                sizes.push_back(static_cast<size_t>(parsed));
            }
        } catch (const exception&) {
            continue;
        }
    }

    if (sizes.empty()) {
        sizes = {100, 200, 400, 600, 800, 1000};
    }

    return sizes;
}

struct BenchmarkMetric {
    double executionTimeMs;
    double comparisons;
};

BenchmarkMetric measureStrategy(
    SearchStrategy& strategy,
    const vector<Movie>& subset,
    const vector<string>& targets,
    int repeats
) {
    double totalTimeMs = 0.0;
    double totalComparisons = 0.0;
    int totalRuns = 0;

    for (int r = 0; r < repeats; r++) {
        for (const string& target : targets) {
            vector<Movie> workingSubset = subset;
            string currentTarget = target;

            auto start = chrono::high_resolution_clock::now();
            SearchResult res = strategy.search(workingSubset, currentTarget);
            auto finish = chrono::high_resolution_clock::now();

            totalTimeMs += chrono::duration<double, milli>(finish - start).count();
            totalComparisons += static_cast<double>(res.comparisons);
            totalRuns++;
        }
    }

    if (totalRuns == 0) {
        return {0.0, 0.0};
    }

    return {
        totalTimeMs / totalRuns,
        totalComparisons / totalRuns
    };
}

int runBenchmarkMode(const vector<Movie>& movies, const string& rawScenario, const vector<size_t>& sizes) {
    if (movies.empty()) {
        printError("Dataset film kosong.");
        return 1;
    }

    string scenario = toLowerString(rawScenario);
    string scenarioLabel;
    string linearBigO;
    string binaryBigO;
    string complexitySummary;

    if (scenario == "best" || scenario == "best case") {
        scenario = "best";
        scenarioLabel = "Best case";
        linearBigO = "O(1)";
        binaryBigO = "O(1)";
        complexitySummary = "Pada best case, Linear Search menemukan elemen di indeks pertama dan Binary Search langsung menemukan target di titik tengah data terurut.";
    } else if (scenario == "worst" || scenario == "worst case") {
        scenario = "worst";
        scenarioLabel = "Worst case";
        linearBigO = "O(n)";
        binaryBigO = "O(log n)";
        complexitySummary = "Pada worst case (judul tidak ditemukan), Linear Search memeriksa seluruh n data sedangkan Binary Search hanya memerlukan sekitar log2(n) langkah perbandingan.";
    } else {
        scenario = "average";
        scenarioLabel = "Average case";
        linearBigO = "O(n)";
        binaryBigO = "O(log n)";
        complexitySummary = "Pada average case, Linear Search rata-rata memeriksa n/2 data, sedangkan Binary Search membagi ruang pencarian menjadi dua di setiap langkah.";
    }

    LinearSearch linearSearch;
    BinarySearch binarySearch;

    cout << fixed << setprecision(6);
    cout << "{\"success\":true,";
    cout << "\"scenario\":\"" << scenario << "\",";
    cout << "\"scenario_label\":\"" << jsonEscape(scenarioLabel) << "\",";
    cout << "\"dataset_size\":" << movies.size() << ",";
    cout << "\"complexity\":{";
    cout << "\"linear\":{\"big_o\":\"" << linearBigO << "\",\"type\":\"Iterative\"},";
    cout << "\"binary\":{\"big_o\":\"" << binaryBigO << "\",\"type\":\"Recursive\"},";
    cout << "\"note\":\"" << jsonEscape(complexitySummary) << "\"";
    cout << "},\"results\":[";

    for (size_t idx = 0; idx < sizes.size(); idx++) {
        size_t n = min(sizes[idx], movies.size());
        vector<Movie> subset(movies.begin(), movies.begin() + n);

        vector<string> linearTargets;
        vector<string> binaryTargets;
        int repeats = 15;

        if (scenario == "best") {
            linearTargets.push_back(subset.front().title);

            vector<string> sortedTitles;
            sortedTitles.reserve(n);
            for (const Movie& m : subset) {
                sortedTitles.push_back(m.title);
            }
            sort(sortedTitles.begin(), sortedTitles.end(), [](const string& a, const string& b) {
                return toLowerString(a) < toLowerString(b);
            });
            binaryTargets.push_back(sortedTitles[(n - 1) / 2]);
        } else if (scenario == "worst") {
            string missingTitle = "__CINEFIND_BENCHMARK_NOT_FOUND__";
            linearTargets.push_back(missingTitle);
            binaryTargets.push_back(missingTitle);
        } else {
            repeats = 4;
            vector<double> fractions = {0.10, 0.30, 0.50, 0.70, 0.90};
            for (double frac : fractions) {
                size_t pos = min(n - 1, static_cast<size_t>(frac * static_cast<double>(n)));
                linearTargets.push_back(subset[pos].title);
                binaryTargets.push_back(subset[pos].title);
            }
        }

        BenchmarkMetric linearMetric = measureStrategy(linearSearch, subset, linearTargets, repeats);
        BenchmarkMetric binaryMetric = measureStrategy(binarySearch, subset, binaryTargets, repeats);

        cout << "{";
        cout << "\"size\":" << n << ",";
        cout << "\"scenario\":\"" << jsonEscape(scenarioLabel) << "\",";
        cout << "\"linear\":{";
        cout << "\"execution_time_ms\":" << linearMetric.executionTimeMs << ",";
        cout << "\"comparisons\":" << static_cast<long long>(llround(linearMetric.comparisons));
        cout << "},";
        cout << "\"binary\":{";
        cout << "\"execution_time_ms\":" << binaryMetric.executionTimeMs << ",";
        cout << "\"comparisons\":" << static_cast<long long>(llround(binaryMetric.comparisons));
        cout << "},";
        cout << "\"status\":\"Completed\"";
        cout << "}";

        if (idx + 1 < sizes.size()) {
            cout << ",";
        }
    }

    cout << "]}" << endl;
    return 0;
}

int main(int argc, char* argv[]) {
    if (argc < 3) {
        printError("Parameter tidak lengkap.");
        return 1;
    }

    string firstArg = argv[1];
    vector<Movie> movies;

    if (!loadMovies("data/movies_metadata.csv", movies)) {
        printError("Gagal membaca dataset film.");
        return 1;
    }

    if (firstArg == "--benchmark") {
        string scenario = argv[2];
        vector<size_t> sizes = (argc >= 4)
            ? parseSizes(argv[3])
            : vector<size_t>{100, 200, 400, 600, 800, 1000};

        return runBenchmarkMode(movies, scenario, sizes);
    }

    string target = firstArg;
    string algorithm = argv[2];

    LinearSearch linearSearch;
    BinarySearch binarySearch;
    SearchStrategy* strategy = nullptr;
    string algorithmName;

    if (algorithm == "linear") {
        strategy = &linearSearch;
        algorithmName = "Linear Search";
    } else if (algorithm == "binary") {
        strategy = &binarySearch;
        algorithmName = "Binary Search";
    } else {
        printError("Algoritma tidak dikenal.");
        return 1;
    }

    auto start = chrono::high_resolution_clock::now();
    SearchResult result = strategy->search(movies, target);
    auto finish = chrono::high_resolution_clock::now();

    double executionTime = chrono::duration<double, milli>(finish - start).count();

    cout << fixed << setprecision(6);
    cout << "{\"success\":true,\"movie\":";
    printMovie(result.movie);
    cout << ",\"metrics\":{";
    cout << "\"algorithm\":\"" << algorithmName << "\",";
    cout << "\"comparisons\":" << result.comparisons << ",";
    cout << "\"execution_time_ms\":" << executionTime;
    cout << "}}" << endl;

    return 0;
}