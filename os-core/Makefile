CXX = g++
CXXFLAGS = -std=c++17 -Wall -Wextra -Wpedantic -O2
LDFLAGS = -static-libgcc -static-libstdc++

SOURCES = main.cpp \
          allocation/first_fit.cpp \
          allocation/best_fit.cpp \
          allocation/worst_fit.cpp \
          allocation/next_fit.cpp \
          paging/paging.cpp \
          replacement/fifo.cpp \
          replacement/lru.cpp \
          replacement/optimal.cpp \
          replacement/clock.cpp \
          api/api_mode.cpp

HEADERS = common.h \
          allocation/allocation_common.h \
          paging/paging.h \
          replacement/replacement_common.h \
          api/json_writer.h

TARGET = memlab

all: $(TARGET)

$(TARGET): $(SOURCES) $(HEADERS)
	$(CXX) $(CXXFLAGS) $(SOURCES) -o $(TARGET) $(LDFLAGS)

clean:
	rm -f $(TARGET) $(TARGET).exe

.PHONY: all clean
