import {
    ArrowDownNarrowWide,
    ArrowDownWideNarrow,
    ArrowLeftToLine,
    ArrowRightToLine,
    Check,
    ChevronDown,
    Copy,
    Dot,
    LoaderCircle,
    Menu,
    WrapText,
    X,
} from "lucide-static";
import { registerIcon, registerLucideIcons, tryGetRegisteredIcon } from "./registry.ts";
import { tryGetRemoteIcon } from "./remote.ts";
import { isValidIconName, warnOnce } from "./utils.ts";

registerLucideIcons({
    ArrowDownNarrowWide,
    ArrowDownWideNarrow,
    ArrowLeftToLine,
    ArrowRightToLine,
    Check,
    ChevronDown,
    Copy,
    Dot,
    LoaderCircle,
    Menu,
    WrapText,
    X,
});

export async function tryGetIcon(name: string): Promise<string | null> {
    if (!isValidIconName(name)) {
        warnOnce(`invalid icon name "${name}"`);
        return null;
    }
    const registered = tryGetRegisteredIcon(name);
    if (registered) return registered;

    const remote = await tryGetRemoteIcon(name);
    if (!remote) return null;

    const remoteCleaned = registerIcon(name, remote);
    if (!remoteCleaned) return null;

    return remoteCleaned;
}
