interface EnumerationAttributeOptions<Value extends string> {
    description: RichText;
    values: readonly Value[];
    omitted: NoInfer<Value>;
}

export interface EnumerationAttributeSpec<Value extends string = string> extends EnumerationAttributeOptions<Value> {
    kind: "enumeration";
}

export interface RichText {
    text: string;
    html?: string;
}

interface TextAttributeOptions {
    description: RichText;
    omitted?: RichText;
}

export interface TextAttributeSpec extends TextAttributeOptions {
    kind: "text";
}

interface BooleanAttributeOptions {
    description: RichText;
}

export interface BooleanAttributeSpec extends BooleanAttributeOptions {
    kind: "boolean";
}

interface EventNamesAttributeOptions {
    description: RichText;
}

export interface EventNamesAttributeSpec extends EventNamesAttributeOptions {
    kind: "eventNames";
}

interface ExtendedSelectorAttributeOptions {
    description: RichText;
    omitted?: RichText;
}

export interface ExtendedSelectorAttributeSpec extends ExtendedSelectorAttributeOptions {
    kind: "extendedSelector";
}

interface TimespanAttributeOptions {
    description: RichText;
    omitted?: RichText;
}

export interface TimespanAttributeSpec extends TimespanAttributeOptions {
    kind: "timespan";
}

export type AttributeSpec =
    | EnumerationAttributeSpec
    | TextAttributeSpec
    | BooleanAttributeSpec
    | EventNamesAttributeSpec
    | ExtendedSelectorAttributeSpec
    | TimespanAttributeSpec;

export const attribute = {
    enumeration<const Value extends string>(
        options: EnumerationAttributeOptions<Value>,
    ): EnumerationAttributeSpec<Value> {
        return { kind: "enumeration", ...options };
    },
    text(options: TextAttributeOptions): TextAttributeSpec {
        return { kind: "text", ...options };
    },
    boolean(options: BooleanAttributeOptions): BooleanAttributeSpec {
        return { kind: "boolean", ...options };
    },
    eventNames(options: EventNamesAttributeOptions): EventNamesAttributeSpec {
        return { kind: "eventNames", ...options };
    },
    extendedSelector(options: ExtendedSelectorAttributeOptions): ExtendedSelectorAttributeSpec {
        return { kind: "extendedSelector", ...options };
    },
    timespan(options: TimespanAttributeOptions): TimespanAttributeSpec {
        return { kind: "timespan", ...options };
    },
};

export type AttributeValue<
    Spec extends { attributes: Record<string, AttributeSpec> },
    Name extends keyof Spec["attributes"],
> =
    Spec["attributes"][Name] extends EnumerationAttributeSpec<infer Value>
        ? Value
        : Spec["attributes"][Name] extends TextAttributeSpec
          ? string
          : never;
