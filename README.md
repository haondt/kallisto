<div align="center">
    <br>
        <img src="docs/public/logo.svg" height="50">
    <br>
</div>

A web component library intended to be used with server-rendered (SSR) apps. Plays nice with [htmx](https://four.htmx.org/).

> [!WARNING]
> This project is unreleased and under active developement. The public API should be considered unstable, and may change substantially between versions.

<img src="./example.png">

```html
<k-frame template="card" flex="column">
    <p class="title">Hello from Kallisto!</p>
    <k-field label="Email">
        <k-text-control value="hello@kallisto.haondt.dev"></k-text-control>
    </k-field>
    <k-button color="primary">Submit</k-button>
</k-frame>
```

Check out the docs to get started: https://docs.haondt.dev/kallisto/about/overview
