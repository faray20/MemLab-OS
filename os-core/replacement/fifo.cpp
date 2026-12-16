#include "replacement_common.h"
#include <iostream>

using namespace std;

void runFIFO() {

    cout << "\n--- FIFO Page Replacement ---\n";

    vector<int> refs;
    int frameCount;

    if (!readReplacementInput(refs, frameCount))
        return;

    vector<int> frames(frameCount, -1);

    int next = 0;
    int hits = 0;
    int faults = 0;

    cout << "Page\tFrames\t\tResult\n";

    for (int page : refs) {

        bool hit = find(
            frames.begin(),
            frames.end(),
            page
        ) != frames.end();

        if (hit) {
            ++hits;
        }
        else {

            ++faults;

            frames[next] = page;

            next = (next + 1) % frameCount;
        }

        printReplacementStep(page, frames, hit);
    }

    printReplacementTotals(hits, faults);
}
