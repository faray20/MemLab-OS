#include "allocation_common.h"

void runBestFit() {

    std::cout << "\n--- Best Fit Memory Allocation ---\n";

    std::vector<int> holes, processes;

    if (!getAllocationInput(holes, processesgit))
        return;

    std::vector<AllocationResult> results;

    for (int i = 0; i < static_cast<int>(processes.size()); i++) {

        int request = processes[i];
        int chosen = -1;

        for (int j = 0; j < static_cast<int>(holes.size()); j++) {

            if (holes[j] >= request &&
                (chosen == -1 || holes[j] < holes[chosen])) {

                chosen = j;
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

    printAllocationSummary(results, holes);
}