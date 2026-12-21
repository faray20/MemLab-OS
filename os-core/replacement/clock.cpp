#include "replacement_common.h"
#include <iostream>

using namespace std;

ReplacementResult clockReplace(const vector<int>& refs, int frameCount) {

    ReplacementResult result;
    result.hits = 0;
    result.faults = 0;

    vector<int> frames(frameCount, -1);
    vector<int> referenceBit(frameCount, 0);

    int hand = 0;

    for (int page : refs) {

        int existing = -1;

        for (int i = 0; i < frameCount; i++) {

            if (frames[i] == page) {
                existing = i;
                break;
            }
        }

        bool hit = existing != -1;

        int evicted = -1;

        if (hit) {

            ++result.hits;

            referenceBit[existing] = 1;
        }
        else {

            ++result.faults;

            while (frames[hand] != -1 &&
                   referenceBit[hand] == 1) {

                referenceBit[hand] = 0;

                hand = (hand + 1) % frameCount;
            }

            evicted = frames[hand];
            frames[hand] = page;

            referenceBit[hand] = 1;

            hand = (hand + 1) % frameCount;
        }

        result.steps.push_back({page, frames, hit, evicted});
    }

    return result;
}

void runClock() {

    cout << "\n--- Clock Page Replacement ---\n";

    vector<int> refs;
    int frameCount;

    if (!readReplacementInput(refs, frameCount))
        return;

    printReplacementResult(clockReplace(refs, frameCount));
}
