/** What `device` can be set to. `auto` follows the viewport, whatever is set around the element. */
export const DEVICES = { mobile: "mobile", desktop: "desktop", auto: "auto" } as const;
export type Device = (typeof DEVICES)[keyof typeof DEVICES];
/** The device an element acts as. Also the custom state that a `DeviceController` sets on its host. */
export type ResolvedDevice = Exclude<Device, typeof DEVICES.auto>;
