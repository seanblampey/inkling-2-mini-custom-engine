#!/bin/bash
# Inkling 2 Mini on the custom llama.cpp engine (mate's launch command, adapted).
# Differences from the original command:
#  - LD_LIBRARY_PATH: the engine was built under /home/hni7, so its libraries are found here instead.
#  - -m/--mmproj point at the copies already on /mnt/models instead of --hf-repo
#    (same unsloth UD-Q3_K_XL files, checksums verified), so nothing is downloaded again.
#  - "$(math 12 x 1024)" (fish) written out as 12288.
#  - 100k context with a 4-bit cache instead of 170k / 8-bit (tuned 24 Nov 2026). This PC drives its
#    monitors from the 9070 XT, so the desktop and apps use 1-3 GB of it; at 170k a long chat spilled
#    into system RAM and writing dropped to 28 tok/s. 100k/q4 peaks at ~14.9 GB, leaving ~1.4 GB for apps.
#    Quality cost of q4 vs q8 cache: KLD 0.0090 vs 0.0032 against full precision.
#  - 25 Nov 2026: model swapped to AtomicChat AD-IQ3_S (/mnt/models/inkling-2-mini-atomic, measured KLD 0.0205,
#    ~440 MB smaller than unsloth Q3_K_XL), which let the context go 100k -> 128k at the same ~14.85 GB peak.
#    ~90 tok/s short, ~65 tok/s at 120k fill, ~2000 tok/s prefill. Old setup: run-server.sh.bak-2026-11-25.
#    Their DSpark drafter (also downloaded there) needs llama.cpp PR #32218 and does not load on this engine.
#  - --sleep-idle-seconds 180: unloads after 3 idle minutes, reloads on the next request.
#  - 25 Nov 2026 later: router mode. Model settings now live in ~/.config/inkling/presets.ini, which
#    serves inkling-2-mini and inkling-2-mini-uncensored; one is loaded at a time and asking for the
#    other swaps it in. Single-model version: run-server.sh.bak-2026-11-25-single.
# Web UI and OpenAI-compatible API: http://<tailscale ip>:8080
E="$HOME/inkling_2_mini_custom_engine/llama.cpp/build/bin"
export LD_LIBRARY_PATH="$E${LD_LIBRARY_PATH:+:$LD_LIBRARY_PATH}"
export MANGOHUD=0 GGML_VK_FA_DEQUANT_KV_MAX=0

DEV=$("$E/llama-server" --list-devices 2>/dev/null | awk '/Vulkan[0-9]+:.*RX 9070 XT/ { print substr($1, 1, length($1)-1) }')
# At boot Tailscale may not have its address yet: wait up to 2 minutes for it.
for i in $(seq 1 60); do HOST=$(tailscale ip --4 2>/dev/null) && [ -n "$HOST" ] && break; sleep 2; done
[ -n "$HOST" ] || { echo "no Tailscale IPv4 address; not starting" >&2; exit 1; }

exec "$E/llama-server" \
  --models-preset "$HOME/.config/inkling/presets.ini" \
  --models-max 1 \
  --device "$DEV" \
  --log-verbosity 4 \
  --cache-ram 12288 \
  --sleep-idle-seconds 180 \
  --host "$HOST" \
  --port 8080 \
  --webui-config '{"enableContinueGeneration": true,"showRawModelNames": true,"agenticMaxTurns": 1000}' \
  --tools all \
  --allow-unauthenticated-tools \
  --mcp-servers-json '{"mcpServers":{"parallel":{"command":"mcp-remote","args":["https://search.parallel.ai/mcp"],"timeout_ms":30000}}}' \
  --webui
