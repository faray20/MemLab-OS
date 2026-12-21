#include "allocation_common.h"
#include <iostream>

using namespace std;

vector<AllocationResult> nextFit(vector<int>& holes, const vector<int>& processes) {

    vector<AllocationResult> results;

    int nextPosition = 0;

    for (int i = 0; i < static_cast<int>(processes.size()); i++) {

        int request = processes[i];
        int chosen = -1;

        int n = static_cast<int>(holes.size());

        for (int checked = 0; checked < n; checked++) {

            int j = (nextPosition + checked) % n;

            if (holes[j] >= request) {
                chosen = j;
                break;
            }
        }

        if (chosen == -1) {
            results.push_back({i + 1, request, -1, 0, 0});
        }
        else {
            holes[chosen] -= request;

            results.push_back({
                i + 1,
                request,
                chosen,
                request,
                holes[chosen]
            });

            nextPosition = (chosen + 1) % n;
        }
    }

    return results;
}

void runNextFit() {

    cout << "\n--- Next Fit Memory Allocation ---\n";

    vector<int> holes, processes;

    if (!getAllocationInput(holes, processes))
        return;

    vector<AllocationResult> results = nextFit(holes, processes);

    printAllocationSummary(results, holes);
}
