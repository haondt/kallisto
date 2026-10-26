setup:
    bun install
    bun scripts/prism-languages.ts

demo:
    bun --watch docs/serve.ts

build:
    bun scripts/build.ts

test *args:
    bun test {{ args }}

typecheck:
    bun check

clean:
    rm -rf dist node_modules

lint:
    bunx @biomejs/biome check

fix:
    bunx @biomejs/biome check --write
