import { kallistoPackage } from "../../../config.ts";
import { Layout } from "../../layout.tsx";

export default function Internationalization() {
    return (
        <Layout title="Internationalization" path="/configuration/internationalization">
            <k-section variant="title" label="Internationalization">
                <p>
                    Validation messages and default component text are translatable, and default to english. A
                    registration system is provided to add other languages.
                </p>
            </k-section>

            <k-section label="Setting the language" link indent:desktop flex="column" gap="card">
                <p>
                    The language is the <k-code>lang</k-code> attribute of the <k-code safe>{"<html>"}</k-code> element.
                </p>
                <k-code-block language="html" controls="copy" code={`<html lang="fr">`} />
            </k-section>

            <k-section label="Adding a new language" link indent:desktop flex="column" gap="card">
                <p>
                    Call <k-code>registerTranslation</k-code> with a language tag and its messages. It merges over any
                    already registered for that tag.
                </p>
                <k-code-block
                    language="javascript"
                    controls="copy"
                    code={`import { registerTranslation } from "${kallistoPackage}";

registerTranslation("fr", {
  valueMissing: "Ce champ est obligatoire.",
  tooShort: ({ min }) => \`Doit contenir au moins \${min} caractères.\`,
});`}
                />
                <p>
                    A message is a string, or a function of its parameters and the locale. <k-code>plural</k-code> picks
                    a word by the locale's plural rules.
                </p>
                <k-code-block
                    language="javascript"
                    controls="copy"
                    code={`import { plural, registerTranslation } from "${kallistoPackage}";

registerTranslation("pl", {
  tooShort: ({ min }, locale) =>
    \`Wpisz co najmniej \${min} \${plural(locale, min, { one: "znak", few: "znaki", other: "znaków" })}.\`,
});`}
                />
                <p>
                    Components on the page update when a translation is registered for the page's language, and when the{" "}
                    <k-code>lang</k-code> changes.
                </p>
            </k-section>

            <k-section label="Translations as modules" link indent:desktop flex="column" gap="card">
                <p>
                    A translation can be its own module that registers itself, so a page loads only the languages it
                    uses. French is included.
                </p>
                <k-code-block
                    language="javascript"
                    controls="copy"
                    code={`import "${kallistoPackage}/i18n/languages/fr";`}
                />
            </k-section>
        </Layout>
    );
}
