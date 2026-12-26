import {
    ArrowDownNarrowWide,
    ArrowDownWideNarrow,
    ArrowLeftToLine,
    ArrowRightToLine,
    Check,
    ChevronDown,
    CircleCheck,
    CircleExclamationPoint,
    Copy,
    Dot,
    Gem,
    Hash,
    Info,
    LoaderCircle,
    Menu,
    OctagonAlert,
    SquareExclamationPoint,
    TriangleAlert,
    WrapText,
    X,
} from "lucide-static";
import { getLogger } from "../../core/log.ts";
import { K_ICON } from "./icon.tag.ts";
import { registerIcon, registerLucideIcons, tryGetRegisteredIcon } from "./registry.ts";
import { tryGetRemoteIcon } from "./remote.ts";
import { isValidIconName } from "./utils.ts";

const logger = getLogger(K_ICON);

registerLucideIcons({
    ArrowDownNarrowWide,
    ArrowDownWideNarrow,
    ArrowLeftToLine,
    ArrowRightToLine,
    Check,
    ChevronDown,
    CircleCheck,
    CircleExclamationPoint,
    Copy,
    Dot,
    Gem,
    Hash,
    Info,
    LoaderCircle,
    Menu,
    OctagonAlert,
    SquareExclamationPoint,
    TriangleAlert,
    WrapText,
    X,
});

export async function tryGetIcon(name: string): Promise<string | null> {
    if (!isValidIconName(name)) {
        logger.warnOnce(`invalid icon name "${name}"`);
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
