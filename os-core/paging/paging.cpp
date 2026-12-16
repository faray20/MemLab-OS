#include "../common.h"
#include <unordered_map>
#include <iomanip>
#include <limits>
#include <iostream>

using namespace std;

void runPaging() {

    cout << "\n--- Paging: Logical to Physical Address Translation ---\n";

    int pageSize, pageCount, frameCount, tlbCapacity, addressCount;

    cout << "Enter page size (positive integer): ";

    if (!(cin >> pageSize) || pageSize <= 0) {
        cout << "Invalid page size.\n";
        return;
    }

    cout << "Enter number of logical pages: ";

    if (!(cin >> pageCount) || pageCount <= 0) {
        cout << "Invalid page count.\n";
        return;
    }

    cout << "Enter number of physical frames: ";

    if (!(cin >> frameCount) || frameCount <= 0) {
        cout << "Invalid frame count.\n";
        return;
    }

    vector<int> pageTable(pageCount, -1);

    cout << "Enter frame number for each page "
              << "(-1 if page is not in memory):\n";

    for (int page = 0; page < pageCount; page++) {

        cout << "Page " << page << ": ";

        if (!(cin >> pageTable[page]) ||
            pageTable[page] < -1 ||
            pageTable[page] >= frameCount) {

            cout << "Invalid frame mapping.\n";
            return;
        }
    }

    cout << "Enter TLB capacity: ";

    if (!(cin >> tlbCapacity) || tlbCapacity < 0) {
        cout << "Invalid TLB capacity.\n";
        return;
    }

    unordered_map<int, int> tlb;
    vector<int> tlbOrder;

    for (int page = 0;
         page < pageCount &&
         static_cast<int>(tlbOrder.size()) < tlbCapacity;
         page++) {

        if (pageTable[page] != -1) {
            tlb[page] = pageTable[page];
            tlbOrder.push_back(page);
        }
    }

    cout << "Enter number of logical addresses to translate: ";

    if (!(cin >> addressCount) || addressCount <= 0) {
        cout << "Invalid address count.\n";
        return;
    }

    for (int i = 0; i < addressCount; i++) {

        long long logicalAddress;

        cout << "\nLogical address " << i + 1 << ": ";

        if (!(cin >> logicalAddress) || logicalAddress < 0) {
            cout << "Invalid logical address.\n";
            return;
        }

        long long pageLong = logicalAddress / pageSize;
        long long offset = logicalAddress % pageSize;

        if (pageLong >= pageCount) {
            cout << "Address is outside the logical address space.\n";
            continue;
        }

        int page = static_cast<int>(pageLong);
        int frame = -1;

        auto found = tlb.find(page);

        if (found != tlb.end()) {

            frame = found->second;

            cout << "TLB: HIT\n";
        }
        else {

            cout << "TLB: MISS\n";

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

        cout << "Page number: " << page << "\n";
        cout << "Offset: " << offset << "\n";

        if (frame == -1) {

            cout << "Page fault: page is not currently mapped to a frame.\n";
        }
        else {

            long long physicalAddress =
                static_cast<long long>(frame) * pageSize + offset;

            cout << "Frame number: " << frame << "\n";
            cout << "Physical address: " << physicalAddress << "\n";
        }
    }
}