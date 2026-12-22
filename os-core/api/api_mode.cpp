// API mode: runs one algorithm from command-line arguments and prints the
// result as JSON on stdout. Used by the Node.js backend.
//
//   memlab ping
//   memlab first-fit|best-fit|worst-fit|next-fit --blocks 100,500 --processes 212,417
//   memlab fifo|lru|optimal|clock --frames 3 --references 7,0,1,2
//   memlab paging --page-size 100 --frames 4 --page-table 2,-1,0,3
//                 --tlb-size 2 --addresses 50,150
//
// Exit codes: 0 success, 1 invalid input, 2 unknown command.
// Errors are also printed as JSON: {"success":false,"error":"..."}

#include "../allocation/allocation_common.h"
#include "../replacement/replacement_common.h"
#include "../paging/paging.h"
#include "json_writer.h"
#include <cerrno>
#include <climits>
#include <cstdlib>
#include <iostream>
#include <map>

using namespace std;

namespace {

struct ApiError {
    string message;
    int exitCode;
};

typedef map<string, string> Options;

Options parseOptions(int argc, char* argv[]) {

    Options options;

    for (int i = 2; i < argc; i++) {

        string key = argv[i];

        if (key.size() < 3 || key.compare(0, 2, "--") != 0)
            throw ApiError{"Unexpected argument: " + key, 1};

        if (i + 1 >= argc)
            throw ApiError{"Missing value for " + key, 1};

        options[key.substr(2)] = argv[++i];
    }

    return options;
}

string requireOption(const Options& options, const string& name) {

    Options::const_iterator it = options.find(name);

    if (it == options.end())
        throw ApiError{"Missing option --" + name, 1};

    return it->second;
}

long long parseNumber(const string& text, const string& name,
                      long long minValue, long long maxValue) {

    if (text.empty())
        throw ApiError{"Empty value in --" + name, 1};

    char* end = nullptr;
    errno = 0;
    long long value = strtoll(text.c_str(), &end, 10);

    if (*end != '\0' || errno == ERANGE)
        throw ApiError{"Invalid number '" + text + "' in --" + name, 1};

    if (value < minValue || value > maxValue)
        throw ApiError{"Value " + text + " in --" + name + " must be between " +
                       to_string(minValue) + " and " + to_string(maxValue), 1};

    return value;
}

int parseInt(const Options& options, const string& name, int minValue, int maxValue) {
    return static_cast<int>(
        parseNumber(requireOption(options, name), name, minValue, maxValue));
}

vector<long long> parseList(const Options& options, const string& name,
                            long long minValue, long long maxValue) {

    string text = requireOption(options, name);
    vector<long long> values;
    size_t start = 0;

    while (true) {

        size_t comma = text.find(',', start);
        string item = text.substr(start, comma == string::npos ? string::npos : comma - start);

        values.push_back(parseNumber(item, name, minValue, maxValue));

        if (comma == string::npos)
            break;

        start = comma + 1;
    }

    return values;
}

vector<int> parseIntList(const Options& options, const string& name,
                         int minValue, int maxValue) {

    vector<long long> values = parseList(options, name, minValue, maxValue);
    return vector<int>(values.begin(), values.end());
}

// ---------- Allocation ----------

void runAllocationApi(const string& algorithm, const Options& options) {

    vector<int> blocks = parseIntList(options, "blocks", 1, INT_MAX);
    vector<int> processes = parseIntList(options, "processes", 1, INT_MAX);

    vector<int> holes = blocks;
    vector<AllocationResult> results;

    if (algorithm == "first-fit")
        results = firstFit(holes, processes);
    else if (algorithm == "best-fit")
        results = bestFit(holes, processes);
    else if (algorithm == "worst-fit")
        results = worstFit(holes, processes);
    else
        results = nextFit(holes, processes);

    long long totalFree = 0;
    int largest = 0;
    int allocatedCount = 0;

    for (int h : holes) {
        totalFree += h;
        largest = max(largest, h);
    }

    cout << "{\"success\":true,\"algorithm\":" << jsonString(algorithm)
         << ",\"allocations\":[";

    for (size_t i = 0; i < results.size(); i++) {

        const AllocationResult& r = results[i];
        bool allocated = r.blockIndex != -1;

        if (allocated)
            allocatedCount++;

        cout << (i > 0 ? "," : "")
             << "{\"process\":" << r.processId
             << ",\"size\":" << r.requested
             << ",\"allocated\":" << jsonBool(allocated)
             << ",\"block\":" << (allocated ? to_string(r.blockIndex + 1) : "null")
             << ",\"blockRemaining\":" << (allocated ? to_string(r.remaining) : "null")
             << "}";
    }

    cout << "],\"initialBlocks\":" << jsonIntArray(blocks)
         << ",\"finalBlocks\":" << jsonIntArray(holes)
         << ",\"summary\":{"
         << "\"allocatedProcesses\":" << allocatedCount
         << ",\"unallocatedProcesses\":" << results.size() - allocatedCount
         << ",\"totalFreeMemory\":" << totalFree
         << ",\"largestFreeBlock\":" << largest
         << ",\"externalFragmentation\":" << totalFree - largest
         << "}}\n";
}

// ---------- Page replacement ----------

void runReplacementApi(const string& algorithm, const Options& options) {

    int frameCount = parseInt(options, "frames", 1, 1000);
    vector<int> refs = parseIntList(options, "references", 0, INT_MAX);

    ReplacementResult result;

    if (algorithm == "fifo")
        result = fifoReplace(refs, frameCount);
    else if (algorithm == "lru")
        result = lruReplace(refs, frameCount);
    else if (algorithm == "optimal")
        result = optimalReplace(refs, frameCount);
    else
        result = clockReplace(refs, frameCount);

    cout << "{\"success\":true,\"algorithm\":" << jsonString(algorithm)
         << ",\"frameCount\":" << frameCount
         << ",\"steps\":[";

    for (size_t i = 0; i < result.steps.size(); i++) {

        const ReplacementStep& s = result.steps[i];

        cout << (i > 0 ? "," : "")
             << "{\"step\":" << i + 1
             << ",\"page\":" << s.page
             << ",\"frames\":" << jsonIntArray(s.frames, true)
             << ",\"hit\":" << jsonBool(s.hit)
             << ",\"evicted\":" << jsonIntOrNull(s.evicted)
             << "}";
    }

    long long total = static_cast<long long>(refs.size());

    cout << "],\"summary\":{"
         << "\"totalReferences\":" << total
         << ",\"hits\":" << result.hits
         << ",\"faults\":" << result.faults
         << ",\"hitRatio\":" << jsonRatio(result.hits, total)
         << ",\"faultRatio\":" << jsonRatio(result.faults, total)
         << "}}\n";
}

// ---------- Paging ----------

void runPagingApi(const Options& options) {

    int pageSize = parseInt(options, "page-size", 1, INT_MAX);
    int frameCount = parseInt(options, "frames", 1, INT_MAX);
    vector<int> pageTable = parseIntList(options, "page-table", -1, frameCount - 1);
    int tlbSize = parseInt(options, "tlb-size", 0, INT_MAX);
    vector<long long> addresses = parseList(options, "addresses", 0, LLONG_MAX);

    PagingSimulator simulator(pageSize, pageTable, tlbSize);

    int tlbHits = 0, tlbMisses = 0, pageFaults = 0, invalid = 0;

    cout << "{\"success\":true,\"algorithm\":\"paging\""
         << ",\"pageSize\":" << pageSize
         << ",\"frameCount\":" << frameCount
         << ",\"pageCount\":" << pageTable.size()
         << ",\"tlbSize\":" << tlbSize
         << ",\"translations\":[";

    for (size_t i = 0; i < addresses.size(); i++) {

        Translation t = simulator.translate(addresses[i]);

        if (!t.inRange)
            invalid++;
        else if (t.tlbHit)
            tlbHits++;
        else
            tlbMisses++;

        if (t.pageFault)
            pageFaults++;

        cout << (i > 0 ? "," : "")
             << "{\"logicalAddress\":" << t.logicalAddress
             << ",\"page\":" << t.page
             << ",\"offset\":" << t.offset
             << ",\"valid\":" << jsonBool(t.inRange)
             << ",\"tlbHit\":" << jsonBool(t.tlbHit)
             << ",\"pageFault\":" << jsonBool(t.pageFault)
             << ",\"frame\":" << jsonIntOrNull(t.frame)
             << ",\"physicalAddress\":" << jsonIntOrNull(t.physicalAddress)
             << "}";
    }

    cout << "],\"summary\":{"
         << "\"totalAddresses\":" << addresses.size()
         << ",\"tlbHits\":" << tlbHits
         << ",\"tlbMisses\":" << tlbMisses
         << ",\"pageFaults\":" << pageFaults
         << ",\"invalidAddresses\":" << invalid
         << ",\"tlbHitRatio\":" << jsonRatio(tlbHits, tlbHits + tlbMisses)
         << "}}\n";
}

} // namespace

int runApi(int argc, char* argv[]) {

    string command = argv[1];

    try {

        if (command == "ping") {
            cout << "{\"success\":true,\"message\":\"MemLab OS core ready\"}\n";
            return 0;
        }

        Options options = parseOptions(argc, argv);

        if (command == "first-fit" || command == "best-fit" ||
            command == "worst-fit" || command == "next-fit")
            runAllocationApi(command, options);
        else if (command == "fifo" || command == "lru" ||
                 command == "optimal" || command == "clock")
            runReplacementApi(command, options);
        else if (command == "paging")
            runPagingApi(options);
        else
            throw ApiError{"Unknown command: " + command, 2};
    }
    catch (const ApiError& e) {
        cout << "{\"success\":false,\"error\":" << jsonString(e.message) << "}\n";
        return e.exitCode;
    }

    return 0;
}
