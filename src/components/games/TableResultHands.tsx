import { createUniqueId, type JSX } from "solid-js";

export default function TableResultHands(props: {
    title: string;
    children: JSX.Element;
}) {
    const headingId = createUniqueId();
    return (
        <>
            <h3 id={headingId}>{props.title}</h3>
            <div
                class="table-result-hands"
                role="region"
                aria-labelledby={headingId}
                tabindex="0"
            >
                <div class="table-result-grid">{props.children}</div>
            </div>
        </>
    );
}
