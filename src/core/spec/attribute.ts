interface EnumerationAttributeOptions<Value extends string> {
    description: string;
    values: readonly Value[];
    omitted: NoInfer<Value>;
}

export interface EnumerationAttributeSpec<Value extends string = string> extends EnumerationAttributeOptions<Value> {
    kind: "enumeration";
}

interface TextAttributeOptions {
    description: string;
}

export interface TextAttributeSpec extends TextAttributeOptions {
    kind: "text";
}

export type AttributeSpec = EnumerationAttributeSpec | TextAttributeSpec;

export const attribute = {
    enumeration<const Value extends string>(
        options: EnumerationAttributeOptions<Value>,
    ): EnumerationAttributeSpec<Value> {
        return { kind: "enumeration", ...options };
    },
    text(options: TextAttributeOptions): TextAttributeSpec {
        return { kind: "text", ...options };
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
