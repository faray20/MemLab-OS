#ifndef REPLACEMENT_COMMON_H
#define REPLACEMENT_COMMON_H

#include "../common.h"
#include <algorithm>
#include <iomanip>
#include <limits>
#include <iostream>

using namespace std;

// One row of the simulation: the page referenced, frame contents after it,
// whether it was a hit, and which page was evicted (-1 if none).
struct ReplacementStep {
    int page;
    vector<int> frames;
    bool hit;
    int evicted;
};

struct ReplacementResult {
    vector<ReplacementStep> steps;
    int hits;
    int faults;
};

// Core algorithms: no input/output, used by both the menu and the API.
ReplacementResult fifoReplace(const vector<int>& refs, int frameCount);
ReplacementResult lruReplace(const vector<int>& refs, int frameCount);
ReplacementResult optimalReplace(const vector<int>& refs, int frameCount);
ReplacementResult clockReplace(const vector<int>& refs, int frameCount);

inline bool readReplacementInput(
    vector<int>& refs,
    int& frameCount) {

    int n;

    cout << "Enter number of frames: ";

    if (!(cin >> frameCount) || frameCount <= 0) {
        cout << "Invalid frame count.\n";
        return false;
    }

    cout << "Enter length of reference string: ";

    if (!(cin >> n) || n <= 0) {
        cout << "Invalid reference string length.\n";
        return false;
    }

    refs.resize(n);

    cout << "Enter " << n
              << " page numbers (non-negative integers):\n";

    for (int i = 0; i < n; i++) {

        if (!(cin >> refs[i]) || refs[i] < 0) {
            cout << "Invalid page number.\n";
            return false;
        }
    }

    return true;
}

inline void printReplacementStep(
    int page,
    const vector<int>& frames,
    bool hit) {

    cout << page << "\t";

    for (int f : frames) {

        if (f == -1)
            cout << "- ";
        else
            cout << f << " ";
    }

    cout << "\t" << (hit ? "HIT" : "FAULT") << "\n";
}

inline void printReplacementTotals(int hits, int faults) {

    cout << "\nTotal page hits: " << hits
              << "\nTotal page faults: " << faults << "\n";
}

inline void printReplacementResult(const ReplacementResult& result) {

    cout << "Page\tFrames\t\tResult\n";

    for (const auto& step : result.steps)
        printReplacementStep(step.page, step.frames, step.hit);

    printReplacementTotals(result.hits, result.faults);
}

#endif
