import { Layout } from "../../layout.tsx";

export default function ReleaseNotes() {
    return (
        <Layout title="Release notes" path="/about/release-notes">
            <p class="title"> Release notes</p>

            <k-section label="Unreleased" indent gap="article">
                <k-section label="Breaking changes">
                </k-section>
                <k-section label="New features">
                </k-section>
                <k-section label="Other changes">
                </k-section>
            </k-section>
        </Layout>
    );
}
