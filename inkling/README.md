# Inkling 2 Mini custom engine

llama.cpp (upstream `8a97fa98a`) with custom ggml/Vulkan and Inkling 2 changes, plus the
2026-11-25 grammar fix (`src/llama-grammar.cpp`: keep prior stacks instead of throwing;
`src/llama-sampler.cpp`: catch grammar errors and drop the grammar for that generation).

Build (Vulkan):

    cmake -S . -B build-local -DCMAKE_BUILD_TYPE=Release -DGGML_VULKAN=ON -DGGML_NATIVE=ON \
      -DGGML_CCACHE=OFF -DLLAMA_BUILD_SERVER=ON -DLLAMA_CURL=OFF -DGGML_BUILD_TESTS=OFF -DGGML_BUILD_EXAMPLES=OFF
    cmake --build build-local --target llama-server -j16

Needs `vulkan-headers` and `spirv-headers`.

This folder: `run-server.sh` (launcher), `presets.ini` (router model presets, lives in
`~/.config/inkling/`), `inkling-custom.service` (systemd user unit).
