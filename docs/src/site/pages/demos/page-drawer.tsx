import { LayoutDemoCard } from "../../components/layout-demo-card.tsx";
import { Page } from "../../page.tsx";

// Shown in an iframe on the k-page page: the drawer is a modal dialog, which covers the whole viewport.
export default function PageDrawerDemo() {
    return (
        <Page title="Sidebar drawer">
            <k-device value="mobile">
                <k-page flow="fill">
                    <LayoutDemoCard padding="b" slot="header">
                        <k-code>header</k-code>
                    </LayoutDemoCard>
                    <LayoutDemoCard fill slot="sidebar" padding="l">
                        <div style="width:10rem;" class="flex justify-content-center">
                            <k-code>sidebar</k-code>
                        </div>
                    </LayoutDemoCard>
                    <LayoutDemoCard fill padding="t">
                        default
                    </LayoutDemoCard>
                </k-page>
            </k-device>
        </Page>
    );
}
