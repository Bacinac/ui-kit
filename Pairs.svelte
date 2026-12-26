<script lang="ts" module>
	export interface Pair {
		label: string;
		value: string | number;
	}
</script>

<script lang="ts">
	// What is known about a thing, as label and value side by side: a type, a
	// room, an address. Set under one another they made a card four lines tall
	// to say four short things; in a line they are read the way they are said.

	import { formatNumber } from './i18n.svelte';

	let { pairs }: { pairs: Pair[] } = $props();
</script>

<dl class="pairs">
	{#each pairs as pair (pair.label)}
		<div>
			<dt>{pair.label}</dt>
			<dd>{typeof pair.value === 'number' ? formatNumber(pair.value) : pair.value}</dd>
		</div>
	{/each}
</dl>

<style>
	.pairs {
		display: flex;
		flex-wrap: wrap;
		gap: 0.25rem 1.25rem;
		margin: 0;
		font-size: var(--fs-s);
	}
	.pairs > div {
		display: flex;
		align-items: baseline;
		gap: 0.4em;
		min-width: 0;
	}
	dt {
		color: var(--muted);
		white-space: nowrap;
	}
	dt::after {
		content: ':';
	}
	dd {
		margin: 0;
		min-width: 0;
		overflow-wrap: anywhere;
	}
</style>
