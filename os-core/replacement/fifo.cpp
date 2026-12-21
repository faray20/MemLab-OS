#include "replacement_common.h"
#include <iostream>

using namespace std;

ReplacementResult fifoReplace(const vector<int>& refs, int frameCount) {

    ReplacementResult result;
    result.hits = 0;
    result.faults = 0;

    vector<int> frames(frameCount, -1);

    int next = 0;

    for (int page : refs) {

        bool hit = find(
            frames.begin(),
            frames.end(),
            page
        ) != frames.end();

        int evicted = -1;

        if (hit) {
            ++result.hits;
        }
        else {

            ++result.faults;

            evicted = frames[next];
            frames[next] = page;

            next = (next + 1) % frameCount;
        }

        result.steps.push_back({page, frames, hit, evicted});
    }

    return result;
}

void runFIFO() {

    cout << "\n--- FIFO Page Replacement ---\n";

    vector<int> refs;
    int frameCount;

    if (!readReplacementInput(refs, frameCount))
        return;

    printReplacementResult(fifoReplace(refs, frameCount));
}
