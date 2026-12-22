#include "common.h"
#include <limits>
#include <iostream>

using namespace std;

int main(int argc, char* argv[]) {

    // Arguments given: run one algorithm and print JSON (backend mode)
    if (argc > 1)
        return runApi(argc, argv);

    int choice;

    while (true) {
        cout << "\n====================================\n";
        cout << "          MEMLAB - OS CORE\n";
        cout << "====================================\n";
        cout << "1. Contiguous Memory Allocation\n";
        cout << "2. Paging and Address Translation\n";
        cout << "3. Page Replacement\n";
        cout << "0. Exit\n";
        cout << "Enter choice: ";

        if (!(cin >> choice)) {
            cout << "Invalid input. Exiting.\n";
            break;
        }

        if (choice == 0)
            break;

        if (choice == 1) {
            int option;

            cout << "\n1. First Fit\n";
            cout << "2. Best Fit\n";
            cout << "3. Worst Fit\n";
            cout << "4. Next Fit\n";
            cout << "Choice: ";

            if (!(cin >> option))
                break;

            switch (option) {
                case 1: runFirstFit(); break;
                case 2: runBestFit(); break;
                case 3: runWorstFit(); break;
                case 4: runNextFit(); break;
                default:
                    cout << "Invalid allocation option.\n";
            }
        }
        else if (choice == 2) {
            runPaging();
        }
        else if (choice == 3) {
            int option;

            cout << "\n1. FIFO\n";
            cout << "2. LRU\n";
            cout << "3. Optimal\n";
            cout << "4. Clock\n";
            cout << "Choice: ";

            if (!(cin >> option))
                break;

            switch (option) {
                case 1: runFIFO(); break;
                case 2: runLRU(); break;
                case 3: runOptimal(); break;
                case 4: runClock(); break;
                default:
                    cout << "Invalid replacement option.\n";
            }
        }
        else {
            cout << "Invalid main-menu choice.\n";
        }
    }

    cout << "MemLab OS Core closed.\n";

    return 0;
}