import { url } from "../../config.ts";
import { Page } from "../page.tsx";

export default function Home() {
    return (
        <Page title="Kallisto">
            <k-page>
                <k-site-header slot="header">
                    <img slot="brand" src={url("favicon.svg")} alt="Kallisto" height="32" />
                </k-site-header>
                <k-content layout="hero" maxwidth="m">
                    <k-frame id="content" align="stretch" flex="column" spacing="article">
                        <img src={url("logo.svg")} alt="Kallisto" height="96" />
                        <p class="font-xl text-align-center">Web components for server-rendered apps.</p>
                        <k-buttons justify="center">
                            <k-a variant="button:border" color="accent">
                                <a hx-boost="true" href={url("about/overview")}>
                                    Get started
                                </a>
                            </k-a>
                            <k-a variant="button:border" color="text">
                                <a hx-boost="true" href="https://gitlab.com/haondt/kallisto">
                                    GitLab
                                </a>
                            </k-a>
                            <k-a variant="button:border" color="text">
                                <a hx-boost="true" href="https://github.com/haondt/kallisto">
                                    GitHub
                                </a>
                            </k-a>
                        </k-buttons>
                    </k-frame>
                </k-content>
            </k-page>
        </Page>
    );
}
