#!/bin/sh
# Vercel build: compile the C++ OS core on Linux, then build the React frontend.
# Vercel runs this on Amazon Linux 2023 (see vercel.json "buildCommand").
set -e

if ! command -v g++ >/dev/null 2>&1 || ! command -v make >/dev/null 2>&1; then
    echo "Installing g++ and make"
    dnf install -y gcc-c++ make
fi

# Link the C++ runtime statically, so the binary does not depend on what the
# function runtime has installed. Fall back to the normal Makefile flags.
dnf install -y libstdc++-static >/dev/null 2>&1 || true

make -C os-core clean
make -C os-core
./os-core/memlab ping

npm run build --prefix frontend
