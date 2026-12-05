import type { ReactiveController, ReactiveControllerHost } from "lit";
import type { KallistoElement } from "../base/element.ts";
import { ContextConsumer, ContextProvider, createContext } from "../context.ts";
import type { Teardown } from "../function.ts";
import { createSharedListener } from "../shared-listener.ts";
import { BREAKPOINTS } from "./breakpoints.ts";
import { DEVICES, type Device, type ResolvedDevice } from "./devices.ts";

/** The attribute for the device the element acts as, whatever the viewport is. `auto` follows the viewport, and unset follows what is set around the element. */
export const DEVICE_ATTRIBUTE = "device";

/** `device`, for the element and the ones inside it. */
export const DEVICE_INHERITED_ATTRIBUTE = "device:inherited";

/** The device set on the nearest element around the one asking. */
export const DEVICE_CONTEXT = createContext<Device | null>("kallisto-device", null);

/** Gives a device to every element inside the host. With none of its own to give, it passes on the one given to the host. */
export class DeviceScope {
    #ownDevice: Device | null = null;
    #surroundingDevice: Device | null = null;
    #provider: ContextProvider<Device | null>;

    constructor(host: ReactiveControllerHost & HTMLElement) {
        this.#provider = new ContextProvider(host, DEVICE_CONTEXT);
        this.#provider.takeConsumersAlreadyInside();
        new ContextConsumer(host, DEVICE_CONTEXT, (device) => {
            this.#surroundingDevice = device;
            this.#provideDevice();
        });
    }

    get device() {
        return this.#ownDevice;
    }

    set device(device: Device | null) {
        this.#ownDevice = device;
        this.#provideDevice();
    }

    #provideDevice() {
        this.#provider.publish(this.#ownDevice ?? this.#surroundingDevice);
    }
}

let mobileViewport: MediaQueryList | undefined;

function getMobileViewport() {
    mobileViewport ??= window.matchMedia(`screen and ${BREAKPOINTS.mobile}`);
    return mobileViewport;
}

const viewportChanges = createSharedListener((notify) => {
    const viewport = getMobileViewport();
    viewport.addEventListener("change", notify);
    return () => viewport.removeEventListener("change", notify);
});

/**
 * Resolves the device its host acts as: the host's `device`, then its `device:inherited`, then the one given by the
 * nearest element around it, then the viewport. Re-renders the host when the device changes, and sets it as a custom
 * state on the host, for `:host(:state(mobile))`.
 */
export class DeviceController implements ReactiveController {
    #host: KallistoElement;
    #states: CustomStateSet | undefined;
    #surroundingDevice: ContextConsumer<Device | null>;
    #stopListeningForViewportChange: Teardown | undefined;

    constructor(host: KallistoElement) {
        this.#host = host;
        this.#states = host.elementInternals.states;
        this.#surroundingDevice = new ContextConsumer(host, DEVICE_CONTEXT);
        host.addController(this);
    }

    get device(): ResolvedDevice {
        const device =
            (this.#host.getAttribute(DEVICE_ATTRIBUTE) as Device | null) ??
            (this.#host.getAttribute(DEVICE_INHERITED_ATTRIBUTE) as Device | null) ??
            this.#surroundingDevice.value;
        if (device === DEVICES.mobile || device === DEVICES.desktop) return device;
        return getMobileViewport().matches ? DEVICES.mobile : DEVICES.desktop;
    }

    get isMobile() {
        return this.device === DEVICES.mobile;
    }

    hostConnected() {
        this.#stopListeningForViewportChange = viewportChanges.listen(this.#requestHostUpdate);
    }

    hostDisconnected() {
        this.#stopListeningForViewportChange?.();
        this.#stopListeningForViewportChange = undefined;
    }

    hostUpdate() {
        for (const device of [DEVICES.mobile, DEVICES.desktop]) {
            if (device === this.device) this.#states?.add(device);
            else this.#states?.delete(device);
        }
    }

    #requestHostUpdate = () => this.#host.requestUpdate();
}
