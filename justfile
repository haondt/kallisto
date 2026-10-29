setup:
    bun install
    cd docs && bun install
    bun scripts/prism-languages.ts

# the docs import the built library, so dist/ is rebuilt as src/ changes; ctrl-c stops both
demo:
    #!/usr/bin/env bash
    bun scripts/build.ts --watch &
    watcher=$!
    trap 'kill $watcher' EXIT
    bun --watch docs/serve.ts

build-docs: build
    bun docs/build-docs.ts

build:
    bun scripts/build.ts

test *args:
    bun test {{ args }}

typecheck:
    bun check
    bun check -p docs

clean:
    rm -rf dist node_modules docs/dist docs/node_modules

lint:
    bunx @biomejs/biome check

fix:
    bunx @biomejs/biome check --write
