#ifndef REPLACEMENT_COMMON_H
#define REPLACEMENT_COMMON_H

#include "../common.h"
#include <algorithm>
#include <iomanip>
#include <limits>

inline bool readReplacementInput(
    std::vector<int>& refs,
    int& frameCount) {

    int n;

    std::cout << "Enter number of frames: ";

    if (!(std::cin >> frameCount) || frameCount <= 0) {
        std::cout << "Invalid frame count.\n";
        return false;
    }

    std::cout << "Enter length of reference string: ";

    if (!(std::cin >> n) || n <= 0) {
        std::cout << "Invalid reference string length.\n";
        return false;
    }

    refs.resize(n);

    std::cout << "Enter " << n
              << " page numbers (non-negative integers):\n";

    for (int i = 0; i < n; i++) {

        if (!(std::cin >> refs[i]) || refs[i] < 0) {
            std::cout << "Invalid page number.\n";
            return false;
        }
    }

    return true;
}

inline void printReplacementStep(
    int page,
    const std::vector<int>& frames,
    bool hit) {

    std::cout << page << "\t";

    for (int f : frames) {

        if (f == -1)
            std::cout << "- ";
        else
            std::cout << f << " ";
    }

    std::cout << "\t" << (hit ? "HIT" : "FAULT") << "\n";
}

inline void printReplacementTotals(int hits, int faults) {

    std::cout << "\nTotal page hits: " << hits
              << "\nTotal page faults: " << faults << "\n";
}

#endif
