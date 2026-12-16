#include "replacement_common.h"
#include <iostream>

using namespace std;

void runClock() {

    cout << "\n--- Clock Page Replacement ---\n";

    vector<int> refs;
    int frameCount;

    if (!readReplacementInput(refs, frameCount))
        return;

    vector<int> frames(frameCount, -1);
    vector<int> referenceBit(frameCount, 0);

    int hand = 0;
    int hits = 0;
    int faults = 0;

    cout << "Page\tFrames\t\tResult\n";

    for (int page : refs) {

        int existing = -1;

        for (int i = 0; i < frameCount; i++) {

            if (frames[i] == page) {
                existing = i;
                break;
            }
        }

        bool hit = existing != -1;

        if (hit) {

            ++hits;

            referenceBit[existing] = 1;
        }
        else {

            ++faults;

            while (frames[hand] != -1 &&
                   referenceBit[hand] == 1) {

                referenceBit[hand] = 0;

                hand = (hand + 1) % frameCount;
            }

            frames[hand] = page;

            referenceBit[hand] = 1;

            hand = (hand + 1) % frameCount;
        }

        printReplacementStep(page, frames, hit);
    }

    printReplacementTotals(hits, faults);
}