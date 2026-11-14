import { ContextConsumer, ContextProvider, createContext } from "@lit/context";
import type { ReactiveController, ReactiveControllerHost } from "lit";
import type { KallistoElement } from "../base/element.ts";
import "../context.ts";
import { BREAKPOINTS } from "./breakpoints.ts";
import { DEVICES, type Device, type ResolvedDevice } from "./devices.ts";

/** The Context Protocol key for the device set on the nearest element around the one asking: https://github.com/webcomponents-cg/community-protocols */
export const DEVICE_CONTEXT = createContext<Device | null>("kallisto-device");

/** Gives a device to every element inside the host. With none of its own to give, it passes on the one given to the host. */
export class DeviceScope {
    #ownDevice: Device | null = null;
    #surroundingDevice: Device | null = null;
    #provider: ContextProvider<typeof DEVICE_CONTEXT>;

    constructor(host: ReactiveControllerHost & HTMLElement) {
        this.#provider = new ContextProvider(host, { context: DEVICE_CONTEXT, initialValue: null });
        new ContextConsumer(host, {
            context: DEVICE_CONTEXT,
            subscribe: true,
            callback: (device) => {
                this.#surroundingDevice = device;
                this.#provideDevice();
            },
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
        this.#provider.setValue(this.#ownDevice ?? this.#surroundingDevice);
    }
}

/**
 * Resolves the device its host acts as: the host's `device`, then its `device:inherited`, then the one given by the
 * nearest element around it, then the viewport. Re-renders the host when the device changes, and sets it as a custom
 * state on the host, for `:host(:state(mobile))`.
 */
export class DeviceController implements ReactiveController {
    #host: KallistoElement;
    #states: CustomStateSet | undefined;
    #surroundingDevice: ContextConsumer<typeof DEVICE_CONTEXT, KallistoElement>;
    #mobileViewport = window.matchMedia(`screen and ${BREAKPOINTS.mobile}`);

    constructor(host: KallistoElement) {
        this.#host = host;
        this.#states = host.attachInternals().states;
        this.#surroundingDevice = new ContextConsumer(host, { context: DEVICE_CONTEXT, subscribe: true });
        host.addController(this);
    }

    get device(): ResolvedDevice {
        const device = this.#host.device ?? this.#host.deviceInherited ?? this.#surroundingDevice.value;
        if (device === DEVICES.mobile || device === DEVICES.desktop) return device;
        return this.#mobileViewport.matches ? DEVICES.mobile : DEVICES.desktop;
    }

    get isMobile() {
        return this.device === DEVICES.mobile;
    }

    hostConnected() {
        this.#mobileViewport.addEventListener("change", this.#requestHostUpdate);
    }

    hostDisconnected() {
        this.#mobileViewport.removeEventListener("change", this.#requestHostUpdate);
    }

    hostUpdate() {
        for (const device of [DEVICES.mobile, DEVICES.desktop]) {
            if (device === this.device) this.#states?.add(device);
            else this.#states?.delete(device);
        }
    }

    #requestHostUpdate = () => this.#host.requestUpdate();
}
