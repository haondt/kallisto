setup:
    bun install

demo:
    bun run demo

build:
    bun run build

test *args:
    bun test {{ args }}

typecheck:
    bun check

clean:
    rm -rf dist node_modules
