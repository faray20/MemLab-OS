#ifndef ALLOCATION_COMMON_H
#define ALLOCATION_COMMON_H

#include "../common.h"
#include <algorithm>
#include <iomanip>
#include <iostream>

using namespace std;

// Core algorithms: no input/output, used by both the menu and the API.
// Each one allocates processes into holes and updates holes in place.
vector<AllocationResult> firstFit(vector<int>& holes, const vector<int>& processes);
vector<AllocationResult> bestFit(vector<int>& holes, const vector<int>& processes);
vector<AllocationResult> worstFit(vector<int>& holes, const vector<int>& processes);
vector<AllocationResult> nextFit(vector<int>& holes, const vector<int>& processes);

inline bool readPositiveInt(const string& prompt, int& value) {
    cout << prompt;

    if (!(cin >> value) || value <= 0) {
        cout << "Invalid input. Enter a positive integer.\n";
        return false;
    }

    return true;
}

inline void printAllocationSummary(
    const vector<AllocationResult>& results,
    const vector<int>& holes) {

    cout << "\nProcess\tRequest\tBlock\tAllocated\tRemaining\n";

    for (const auto& r : results) {
        cout << "P" << r.processId << "\t"
                  << r.requested << "\t";

        if (r.blockIndex == -1) {
            cout << "Not allocated\t0\t-\n";
        }
        else {
            cout << r.blockIndex + 1 << "\t"
                      << r.allocated << "\t\t"
                      << r.remaining << "\n";
        }
    }

    int totalFree = 0;
    int largestHole = 0;

    for (int h : holes) {
        totalFree += h;
        largestHole = max(largestHole, h);
    }

    cout << "\nTotal free memory: " << totalFree << "\n";
    cout << "Largest free block: " << largestHole << "\n";

    cout << "External fragmentation indicator "
              << "(free memory - largest block): "
              << totalFree - largestHole << "\n";
}

inline bool getAllocationInput(
    vector<int>& holes,
    vector<int>& processes) {

    int blockCount, processCount;

    if (!readPositiveInt(
        "Enter number of free memory blocks: ", blockCount))
        return false;

    holes.resize(blockCount);

    for (int i = 0; i < blockCount; i++) {
        if (!readPositiveInt(
            "Enter size of free block " + to_string(i + 1) + ": ",
            holes[i]))
            return false;
    }

    if (!readPositiveInt(
        "Enter number of processes: ", processCount))
        return false;

    processes.resize(processCount);

    for (int i = 0; i < processCount; i++) {
        if (!readPositiveInt(
            "Enter memory required by process " +
            to_string(i + 1) + ": ",
            processes[i]))
            return false;
    }

    return true;
}

#endif