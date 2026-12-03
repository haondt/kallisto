import type { ReactNode } from "react";
import type { CardContent } from "../../../../scenarios/cards";

export function CardItem({ content, children }: { content: CardContent; children?: ReactNode }) {
    return (
        <div className="card" data-perf-item>
            <h2 className="card-title">{content.title}</h2>
            <button className="button" type="button">
                {content.buttonLabel}
            </button>
            <span className="chip">{content.chipLabel}</span>
            <label className="field">
                <span className="field-label">{content.fieldLabel}</span>
                <input className="field-control" type="text" placeholder={content.fieldPlaceholder} />
            </label>
            {children}
        </div>
    );
}

export function NestedCards({ contents, index = 0 }: { contents: CardContent[]; index?: number }) {
    return (
        <CardItem content={contents[index] as CardContent}>
            {index + 1 < contents.length && <NestedCards contents={contents} index={index + 1} />}
        </CardItem>
    );
}
