#ifndef PAGING_H
#define PAGING_H

#include "../common.h"
#include <unordered_map>

using namespace std;

// Result of translating one logical address.
struct Translation {
    long long logicalAddress;
    long long page;
    long long offset;
    bool inRange;          // false if page is outside the logical address space
    bool tlbHit;
    bool pageFault;        // page exists but is not mapped to a frame
    int frame;             // -1 if not mapped / out of range
    long long physicalAddress;  // -1 if not translated
};

// Page table + TLB (FIFO eviction). Keeps TLB state between translations,
// so the menu and the API both call translate() one address at a time.
class PagingSimulator {
public:
    PagingSimulator(int pageSize, const vector<int>& pageTable, int tlbCapacity);

    Translation translate(long long logicalAddress);

private:
    int pageSize;
    vector<int> pageTable;
    int tlbCapacity;
    unordered_map<int, int> tlb;
    vector<int> tlbOrder;
};

#endif
