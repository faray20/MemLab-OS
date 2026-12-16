#ifndef REPLACEMENT_COMMON_H
#define REPLACEMENT_COMMON_H

#include "../common.h"
#include <algorithm>
#include <iomanip>
#include <limits>
#include <iostream>

using namespace std;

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

#endif
