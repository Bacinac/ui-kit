<script lang="ts">
	// One thing in a list, on one line: its name, its state when it has one to
	// tell, the one control that is touched often, and a menu for the rest. What
	// is set once — a type, a room, an address — is inside it and shown when the
	// line is pressed. A row built by hand grew a second line each time a page
	// had one more fact to show, until a list of ten things filled a screen.

	import type { Snippet } from 'svelte';
	import Menu, { type MenuItem } from './Menu.svelte';

	let {
		name,
		head,
		state: mark,
		value,
		menu,
		open = $bindable(false),
		plain = false,
		ontoggle,
		children
	}: {
		/** what the thing is called */
		name?: string;
		/** the name when it is more than a word — a sign before it */
		head?: Snippet;
		/** its `State`, and nothing when it simply works */
		state?: Snippet;
		/** what is read or touched often enough to stay on the line: a value, a switch */
		value?: Snippet;
		/** what is done to it seldom; removing is one of these, marked `danger` */
		menu?: MenuItem[];
		open?: boolean;
		/** no sign that it opens: a list where every line opens the same way */
		plain?: boolean;
		/** told what the person chose, for a list that keeps one row open */
		ontoggle?: (open: boolean) => void;
		/** what opens under the line; without it the row does not open */
		children?: Snippet;
	} = $props();

	function toggle() {
		open = !open;
		ontoggle?.(open);
	}
</script>

{#snippet face()}
	{#if head}{@render head()}{:else}<span class="name">{name}</span>{/if}
	{#if mark}{@render mark()}{/if}
{/snippet}

<div class="row" class:open class:plain>
	<div class="line">
		{#if children}
			<button type="button" class="head" aria-expanded={open} onclick={toggle}>
				{#if !plain}<span class="caret" class:down={open} aria-hidden="true">›</span>{/if}
				{@render face()}
			</button>
		{:else}
			<div class="head">{@render face()}</div>
		{/if}
		{#if value}<div class="value">{@render value()}</div>{/if}
		{#if menu?.length}<Menu items={menu} label={name} />{/if}
	</div>
	{#if children && open}
		<div class="inside">{@render children()}</div>
	{/if}
</div>

<style>
	.row {
		border-bottom: 1px solid var(--border);
	}
	.row:last-child {
		border-bottom: none;
	}
	.line {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		min-height: max(var(--tap), 2.5rem);
	}
	.head {
		flex: 1;
		min-width: 0;
		display: flex;
		align-items: center;
		gap: 0.6rem;
		align-self: stretch;
		padding: 0;
		border: none;
		background: none;
		color: inherit;
		font: inherit;
		text-align: left;
		white-space: nowrap;
		overflow: hidden;
	}
	button.head {
		cursor: pointer;
	}
	button.head:hover .name {
		color: var(--accent);
	}
	/* the ring would be cut by the line's own clipping */
	button.head:focus-visible {
		outline-offset: -3px;
	}
	.name {
		flex: 0 1 auto;
		min-width: 3ch;
		overflow: hidden;
		text-overflow: ellipsis;
		font-weight: 600;
	}
	.caret {
		flex: none;
		color: var(--muted);
		font-size: var(--fs-l);
		line-height: 1;
		transition: transform 0.12s ease;
	}
	.caret.down {
		transform: rotate(90deg);
	}
	.value {
		flex: none;
		display: flex;
		align-items: center;
		gap: 0.5rem;
		max-width: 60%;
		font-size: var(--fs-m);
	}
	.plain .inside {
		padding-left: 0;
	}
	.inside {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
		padding: 0.25rem 0 0.9rem 1.25rem;
	}
</style>
