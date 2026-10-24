setup:
    bun install

demo:
    bun run docs

build:
    bun run build

test *args:
    bun test {{ args }}

clean:
    rm -rf dist node_modules

lint:
    bunx @biomejs/biome check

fix:
    bunx @biomejs/biome check --write
