import { kallistoVersion, url } from "../../config.ts";
import { Page } from "../page.tsx";

export default function Home() {
    return (
        <Page title="Kallisto">
            <k-page>
                <k-site-header slot="header">
                    <img slot="brand" src={url("favicon.svg")} alt="Kallisto" height="32" />
                </k-site-header>
                <k-content id="content" layout="hero" maxwidth="m">
                    <k-frame align="stretch" flex="column" spacing="article">
                        <img src={url("logo.svg")} alt="Kallisto" height="96" />
                        <p class="font-xl text-align-center">Web components for server-rendered apps.</p>
                        <k-lite-frame align="center" justify="center" flex="row" gap="card">
                            <k-a variant="button:border" color="accent">
                                <a hx-boost="true" href={url("about/overview")}>
                                    Get started
                                </a>
                            </k-a>
                        </k-lite-frame>
                        <k-lite-frame align="center" justify="center" flex="row" gap="card">
                            <p class="text-align-center fg-text-weak">{kallistoVersion}</p>
                            <a href="https://github.com/haondt/kallisto">
                                <k-icon class="clickable fg-text-weak" size="l" name="github"></k-icon>
                            </a>
                            <a href="https://gitlab.com/haondt/kallisto">
                                <k-icon class="clickable fg-text-weak" size="l" name="gitlab"></k-icon>
                            </a>
                        </k-lite-frame>
                    </k-frame>
                </k-content>
            </k-page>
        </Page>
    );
}
