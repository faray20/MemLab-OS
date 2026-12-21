#include "paging.h"
#include <iomanip>
#include <limits>
#include <iostream>

using namespace std;

PagingSimulator::PagingSimulator(
    int pageSize,
    const vector<int>& pageTable,
    int tlbCapacity)
    : pageSize(pageSize), pageTable(pageTable), tlbCapacity(tlbCapacity) {

    int pageCount = static_cast<int>(pageTable.size());

    for (int page = 0;
         page < pageCount &&
         static_cast<int>(tlbOrder.size()) < tlbCapacity;
         page++) {

        if (pageTable[page] != -1) {
            tlb[page] = pageTable[page];
            tlbOrder.push_back(page);
        }
    }
}

Translation PagingSimulator::translate(long long logicalAddress) {

    Translation t;
    t.logicalAddress = logicalAddress;
    t.page = logicalAddress / pageSize;
    t.offset = logicalAddress % pageSize;
    t.inRange = t.page < static_cast<long long>(pageTable.size());
    t.tlbHit = false;
    t.pageFault = false;
    t.frame = -1;
    t.physicalAddress = -1;

    if (!t.inRange)
        return t;

    int page = static_cast<int>(t.page);

    auto found = tlb.find(page);

    if (found != tlb.end()) {

        t.tlbHit = true;
        t.frame = found->second;
    }
    else {

        t.frame = pageTable[page];

        if (t.frame != -1 && tlbCapacity > 0) {

            if (static_cast<int>(tlbOrder.size()) == tlbCapacity) {

                int oldestPage = tlbOrder.front();

                tlbOrder.erase(tlbOrder.begin());
                tlb.erase(oldestPage);
            }

            tlb[page] = t.frame;
            tlbOrder.push_back(page);
        }
    }

    if (t.frame == -1)
        t.pageFault = true;
    else
        t.physicalAddress = static_cast<long long>(t.frame) * pageSize + t.offset;

    return t;
}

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

    PagingSimulator simulator(pageSize, pageTable, tlbCapacity);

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

        Translation t = simulator.translate(logicalAddress);

        if (!t.inRange) {
            cout << "Address is outside the logical address space.\n";
            continue;
        }

        cout << (t.tlbHit ? "TLB: HIT\n" : "TLB: MISS\n");

        cout << "Page number: " << t.page << "\n";
        cout << "Offset: " << t.offset << "\n";

        if (t.pageFault) {

            cout << "Page fault: page is not currently mapped to a frame.\n";
        }
        else {

            cout << "Frame number: " << t.frame << "\n";
            cout << "Physical address: " << t.physicalAddress << "\n";
        }
    }
}
