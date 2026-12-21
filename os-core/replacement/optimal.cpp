#include "replacement_common.h"
#include <iostream>

using namespace std;

ReplacementResult optimalReplace(const vector<int>& refs, int frameCount) {

    ReplacementResult result;
    result.hits = 0;
    result.faults = 0;

    vector<int> frames(frameCount, -1);

    for (int i = 0; i < static_cast<int>(refs.size()); i++) {

        int page = refs[i];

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

            int index = -1;

            for (int j = 0; j < frameCount; j++) {

                if (frames[j] == -1) {
                    index = j;
                    break;
                }
            }

            if (index == -1) {

                int farthest = -1;

                for (int j = 0; j < frameCount; j++) {

                    int nextUse = numeric_limits<int>::max();

                    for (int k = i + 1;
                         k < static_cast<int>(refs.size());
                         k++) {

                        if (refs[k] == frames[j]) {
                            nextUse = k;
                            break;
                        }
                    }

                    if (nextUse > farthest) {

                        farthest = nextUse;
                        index = j;
                    }
                }
            }

            evicted = frames[index];
            frames[index] = page;
        }

        result.steps.push_back({page, frames, hit, evicted});
    }

    return result;
}

void runOptimal() {

    cout << "\n--- Optimal Page Replacement ---\n";

    vector<int> refs;
    int frameCount;

    if (!readReplacementInput(refs, frameCount))
        return;

    printReplacementResult(optimalReplace(refs, frameCount));
}
