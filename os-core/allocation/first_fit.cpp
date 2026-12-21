#include "allocation_common.h"
#include <iostream>

using namespace std;

vector<AllocationResult> firstFit(vector<int>& holes, const vector<int>& processes) {

    vector<AllocationResult> results;

    for (int i = 0; i < static_cast<int>(processes.size()); i++) {

        int request = processes[i];
        int chosen = -1;

        for (int j = 0; j < static_cast<int>(holes.size()); j++) {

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
        }
    }

    return results;
}

void runFirstFit() {

    cout << "\n--- First Fit Memory Allocation ---\n";

    vector<int> holes, processes;

    if (!getAllocationInput(holes, processes))
        return;

    vector<AllocationResult> results = firstFit(holes, processes);

    printAllocationSummary(results, holes);
}
