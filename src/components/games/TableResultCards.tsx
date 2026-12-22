import { For } from "solid-js";
import PlayingCard from "../cards/PlayingCard";

export default function TableResultCards(props: {
    cards: Parameters<typeof PlayingCard>[0][];
}) {
    return (
        <div class="table-result-cards">
            <For each={props.cards}>
                {card => (
                    <div>
                        <PlayingCard {...card} />
                    </div>
                )}
            </For>
        </div>
    );
}
