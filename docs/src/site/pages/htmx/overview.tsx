import { Layout } from "../../layout.tsx";

export default function Overview() {
    return (
        <Layout title="Overview" path="/htmx/overview">
            <k-section variant="title" label="Overview">
                <p>
                    Kallisto offers compatibility features to play nicely with{" "}
                    <a href="https://four.htmx.org/">htmx 4</a>. htmx is optional, Kallisto works without it.
                </p>
            </k-section>
        </Layout>
    );
}
