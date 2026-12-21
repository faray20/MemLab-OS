#include "replacement_common.h"
#include <iostream>

using namespace std;

ReplacementResult lruReplace(const vector<int>& refs, int frameCount) {

    ReplacementResult result;
    result.hits = 0;
    result.faults = 0;

    vector<int> frames(frameCount, -1);
    vector<int> lastUsed(frameCount, -1);

    for (int time = 0; time < static_cast<int>(refs.size()); time++) {

        int page = refs[time];

        auto it = find(
            frames.begin(),
            frames.end(),
            page
        );

        bool hit = it != frames.end();

        int evicted = -1;

        if (hit) {

            ++result.hits;

            int index = static_cast<int>(it - frames.begin());

            lastUsed[index] = time;
        }
        else {

            ++result.faults;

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

            evicted = frames[index];
            frames[index] = page;
            lastUsed[index] = time;
        }

        result.steps.push_back({page, frames, hit, evicted});
    }

    return result;
}

void runLRU() {

    cout << "\n--- LRU Page Replacement ---\n";

    vector<int> refs;
    int frameCount;

    if (!readReplacementInput(refs, frameCount))
        return;

    printReplacementResult(lruReplace(refs, frameCount));
}
