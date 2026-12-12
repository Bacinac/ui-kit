<script lang="ts" module>
	export type MenuItem = {
		label: string;
		onpick?: () => void;
		/** a way somewhere rather than a thing done */
		href?: string;
		/** it does not come back — removing, forgetting. Drawn like the others
		    until pressed; then it asks once, in red, and the second press does it */
		danger?: boolean;
		disabled?: boolean;
	};
</script>

<script lang="ts">
	// What can be done to a row but seldom is, behind one mark at its end, so a
	// list is names and states rather than a column of buttons. Removing lives
	// here too, and is not red until it is asked for: a red button on every row
	// says every row is in trouble.

	import { t } from './i18n.svelte';
	import { layer } from './layers';

	let {
		items,
		label
	}: {
		items: MenuItem[];
		/** what the menu is of, when "more" is not enough for a screen reader */
		label?: string;
	} = $props();

	const PATIENCE = 4000;

	let open = $state(false);
	// by its word, not the object: a page that builds its items as it draws
	// hands over new ones each time, and the armed one must survive that
	let armed = $state<string>();
	let timer: ReturnType<typeof setTimeout> | undefined;
	let root = $state<HTMLElement>();
	let list = $state<HTMLElement>();
	// under its mark, unless that would put it past the foot of the window
	let up = $state(false);

	function disarm() {
		armed = undefined;
		clearTimeout(timer);
	}

	function close() {
		open = false;
		disarm();
	}

	$effect(() => {
		if (!open) return;
		const mine = layer(() => {
			close();
			root?.querySelector('button')?.focus();
		});
		const key = (e: KeyboardEvent) => {
			if (e.key === 'Escape' && mine.top()) {
				e.stopPropagation();
				mine.drop();
				close();
				root?.querySelector('button')?.focus();
			}
		};
		window.addEventListener('keydown', key, true);
		return () => {
			window.removeEventListener('keydown', key, true);
			mine.drop();
		};
	});

	$effect(() => {
		if (!open || !list) return void (up = false);
		const r = list.getBoundingClientRect();
		up = r.bottom > innerHeight - 8 && r.top - r.height > 8;
		choices()[0]?.focus();
	});

	$effect(() => disarm);

	const choices = () =>
		[...(list?.querySelectorAll<HTMLElement>('[role="menuitem"]:not(:disabled)') ?? [])];

	function walk(e: KeyboardEvent) {
		if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
		e.preventDefault();
		const all = choices();
		const at = all.indexOf(document.activeElement as HTMLElement);
		all[(at + (e.key === 'ArrowDown' ? 1 : -1) + all.length) % all.length]?.focus();
	}

	function pick(item: MenuItem) {
		if (item.danger && armed !== item.label) {
			armed = item.label;
			clearTimeout(timer);
			timer = setTimeout(disarm, PATIENCE);
			return;
		}
		close();
		item.onpick?.();
	}

	function away(e: MouseEvent) {
		if (open && !root?.contains(e.target as Node)) close();
	}
</script>

<svelte:window onclick={away} />

<span class="menu" bind:this={root}>
	<button
		type="button"
		class="mark"
		aria-label={label ?? t('menu.more')}
		aria-haspopup="menu"
		aria-expanded={open}
		onclick={() => (open ? close() : (open = true))}
	>
		<span class="dots" aria-hidden="true">⋯</span>
	</button>
	{#if open}
		<!-- svelte-ignore a11y_no_static_element_interactions -->
		<span class="list" class:up role="menu" tabindex="-1" bind:this={list} onkeydown={walk}>
			{#each items as item (item.label)}
				{#if item.href}
					<a role="menuitem" href={item.href} onclick={close}>{item.label}</a>
				{:else}
					<button
						type="button"
						role="menuitem"
						class:armed={armed === item.label}
						disabled={item.disabled}
						onclick={() => pick(item)}
					>
						{armed === item.label ? `${item.label}: ${t('common.confirm')}` : item.label}
					</button>
				{/if}
			{/each}
		</span>
	{/if}
</span>

<style>
	.menu {
		position: relative;
		display: inline-flex;
		flex: none;
	}
	.mark {
		display: grid;
		place-items: center;
		width: max(var(--tap), 1.75rem);
		height: max(var(--tap), 1.75rem);
		padding: 0;
		border: 1px solid transparent;
		border-radius: 6px;
		background: none;
		color: var(--muted);
		font: inherit;
		cursor: pointer;
	}
	.dots {
		font-size: var(--fs-xl);
		line-height: 1;
	}
	.mark:hover,
	.mark[aria-expanded='true'] {
		border-color: var(--border);
		color: var(--text);
	}
	.list {
		position: absolute;
		top: calc(100% + 0.25rem);
		right: 0;
		z-index: 20;
		display: flex;
		flex-direction: column;
		min-width: 10rem;
		padding: 0.25rem;
		border: 1px solid var(--border);
		border-radius: var(--radius-s);
		background: var(--surface-2);
		box-shadow: var(--shadow-m);
	}
	.list.up {
		top: auto;
		bottom: calc(100% + 0.25rem);
	}
	[role='menuitem'] {
		display: flex;
		align-items: center;
		min-height: max(var(--tap), 2rem);
		padding: 0.3rem 0.75rem;
		border: none;
		border-radius: 6px;
		background: none;
		color: var(--text);
		font: inherit;
		font-size: var(--fs-m);
		text-align: left;
		text-decoration: none;
		white-space: nowrap;
		cursor: pointer;
	}
	[role='menuitem']:hover:not(:disabled),
	[role='menuitem']:focus-visible {
		background: color-mix(in srgb, var(--accent) 12%, transparent);
		outline: none;
	}
	[role='menuitem']:disabled {
		opacity: 0.55;
		cursor: default;
	}
	.armed {
		color: var(--danger);
		font-weight: 600;
	}
	[role='menuitem'].armed:hover,
	[role='menuitem'].armed:focus-visible {
		background: color-mix(in srgb, var(--danger) 12%, transparent);
	}
</style>
