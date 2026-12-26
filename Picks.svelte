<script lang="ts" module>
	export interface Pick {
		key: string;
		label: string;
		/** the label a narrow row says instead: 24 h for 24 hours */
		short?: string;
		/** a fact about the thing behind the pill — how many, how long, what year */
		note?: string;
	}
</script>

<script lang="ts">
	import type { Snippet } from 'svelte';
	import { follow } from './follow';

	// A small set, chosen among: one of them, or as many as you like. Pills
	// rather than checkboxes because the same row has to work under a mouse and
	// under a D-pad, where a tick box the size of a word is a target and a tick
	// box the size of a tick is not.
	//
	// A choice of one stays one row. Where it does not fit it says each choice
	// shorter — the pick's `short`, then as much of the word as there is room
	// for — instead of breaking into two rows that read as two questions. A
	// set chosen from in any number is a list, and takes the rows it needs.
	//
	// Choosing all of a set is a choice of its own, so `all` gives it one press
	// instead of asking for eight.

	let {
		picks,
		chosen = $bindable(),
		many = false,
		all = '',
		disabled = false,
		wrap = many,
		small = false,
		face,
		onpick
	}: {
		picks: Pick[];
		/** the keys chosen, in the order they were chosen */
		chosen: string[];
		many?: boolean;
		/** the label of the take-everything pill; absent means no such pill */
		all?: string;
		disabled?: boolean;
		/** it takes the rows it needs; unset, only a set of many does */
		wrap?: boolean;
		/** a choice that only tunes what is already shown, a chart's range, and
		 *  must not weigh as much as the thing itself */
		small?: boolean;
		/** a pill that shows more than its word — a sign, a dot for something
		 *  live behind it; the label stays what a screen reader says */
		face?: Snippet<[Pick]>;
		/** told which pill was pressed, for a choice that acts rather than
		 *  merely being recorded. A row that saves as you press it cannot use
		 *  the bound value: that fires on the way in as well. */
		onpick?: (key: string) => void;
	} = $props();

	let every = $derived(picks.length > 0 && chosen.length === picks.length);

	let row = $state<HTMLElement>();
	// the width the full labels asked for when they last did not fit; the row
	// goes back to them only once it has that much, or it would flip for ever
	let need = $state(0);
	let room = $state(0);
	const tight = $derived(!wrap && need > room);

	const said = $derived(picks.map((p) => p.label).join('\n'));
	$effect(() => {
		follow(said);
		need = 0;
	});
	$effect(() => {
		if (!row || wrap) return;
		const seen = new ResizeObserver(() => {
			if (!row) return;
			room = row.clientWidth;
			if (!tight && row.scrollWidth > row.clientWidth) need = row.scrollWidth;
		});
		seen.observe(row);
		return () => { seen.disconnect(); };
	});
	// labels that changed are measured once drawn
	$effect(() => {
		if (!row || wrap || need) return;
		room = row.clientWidth;
		if (row.scrollWidth > row.clientWidth) need = row.scrollWidth;
	});

	function press(key: string) {
		if (!many) chosen = [key];
		else chosen = chosen.includes(key) ? chosen.filter((k) => k !== key) : [...chosen, key];
		onpick?.(key);
	}
</script>

<div class="picks" class:wrap class:tight class:small bind:this={row}>
	{#if many && all}
		<button
			type="button"
			class="pick"
			class:on={every}
			{disabled}
			onclick={() => (chosen = every ? [] : picks.map((p) => p.key))}
		>
			{all}
		</button>
	{/if}
	{#each picks as pick (pick.key)}
		<button
			type="button"
			class="pick"
			class:on={chosen.includes(pick.key)}
			aria-pressed={many ? chosen.includes(pick.key) : undefined}
			aria-label={face || tight ? pick.label : undefined}
			title={tight && !face ? pick.label : undefined}
			{disabled}
			onclick={() => { press(pick.key); }}
		>
			{#if face}{@render face(pick)}{:else}<span class="word">{tight ? (pick.short ?? pick.label) : pick.label}</span>{/if}{#if pick.note}<span class="note">{pick.note}</span>{/if}
		</button>
	{/each}
</div>

<style>
	.picks {
		display: flex;
		gap: 0.4rem;
		min-width: 0;
		max-width: 100%;
	}
	.picks.wrap {
		flex-wrap: wrap;
	}
	.pick {
		flex: none;
		white-space: nowrap;
		display: inline-flex;
		align-items: baseline;
		gap: 0.4rem;
		padding: 0.35rem 0.9rem;
		/* grown in padding, not height, so the label and its note keep one baseline */
		padding-block: max(0.35rem, calc((var(--tap) - 1lh - 2px) / 2));
		border-radius: var(--radius-pill);
		border: 1px solid var(--border);
		background: transparent;
		color: inherit;
		font: inherit;
		font-size: var(--field-fs, 1em);
		cursor: pointer;
	}
	.pick:hover:not(:disabled) {
		border-color: var(--accent);
	}
	.pick:disabled {
		opacity: 0.55;
		cursor: default;
	}
	.pick.on {
		background: var(--accent);
		border-color: var(--accent);
		color: var(--bg);
	}
	.small {
		gap: 0.2rem;
	}
	.small .pick {
		padding-inline: 0.5rem;
		font-size: var(--fs-s);
	}
	.tight {
		gap: 0.25rem;
	}
	.tight .pick {
		flex: 0 1 auto;
		min-width: 2.5rem;
		padding-inline: 0.6rem;
	}
	.tight .word {
		min-width: 0;
		overflow: hidden;
		text-overflow: ellipsis;
	}
	.note {
		flex: none;
		font-size: 0.82em;
		opacity: 0.7;
	}
</style>
