#ifndef ALLOCATION_COMMON_H
#define ALLOCATION_COMMON_H

#include "../common.h"
#include <algorithm>
#include <iomanip>

inline bool readPositiveInt(const std::string& prompt, int& value) {
    std::cout << prompt;

    if (!(std::cin >> value) || value <= 0) {
        std::cout << "Invalid input. Enter a positive integer.\n";
        return false;
    }

    return true;
}

inline void printAllocationSummary(
    const std::vector<AllocationResult>& results,
    const std::vector<int>& holes) {

    std::cout << "\nProcess\tRequest\tBlock\tAllocated\tRemaining\n";

    for (const auto& r : results) {
        std::cout << "P" << r.processId << "\t"
                  << r.requested << "\t";

        if (r.blockIndex == -1) {
            std::cout << "Not allocated\t0\t-\n";
        }
        else {
            std::cout << r.blockIndex + 1 << "\t"
                      << r.allocated << "\t\t"
                      << r.remaining << "\n";
        }
    }

    int totalFree = 0;
    int largestHole = 0;

    for (int h : holes) {
        totalFree += h;
        largestHole = std::max(largestHole, h);
    }

    std::cout << "\nTotal free memory: " << totalFree << "\n";
    std::cout << "Largest free block: " << largestHole << "\n";

    std::cout << "External fragmentation indicator "
              << "(free memory - largest block): "
              << totalFree - largestHole << "\n";
}

inline bool getAllocationInput(
    std::vector<int>& holes,
    std::vector<int>& processes) {

    int blockCount, processCount;

    if (!readPositiveInt(
        "Enter number of free memory blocks: ", blockCount))
        return false;

    holes.resize(blockCount);

    for (int i = 0; i < blockCount; i++) {
        if (!readPositiveInt(
            "Enter size of free block " + std::to_string(i + 1) + ": ",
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
            std::to_string(i + 1) + ": ",
            processes[i]))
            return false;
    }

    return true;
}

#endif