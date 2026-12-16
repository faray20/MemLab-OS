#include "replacement_common.h"
#include <iostream>

using namespace std;

void runLRU() {

    cout << "\n--- LRU Page Replacement ---\n";

    vector<int> refs;
    int frameCount;

    if (!readReplacementInput(refs, frameCount))
        return;

    vector<int> frames(frameCount, -1);
    vector<int> lastUsed(frameCount, -1);

    int hits = 0;
    int faults = 0;

    cout << "Page\tFrames\t\tResult\n";

    for (int time = 0; time < static_cast<int>(refs.size()); time++) {

        int page = refs[time];

        auto it = find(
            frames.begin(),
            frames.end(),
            page
        );

        bool hit = it != frames.end();

        if (hit) {

            ++hits;

            int index = static_cast<int>(it - frames.begin());

            lastUsed[index] = time;
        }
        else {

            ++faults;

            int index = -1;

            for (int i = 0; i < frameCount; i++) {

                if (frames[i] == -1) {
                    index = i;
                    break;
                }
            }

            if (index == -1) {

                index = 0;

                for (int i = 1; i < frameCount; i++) {

                    if (lastUsed[i] < lastUsed[index])
                        index = i;
                }
            }

            frames[index] = page;
            lastUsed[index] = time;
        }

        printReplacementStep(page, frames, hit);
    }

    printReplacementTotals(hits, faults);
}