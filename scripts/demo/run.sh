#!/usr/bin/env bash
# Launch one talk demo by name, or smoke test all of them with `check`.
#
#   scripts/demo/run.sh setup                 once, online: download the models (~1.7 GB)
#   scripts/demo/run.sh embeddings            part 1: cross-lingual similarity
#   scripts/demo/run.sh index                 part 2: rebuild the text index (~15 s)
#   scripts/demo/run.sh search [--photos]     part 2: ask in Turkish or English, empty line quits
#   scripts/demo/run.sh measure               part 3: recall, MRR, Matryoshka
#   scripts/demo/run.sh router                part 4: zero-shot intent
#   scripts/demo/run.sh runtimes [specs]      part 5: torch vs LiteRT (default: torch litert litert:gpu)
#   scripts/demo/run.sh app | litert          part 6: web app on :8000 with torch or LiteRT
#   scripts/demo/run.sh warm | talk           the talk: every model loads at startup, slides at :8000/talk/, app at :8000
#   scripts/demo/run.sh container             part 6: build and run the LiteRT image on :8080 (podman or docker)
#   scripts/demo/run.sh browser               part 6: static demo on :8001, the model comes from the internet
#   scripts/demo/run.sh photos [photo|dir]    part 7: search by photo, or text search over a folder of photos
#   scripts/demo/run.sh check                 quick offline pass over all of them, prints ok or FAIL
set -uo pipefail
cd "$(dirname "$0")/../.."

# Models load from the Hugging Face cache once `setup` has run. HF_HUB_OFFLINE=0 allows downloads.
export HF_HUB_OFFLINE=${HF_HUB_OFFLINE:-1}
PORT=${PORT:-8000}

demo() {
  local name=${1:-help}
  shift
  case $name in
    setup) HF_HUB_OFFLINE=0 uv run workshop/00_setup_check.py ;;
    embeddings) uv run workshop/01_hello_embeddings.py ;;
    index) uv run workshop/02_build_index.py --no-images "$@" ;;
    search) uv run workshop/03_search.py "$@" ;;
    measure) uv run workshop/04_matryoshka_eval.py "$@" ;;
    router) uv run workshop/05_router.py ;;
    runtimes) uv run workshop/06_runtimes.py "$@" ;;
    app) uv run uvicorn app.main:app --port "$PORT" ;;
    warm | talk) NEREDE_WARMUP=1 uv run uvicorn app.main:app --port "$PORT" ;;
    litert) NEREDE_BACKEND=litert uv run uvicorn app.main:app --port "$PORT" ;;
    container)
      local engine
      engine=$(command -v podman || command -v docker)
      $engine build -t nerede . && $engine run --rm -p 127.0.0.1:8080:8080 nerede
      ;;
    browser) uv run --group docs scripts/docs/build_docs.py --with-demo --serve ;;
    photos)
      if [[ -d ${1:-} ]]; then
        uv run workshop/07_photo_search.py "$1"
      else
        uv run workshop/08_image_search.py "${1:-data/query_images/yerebatan.jpg}"
      fi
      ;;
    check) check ;;
    *)
      sed -n '2,16p' "$0"
      return 2
      ;;
  esac
}

# Start the app on a spare port, wait for /api/health, run one search, stop it.
check_server() {
  local port=8799
  NEREDE_BACKEND=$1 uv run uvicorn app.main:app --port $port &
  local pid=$!
  for _ in $(seq 120); do
    curl -sf localhost:$port/api/health && break
    sleep 1
  done
  curl -sf "localhost:$port/api/search?q=bal%C4%B1k%20ekmek&k=1" | grep -q '"title":"Balık ekmek"'
  local status=$?
  kill $pid
  wait $pid
  return $status
}

check() {
  local logs results=()
  logs=$(mktemp -d)
  # `index` rewrites index/istanbul.npz and app/static/index.json, so keep a copy and put it back afterwards.
  cp index/istanbul.npz app/static/index.json "$logs/"
  run() {
    local name=$1 start=$SECONDS
    shift
    if "$@" >"$logs/$name.log" 2>&1 </dev/null; then
      results+=("ok    $name ($((SECONDS - start)) s)")
    else
      results+=("FAIL  $name ($((SECONDS - start)) s, see $logs/$name.log)")
    fi
  }
  run embeddings demo embeddings
  run index demo index
  cp "$logs/istanbul.npz" index/ && cp "$logs/index.json" app/static/
  run search bash -c 'echo "balık ekmek nerede yenir" | uv run workshop/03_search.py | grep -q "Balık ekmek"'
  run photo-strip bash -c 'echo "domes and minarets" | uv run workshop/03_search.py --photos | grep -q Mosque'
  run measure demo measure
  run router demo router
  run runtimes bash -c 'uv run workshop/06_runtimes.py torch litert | grep -q litert:cpu'
  run app check_server torch
  run litert check_server litert
  # The page loads the model from a CDN, so this only builds the site. The full run, while online:
  # node bench/browser_test.mjs http://127.0.0.1:8001/demo/
  run browser bash -c 'uv run --group docs scripts/docs/build_docs.py --with-demo && test -s site/demo/index.json'
  run photos bash -c 'uv run workshop/08_image_search.py data/query_images/kunefe.jpg | grep -q Künefe'
  printf '%s\n' "${results[@]}"
  [[ "${results[*]}" != *FAIL* ]]
}

demo "$@"
