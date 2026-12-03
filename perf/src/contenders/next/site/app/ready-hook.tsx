"use client";

import { useEffect } from "react";
import { PERF_READY_EVENT } from "../../../../ready";

// Runs once the page is hydrated
export function ReadyHook() {
    useEffect(() => {
        window.dispatchEvent(new Event(PERF_READY_EVENT));
    }, []);
    return null;
}
