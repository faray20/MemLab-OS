#include "replacement_common.h"

void runOptimal() {

    std::cout << "\n--- Optimal Page Replacement ---\n";

    std::vector<int> refs;
    int frameCount;

    if (!readReplacementInput(refs, frameCount))
        return;

    std::vector<int> frames(frameCount, -1);

    int hits = 0;
    int faults = 0;

    std::cout << "Page\tFrames\t\tResult\n";

    for (int i = 0; i < static_cast<int>(refs.size()); i++) {

        int page = refs[i];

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

                    int nextUse = std::numeric_limits<int>::max();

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

            frames[index] = page;
        }

        printReplacementStep(page, frames, hit);
    }

    printReplacementTotals(hits, faults);
}