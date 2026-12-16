import type { PropertyDeclaration } from "lit";
import { property as litProperty } from "lit/decorators.js";

const declaredDefaults = new WeakMap<PropertyDeclaration, unknown>();

/** The value a property's field was given, or `undefined` if it wasn't declared with this module's `property`. */
export function getDeclaredDefault(options: PropertyDeclaration) {
    return declaredDefaults.get(options);
}

export type KallistoPropertyDeclaration = PropertyDeclaration & {
    /** An attribute given with no value is treated as if it were omitted: the property returns to its default. */
    emptyMeansOmitted?: boolean;
};

interface PropertyDecorator {
    <This, Value>(
        target: ClassAccessorDecoratorTarget<This, Value>,
        context: ClassAccessorDecoratorContext<This, Value>,
    ): ClassAccessorDecoratorResult<This, Value>;
    <This, Value>(
        target: (this: This, value: Value) => void,
        context: ClassSetterDecoratorContext<This, Value>,
    ): (this: This, value: Value) => void;
}

/**
 * Lit's `@property`, which also records the value of the property's field. A field's value is the one place that
 * holds a property's default before an attribute or a script touches the element, so it is taken when the first
 * element is constructed. A setter has no field, so it records nothing.
 */
export function property(options: KallistoPropertyDeclaration = {}): PropertyDecorator {
    // `@property()` with no options shares Lit's one default object, which can't tell the properties apart.
    const own = { ...options };
    const decorate = litProperty(own) as unknown as PropertyDecorator;
    return ((target: never, context: ClassAccessorDecoratorContext | ClassSetterDecoratorContext) => {
        if (context.kind !== "accessor") return decorate(target, context);
        const result = decorate(target, context);
        const litInit = result.init;
        return {
            ...result,
            init(this: unknown, value: unknown) {
                if (!declaredDefaults.has(own)) declaredDefaults.set(own, value);
                return litInit ? litInit.call(this, value) : value;
            },
        };
    }) as PropertyDecorator;
}
