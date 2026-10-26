import { css } from "lit";

/** Prism's token classes, in the syntax colours. */
export const syntaxStyles = css`
    .token.comment,
    .token.prolog,
    .token.doctype,
    .token.cdata {
        color: var(--k-color-syntax-comment);
    }
    .token.keyword,
    .token.atrule,
    .token.tag,
    .token.boolean,
    .token.builtin,
    .token.important {
        color: var(--k-color-syntax-keyword);
    }
    .token.function,
    .token.class-name,
    .token.attr-name,
    .token.selector {
        color: var(--k-color-syntax-definition);
    }
    .token.property,
    .token.variable,
    .token.constant,
    .token.symbol {
        color: var(--k-color-syntax-name);
    }
    .token.number {
        color: var(--k-color-syntax-number);
    }
    .token.string,
    .token.char,
    .token.attr-value,
    .token.regex,
    .token.url {
        color: var(--k-color-syntax-string);
    }
    .token.punctuation {
        color: var(--k-color-syntax-punctuation);
    }
    .token.operator,
    .token.entity {
        color: var(--k-color-syntax-operator);
    }
    .token.inserted {
        color: var(--k-color-success);
    }
    .token.deleted {
        color: var(--k-color-danger);
    }
    .token.bold {
        font-weight: 600;
    }
    .token.italic {
        font-style: italic;
    }
`;
