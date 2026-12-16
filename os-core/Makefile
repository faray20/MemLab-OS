CXX = g++
CXXFLAGS = -std=c++17 -Wall -Wextra -Wpedantic -O2

SOURCES = main.cpp \
          allocation/first_fit.cpp \
          allocation/best_fit.cpp \
          allocation/worst_fit.cpp \
          allocation/next_fit.cpp \
          paging/paging.cpp \
          replacement/fifo.cpp \
          replacement/lru.cpp \
          replacement/optimal.cpp \
          replacement/clock.cpp

TARGET = memlab

all: $(TARGET)

$(TARGET): $(SOURCES)
	$(CXX) $(CXXFLAGS) $(SOURCES) -o $(TARGET)

clean:
	rm -f $(TARGET) $(TARGET).exe

.PHONY: all clean