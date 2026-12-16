#include "replacement_common.h"

void runFIFO() {

    std::cout << "\n--- FIFO Page Replacement ---\n";

    std::vector<int> refs;
    int frameCount;

    if (!readReplacementInput(refs, frameCount))
        return;

    std::vector<int> frames(frameCount, -1);

    int next = 0;
    int hits = 0;
    int faults = 0;

    std::cout << "Page\tFrames\t\tResult\n";

    for (int page : refs) {

        bool hit = std::find(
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
