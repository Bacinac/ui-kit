<script lang="ts" module>
	/** What a thing's state asks of whoever looks at it. Working is not among
	    them: a thing that works says nothing, so a list of healthy things is a
	    list of names. `active` is on, drawing power, playing; `attention` is on
	    its way or out of date, and says which in a word; `fault` needs somebody
	    to do something, and says why; `off` is expected to be away — asleep,
	    switched off, unplugged. */
	export type Condition = 'active' | 'attention' | 'fault' | 'off';
</script>

<script lang="ts">
	// The mark a row hangs its state on, in one vocabulary for every product:
	// red is only a fault somebody must act on, and it never stands without its
	// reason. Each page had picked its own colours for the same four things.

	import type { Snippet } from 'svelte';

	let {
		is,
		color,
		label,
		children
	}: {
		is: Condition;
		/** the thing's own colour when it is active — a lamp's light */
		color?: string;
		/** what a screen reader says for a mark with no words beside it */
		label?: string;
		/** the word, or for a fault the reason */
		children?: Snippet;
	} = $props();
</script>

<span
	class="state {is}"
	style:--own={is === 'active' ? color : undefined}
	role={children ? undefined : 'img'}
	aria-label={children ? undefined : label}
>
	<span class="dot"></span>{#if children}<span class="words">{@render children()}</span>{/if}
</span>

<style>
	.state {
		display: inline-flex;
		align-items: center;
		gap: 0.4em;
		min-width: 0;
		font-size: var(--fs-s);
		--tone: var(--muted);
		color: var(--tone);
	}
	.dot {
		flex: none;
		width: 0.6em;
		height: 0.6em;
		border-radius: 50%;
		background: var(--tone);
	}
	.words {
		min-width: 0;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.active {
		--tone: var(--own, var(--accent));
	}
	.attention {
		--tone: var(--warn);
	}
	.fault {
		--tone: var(--danger);
		font-weight: 600;
	}
	/* a product with a fainter text than --muted says so as --faint */
	.off {
		--tone: var(--faint, var(--muted));
	}
	.off .dot {
		background: none;
		border: 1px solid var(--tone);
	}
</style>
