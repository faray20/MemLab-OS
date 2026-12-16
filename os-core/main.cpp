#include "common.h"
#include <limits>

int main() {
    int choice;

    while (true) {
        std::cout << "\n====================================\n";
        std::cout << "          MEMLAB - OS CORE\n";
        std::cout << "====================================\n";
        std::cout << "1. Contiguous Memory Allocation\n";
        std::cout << "2. Paging and Address Translation\n";
        std::cout << "3. Page Replacement\n";
        std::cout << "0. Exit\n";
        std::cout << "Enter choice: ";

        if (!(std::cin >> choice)) {
            std::cout << "Invalid input. Exiting.\n";
            break;
        }

        if (choice == 0)
            break;

        if (choice == 1) {
            int option;

            std::cout << "\n1. First Fit\n";
            std::cout << "2. Best Fit\n";
            std::cout << "3. Worst Fit\n";
            std::cout << "4. Next Fit\n";
            std::cout << "Choice: ";

            if (!(std::cin >> option))
                break;

            switch (option) {
                case 1: runFirstFit(); break;
                case 2: runBestFit(); break;
                case 3: runWorstFit(); break;
                case 4: runNextFit(); break;
                default:
                    std::cout << "Invalid allocation option.\n";
            }
        }
        else if (choice == 2) {
            runPaging();
        }
        else if (choice == 3) {
            int option;

            std::cout << "\n1. FIFO\n";
            std::cout << "2. LRU\n";
            std::cout << "3. Optimal\n";
            std::cout << "4. Clock\n";
            std::cout << "Choice: ";

            if (!(std::cin >> option))
                break;

            switch (option) {
                case 1: runFIFO(); break;
                case 2: runLRU(); break;
                case 3: runOptimal(); break;
                case 4: runClock(); break;
                default:
                    std::cout << "Invalid replacement option.\n";
            }
        }
        else {
            std::cout << "Invalid main-menu choice.\n";
        }
    }

    std::cout << "MemLab OS Core closed.\n";

    return 0;
}