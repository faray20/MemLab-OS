#ifndef COMMON_H
#define COMMON_H

#include <iostream>
#include <vector>
#include <string>

struct AllocationResult {
    int processId;
    int requested;
    int blockIndex;
    int allocated;
    int remaining;
};

void runFirstFit();
void runBestFit();
void runWorstFit();
void runNextFit();
void runPaging();
void runFIFO();
void runLRU();
void runOptimal();
void runClock();

#endif