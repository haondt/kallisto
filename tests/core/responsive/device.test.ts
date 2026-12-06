import { afterEach, beforeEach, expect, test } from "bun:test";
import { KallistoElement } from "../../../src/core/base/element.ts";
import { DeviceController } from "../../../src/core/responsive/device.ts";

const DESKTOP_VIEWPORT_WIDTH = 1400;
const MOBILE_VIEWPORT_WIDTH = 390;

class DeviceProbe extends KallistoElement {
    #deviceController = new DeviceController(this);

    get resolvedDevice() {
        return this.#deviceController.device;
    }
}
customElements.define("k-test-device-probe", DeviceProbe);

function setViewportWidth(width: number) {
    (window as unknown as { happyDOM: { setViewport(viewport: { width: number }): void } }).happyDOM.setViewport({
        width,
    });
}

function mount(markup: string) {
    document.body.innerHTML = markup;
    return document.querySelector("#probe") as DeviceProbe;
}

beforeEach(() => setViewportWidth(DESKTOP_VIEWPORT_WIDTH));

afterEach(() => {
    document.body.innerHTML = "";
});

test("follows the viewport when nothing is set", () => {
    const probe = mount(`<k-test-device-probe id="probe"></k-test-device-probe>`);
    expect(probe.resolvedDevice).toBe("desktop");
    setViewportWidth(MOBILE_VIEWPORT_WIDTH);
    expect(probe.resolvedDevice).toBe("mobile");
});

test("device applies to the element it is on, and not to the ones inside", () => {
    const probe = mount(`
        <k-test-device-probe id="outer" device="mobile">
            <k-test-device-probe id="probe"></k-test-device-probe>
        </k-test-device-probe>
    `);
    expect((document.querySelector("#outer") as DeviceProbe).resolvedDevice).toBe("mobile");
    expect(probe.resolvedDevice).toBe("desktop");
});

test("device:inherited applies to the element it is on and the ones inside", () => {
    const probe = mount(`
        <k-test-device-probe id="outer" device:inherited="mobile">
            <div><k-test-device-probe id="probe"></k-test-device-probe></div>
        </k-test-device-probe>
    `);
    expect((document.querySelector("#outer") as DeviceProbe).resolvedDevice).toBe("mobile");
    expect(probe.resolvedDevice).toBe("mobile");
});

test("the nearest device:inherited wins", () => {
    setViewportWidth(MOBILE_VIEWPORT_WIDTH);
    const probe = mount(`
        <k-test-device-probe device:inherited="mobile">
            <k-test-device-probe device:inherited="desktop">
                <k-test-device-probe id="probe"></k-test-device-probe>
            </k-test-device-probe>
        </k-test-device-probe>
    `);
    expect(probe.resolvedDevice).toBe("desktop");
});

test("an element's own device beats the one it inherits and the one it gives", () => {
    const probe = mount(`
        <k-test-device-probe device:inherited="mobile">
            <k-test-device-probe id="probe" device="desktop" device:inherited="mobile">
                <k-test-device-probe id="inner"></k-test-device-probe>
            </k-test-device-probe>
        </k-test-device-probe>
    `);
    expect(probe.resolvedDevice).toBe("desktop");
    expect((document.querySelector("#inner") as DeviceProbe).resolvedDevice).toBe("mobile");
});

test("auto follows the viewport inside a forced scope", () => {
    const probe = mount(`
        <k-test-device-probe device:inherited="mobile">
            <k-test-device-probe id="probe" device="auto"></k-test-device-probe>
            <k-test-device-probe device:inherited="auto">
                <k-test-device-probe id="inner"></k-test-device-probe>
            </k-test-device-probe>
        </k-test-device-probe>
    `);
    expect(probe.resolvedDevice).toBe("desktop");
    expect((document.querySelector("#inner") as DeviceProbe).resolvedDevice).toBe("desktop");
});

test("setting, changing and removing device:inherited updates the elements inside", async () => {
    const probe = mount(`
        <k-test-device-probe id="outer">
            <k-test-device-probe id="middle">
                <k-test-device-probe id="probe"></k-test-device-probe>
            </k-test-device-probe>
        </k-test-device-probe>
    `);
    const outer = document.querySelector("#outer") as DeviceProbe;
    const middle = document.querySelector("#middle") as DeviceProbe;
    expect(probe.resolvedDevice).toBe("desktop");

    outer.setAttribute("device:inherited", "mobile");
    expect(probe.resolvedDevice).toBe("mobile");

    middle.setAttribute("device:inherited", "desktop");
    expect(probe.resolvedDevice).toBe("desktop");
    await middle.updateComplete;

    middle.removeAttribute("device:inherited");
    expect(probe.resolvedDevice).toBe("mobile");

    outer.removeAttribute("device:inherited");
    expect(probe.resolvedDevice).toBe("desktop");
});

test("device:inherited is only an attribute, and is never written to an element", async () => {
    const probe = mount(`<k-test-device-probe id="probe"></k-test-device-probe>`);
    expect("deviceInherited" in probe).toBe(false);
    probe.setAttribute("device:inherited", "mobile");
    await probe.updateComplete;
    expect(probe.getAttribute("device:inherited")).toBe("mobile");
    expect(probe.resolvedDevice).toBe("mobile");
});
