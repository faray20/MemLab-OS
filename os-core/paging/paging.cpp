#include "../common.h"
#include <unordered_map>
#include <iomanip>
#include <limits>

void runPaging() {

    std::cout << "\n--- Paging: Logical to Physical Address Translation ---\n";

    int pageSize, pageCount, frameCount, tlbCapacity, addressCount;

    std::cout << "Enter page size (positive integer): ";

    if (!(std::cin >> pageSize) || pageSize <= 0) {
        std::cout << "Invalid page size.\n";
        return;
    }

    std::cout << "Enter number of logical pages: ";

    if (!(std::cin >> pageCount) || pageCount <= 0) {
        std::cout << "Invalid page count.\n";
        return;
    }

    std::cout << "Enter number of physical frames: ";

    if (!(std::cin >> frameCount) || frameCount <= 0) {
        std::cout << "Invalid frame count.\n";
        return;
    }

    std::vector<int> pageTable(pageCount, -1);

    std::cout << "Enter frame number for each page "
              << "(-1 if page is not in memory):\n";

    for (int page = 0; page < pageCount; page++) {

        std::cout << "Page " << page << ": ";

        if (!(std::cin >> pageTable[page]) ||
            pageTable[page] < -1 ||
            pageTable[page] >= frameCount) {

            std::cout << "Invalid frame mapping.\n";
            return;
        }
    }

    std::cout << "Enter TLB capacity: ";

    if (!(std::cin >> tlbCapacity) || tlbCapacity < 0) {
        std::cout << "Invalid TLB capacity.\n";
        return;
    }

    std::unordered_map<int, int> tlb;
    std::vector<int> tlbOrder;

    for (int page = 0;
         page < pageCount &&
         static_cast<int>(tlbOrder.size()) < tlbCapacity;
         page++) {

        if (pageTable[page] != -1) {
            tlb[page] = pageTable[page];
            tlbOrder.push_back(page);
        }
    }

    std::cout << "Enter number of logical addresses to translate: ";

    if (!(std::cin >> addressCount) || addressCount <= 0) {
        std::cout << "Invalid address count.\n";
        return;
    }

    for (int i = 0; i < addressCount; i++) {

        long long logicalAddress;

        std::cout << "\nLogical address " << i + 1 << ": ";

        if (!(std::cin >> logicalAddress) || logicalAddress < 0) {
            std::cout << "Invalid logical address.\n";
            return;
        }

        long long pageLong = logicalAddress / pageSize;
        long long offset = logicalAddress % pageSize;

        if (pageLong >= pageCount) {
            std::cout << "Address is outside the logical address space.\n";
            continue;
        }

        int page = static_cast<int>(pageLong);
        int frame = -1;

        auto found = tlb.find(page);

        if (found != tlb.end()) {

            frame = found->second;

            std::cout << "TLB: HIT\n";
        }
        else {

            std::cout << "TLB: MISS\n";

            frame = pageTable[page];

            if (frame != -1 && tlbCapacity > 0) {

                if (static_cast<int>(tlbOrder.size()) == tlbCapacity) {

                    int oldestPage = tlbOrder.front();

                    tlbOrder.erase(tlbOrder.begin());
                    tlb.erase(oldestPage);
                }

                tlb[page] = frame;
                tlbOrder.push_back(page);
            }
        }

        std::cout << "Page number: " << page << "\n";
        std::cout << "Offset: " << offset << "\n";

        if (frame == -1) {

            std::cout << "Page fault: page is not currently mapped to a frame.\n";
        }
        else {

            long long physicalAddress =
                static_cast<long long>(frame) * pageSize + offset;

            std::cout << "Frame number: " << frame << "\n";
            std::cout << "Physical address: " << physicalAddress << "\n";
        }
    }
}