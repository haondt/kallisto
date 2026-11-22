setup:
    bun install
    bun install --cwd docs
    bun scripts/prism-languages.ts

# the docs import the built library, so dist/ is rebuilt as src/ changes, and docs/dist is rebuilt as either changes;
# docs/dist is served as a static host would. ctrl-c stops all three
[arg("port", long="port", short="p")]
demo port="3000":
    #!/usr/bin/env bash
    bun scripts/build.ts --watch &
    library=$!
    bun --cwd docs scripts/build.ts --watch &
    docs=$!
    trap 'kill $library $docs' EXIT
    PORT={{ port }} bun --cwd docs scripts/serve.ts

build:
    bun run build

build-docs: build
    bun run docs:build

test *args:
    bun test {{ args }}

clean:
    rm -rf dist node_modules docs/dist docs/node_modules

lint:
    bun check
    bun check -p docs
    bunx @biomejs/biome check
    bun --cwd docs ../scripts/lint-docs.ts

fix:
    bunx @biomejs/biome check --write --unsafe
