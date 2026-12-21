// Copyright (c) 2026 Adrián Romero
// SPDX-License-Identifier: MIT

const logos = import.meta.env.BASE_URL + "images/logos/";

export default function AppBrand(props: { compact?: boolean }) {
    return (
        <span
            class="chinchon-brand"
            classList={{ "chinchon-brand-compact": props.compact }}
        >
            <img
                src={logos + "chinchon-title.webp"}
                alt="Chinchón y más"
                width="1172"
                height="342"
                draggable={false}
            />
            <img
                class="chinchon-signature"
                src={logos + "y-mas.svg"}
                alt=""
                draggable={false}
            />
        </span>
    );
}
