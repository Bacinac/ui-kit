<script lang="ts" module>
	export interface Section {
		href: string;
		label: string;
		/** the inside of a 24×24 outline drawing, for the phone's bottom bar */
		icon?: string;
		/** for a section that is where you are on more addresses than its own */
		active?: boolean;
		/** shown under the section while you are in it */
		children?: Section[];
	}
	export interface AccountItem {
		label: string;
		href?: string;
		/** opens in a window of its own */
		external?: boolean;
		onpick?: () => void;
		/** only on a narrow screen, for what the top bar carries on a wide one */
		narrow?: boolean;
	}
	export interface Account {
		name: string;
		role?: string;
		href: string;
		onlogout?: () => void;
		items?: AccountItem[];
	}

	export const isHere = (s: Section, pathname: string) =>
		s.active ??
		(s.href === '/' ? pathname === '/' : pathname === s.href || pathname.startsWith(s.href + '/'));

	/** the section, or the part of one, that the address stands in, in the
	 * sidebar's own word: no page names itself */
	export function hereIn(
		sections: Section[][],
		pathname: string
	): { label: string; section: boolean } | null {
		const s = sections.flat().find((x) => isHere(x, pathname));
		const c = s?.children?.find((x) => isHere(x, pathname));
		return c ? { label: c.label, section: false } : s ? { label: s.label, section: true } : null;
	}
</script>

<script lang="ts">
	// The frame every product's pages stand in. The sidebar carries the
	// product's mark, its sections and the signature; the top bar what the
	// product alone has to say on every page and who is signed in. A phone has
	// no room for a column, so there the sections move to a bar along the bottom
	// edge, where the hand holding it is, and what does not fit goes into a sheet.
	//
	// The page scrolls, not a box inside the frame: the browser restores the
	// page's own scroll on the way back, and a phone hides its address bar only
	// for it.

	import { onDestroy, type Snippet } from 'svelte';
	import { actions } from './actions.svelte';
	import { follow } from './follow';
	import { t } from './i18n.svelte';
	import { narrow } from './narrow.svelte';
	import Signature from './Signature.svelte';
	import type { Help } from './help';

	let {
		pathname,
		sections,
		tabs,
		account,
		help,
		version = '',
		focus = false,
		title,
		brand,
		bar,
		children
	}: {
		pathname: string;
		/** groups of sections, already only what the person may see */
		sections: Section[][];
		/** which sections earn a place on the phone's bottom bar, most wanted
		 * first; the first ones in order when not said */
		tabs?: string[];
		account?: Account;
		/** the product's articles: the top bar's "?" opens the one explaining
		 * the page you are on, and the index where none does */
		help?: Help;
		/** the build, for the signature */
		version?: string;
		/** a page doing something that needs the bottom of a phone to itself */
		focus?: boolean;
		/** the page's own name, when the product names every page: the top bar
		 * then says it in place of the section, as the page's heading */
		title?: string;
		brand: Snippet;
		bar?: Snippet;
		children: Snippet;
	} = $props();

	const TABS = 4;
	const MORE =
		'<circle cx="5" cy="12" r="1.7" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.7" fill="currentColor" stroke="none"/><circle cx="19" cy="12" r="1.7" fill="currentColor" stroke="none"/>';

	const on = (s: Section) => isHere(s, pathname);

	const all = $derived(sections.flat());
	// A phone has no sidebar to light, so its top bar says where you are.
	const here = $derived(hereIn(sections, pathname));
	const tabbed = $derived.by(() => {
		const order = tabs ?? all.map((s) => s.href);
		return order
			.map((href) => all.find((s) => s.href === href))
			.filter((s): s is Section => !!s)
			.slice(0, TABS);
	});
	const rest = $derived(
		sections.map((g) => g.filter((s) => !tabbed.includes(s))).filter((g) => g.length > 0)
	);
	// a sheet holding one plain link is a tap spent on nothing; that one takes
	// the fifth place on the bar instead
	const lone = $derived.by(() => {
		const [only, ...others] = rest.flat();
		return only && others.length === 0 && !only.children ? only : null;
	});
	const onBar = $derived(lone ? [...tabbed, lone] : tabbed);
	const more = $derived(lone ? [] : rest);

	const helpHref = $derived.by(() => {
		const a = help?.forPage(pathname);
		return a ? `/help/${a.slug}` : '/help';
	});

	// Said while the frame is being made, before the page under it is: a page
	// that drew its actions until an effect told it not to would flash them.
	actions.hosts += 1;
	onDestroy(() => (actions.hosts -= 1));

	let sheet = $state(false);
	let menu = $state(false);
	let menuEl = $state<HTMLElement>();
	let acts = $state(false);
	let actsEl = $state<HTMLElement>();
	let popEl = $state<HTMLElement>();
	$effect(() => {
		follow(pathname);
		sheet = false;
		menu = false;
		acts = false;
	});

	let low = $state(0);

	function away(e: MouseEvent) {
		const at = e.target as Element;
		if (menu && !menuEl?.contains(at)) menu = false;
		// an action picked from the phone's list has been done; the list goes
		const pick = at.closest('button, a');
		const done = !!pick && !!popEl?.contains(pick) && !pick.closest('[data-stays]');
		if (acts && (!actsEl?.contains(at) || done)) acts = false;
	}
	function key(e: KeyboardEvent) {
		if (e.key !== 'Escape') return;
		menu = false;
		sheet = false;
		acts = false;
	}
</script>

<svelte:window onclick={away} onkeydown={key} />

<div class="frame" style:--shell-bar-h="{low}px">
	<aside>
		<a href="/" class="brand">{@render brand()}</a>
		<nav>
			{#each sections as group, g (g)}
				<div class="group">
					{#each group as s (s.href)}
						<a href={s.href} class:on={on(s)} aria-current={on(s) ? 'page' : undefined}>{s.label}</a>
						{#if s.children && on(s)}
							<div class="children">
								{#each s.children as c (c.href)}
									<a href={c.href} class:on={on(c)} aria-current={on(c) ? 'page' : undefined}
										>{c.label}</a
									>
								{/each}
							</div>
						{/if}
					{/each}
				</div>
			{/each}
		</nav>
		<p class="signature"><Signature {version} /></p>
	</aside>

	<div class="column">
		<header>
			<a href="/" class="brand">{@render brand()}</a>
			{#if title}<h1 class="here" class:section={here?.section && here.label === title}>{title}</h1>
			{:else if here}<span class="here" class:section={here.section}>{here.label}</span>{/if}
			<div class="bar">{@render bar?.()}</div>
			{#if actions.current}
				{#if narrow.current}
					<div class="acts" bind:this={actsEl}>
						<button
							type="button"
							class="help toggle"
							class:on={acts}
							aria-haspopup="true"
							aria-expanded={acts}
							aria-label={t('frame.actions')}
							title={t('frame.actions')}
							onclick={() => (acts = !acts)}>{@render mark(MORE)}</button
						>
						{#if acts}
							<div class="pop" bind:this={popEl}>{@render actions.current()}</div>
						{/if}
					</div>
				{:else}
					<div class="acts">{@render actions.current()}</div>
				{/if}
			{/if}
			{#if help}
				<a
					href={helpHref}
					class="help"
					class:on={pathname === '/help' || pathname.startsWith('/help/')}
					aria-label={t('help.title')}
					title={t('help.title')}
					>{@render mark(
						'<circle cx="12" cy="12" r="9.5"/><path d="M9.2 9.2a2.9 2.9 0 0 1 5.6 1c0 1.9-2.8 2.8-2.8 2.8"/><path d="M12 16.8h.01"/>'
					)}</a
				>
			{/if}
			{#if account}
				<div class="account" bind:this={menuEl}>
					<button
						type="button"
						class="badge"
						aria-haspopup="menu"
						aria-expanded={menu}
						onclick={() => (menu = !menu)}
					>
						<span class="initial">{account.name.slice(0, 1).toUpperCase()}</span>
						<span class="who">{account.name}</span>
					</button>
					{#if menu}
						<div class="menu" role="menu">
							<p class="me">
								{t('frame.signedInAs')}
								<strong>{account.name}</strong>
								{#if account.role}<span>{account.role}</span>{/if}
							</p>
							{#each account.items ?? [] as item (item.label)}
								{#if item.href}
									<a
										role="menuitem"
										href={item.href}
										class:narrow={item.narrow}
										target={item.external ? '_blank' : undefined}
										rel={item.external ? 'noopener' : undefined}
										onclick={() => (menu = false)}>{item.label}</a
									>
								{:else}
									<button
										type="button"
										role="menuitem"
										class:narrow={item.narrow}
										onclick={() => {
											menu = false;
											item.onpick?.();
										}}>{item.label}</button
									>
								{/if}
							{/each}
							<a role="menuitem" href={account.href} onclick={() => (menu = false)}
								>{t('frame.account')}</a
							>
							{#if account.onlogout}
								<button
									type="button"
									role="menuitem"
									onclick={() => {
										menu = false;
										account.onlogout?.();
									}}>{t('frame.logout')}</button
								>
							{/if}
							<!-- the sidebar carries it on a wide screen; a phone has no sidebar -->
							<p class="signature narrow"><Signature {version} /></p>
						</div>
					{/if}
				</div>
			{/if}
		</header>

		<main>
			{@render children()}
		</main>
	</div>

	{#if all.length > 1 && !focus}
		<nav class="tabs" bind:clientHeight={low}>
			{#each onBar as s (s.href)}
				<a href={s.href} class:on={on(s)} aria-current={on(s) ? 'page' : undefined}>
					{#if s.icon}{@render mark(s.icon)}{/if}
					<span>{s.label}</span>
				</a>
			{/each}
			{#if more.length}
				<button
					type="button"
					class:on={more.flat().some(on)}
					aria-expanded={sheet}
					onclick={() => (sheet = true)}
				>
					{@render mark(MORE)}
					<span>{t('frame.more')}</span>
				</button>
			{/if}
		</nav>
	{/if}

	{#if sheet}
		<button type="button" class="scrim" aria-label={t('common.close')} onclick={() => (sheet = false)}
		></button>
		<div class="sheet">
			<div class="grip"></div>
			<nav>
				{#each more as group, g (g)}
					<div class="group">
						{#each group as s (s.href)}
							<a href={s.href} class:on={on(s)} aria-current={on(s) ? 'page' : undefined}
								>{s.label}</a
							>
							{#if s.children}
								<div class="children">
									{#each s.children as c (c.href)}
										<a href={c.href} class:on={on(c)} aria-current={on(c) ? 'page' : undefined}
											>{c.label}</a
										>
									{/each}
								</div>
							{/if}
						{/each}
					</div>
				{/each}
			</nav>
		</div>
	{/if}
</div>

{#snippet mark(inside: string)}
	<svg
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		stroke-width="1.8"
		stroke-linecap="round"
		stroke-linejoin="round"
		aria-hidden="true"
	>
		<!-- eslint-disable-next-line svelte/no-at-html-tags -- path data: MORE of this file, or a section's icon as the product wrote it -->
		{@html inside}
	</svg>
{/snippet}

<style>
	.frame {
		display: flex;
		min-height: 100dvh;
		--frame-gutter: 1.5rem;
		/* said out loud because a page head has to cancel it: pinned, the head
		   rises by exactly this much */
		--shell-main-top: 1.5rem;
		/* The sidebar's mark sits in a band as tall as the top bar, so the line
		   under the one runs on under the other; every product's mark stands at
		   one height, whatever it hands in. */
		--frame-top: 3.5rem;
		--frame-mark: 1.75rem;
		--shell-header: var(--frame-top);
	}
	/* What the kit draws does not take its line height from the product's own
	   base styles, or one product's sidebar would stand taller than another's. */
	aside,
	header,
	.menu,
	.tabs,
	.sheet {
		box-sizing: border-box;
		line-height: 1.25;
	}

	aside {
		position: sticky;
		top: 0;
		display: flex;
		flex-direction: column;
		flex-shrink: 0;
		width: 14rem;
		height: 100dvh;
		padding: 0 1rem 1rem;
		overflow-y: auto;
		border-right: 1px solid var(--border);
		background: var(--surface);
	}
	.brand {
		display: flex;
		align-items: center;
		min-height: var(--tap);
		color: inherit;
		text-decoration: none;
	}
	.brand :global(img),
	.brand :global(svg) {
		display: block;
		width: auto;
		max-width: 100%;
		height: var(--frame-mark);
	}
	aside .brand {
		flex-shrink: 0;
		justify-content: center;
		height: var(--frame-top);
		margin: 0 -1rem 1rem;
		border-bottom: 1px solid var(--border);
	}
	nav {
		display: flex;
		flex-direction: column;
		gap: 1rem;
		font-size: var(--fs-m);
	}
	.group {
		display: flex;
		flex-direction: column;
		gap: 0.125rem;
	}
	aside nav a,
	.sheet a {
		display: flex;
		align-items: center;
		min-height: var(--tap);
		padding: 0.5rem 0.75rem;
		border-radius: 6px;
		color: var(--muted);
		text-decoration: none;
	}
	aside nav a:hover,
	.sheet a:hover {
		background: var(--surface-2);
		color: var(--text);
	}
	aside nav a.on,
	.sheet a.on {
		background: var(--surface-2);
		color: var(--accent);
	}
	/* Capitals stand taller than lower case at one size, so at the pages' size
	   they read as a headline; a step down, spaced and a touch heavier, they
	   read as the label over the pages, which is what they are. */
	.group > a {
		font-size: var(--fs-s);
		font-weight: 500;
		text-transform: uppercase;
		letter-spacing: 0.06em;
	}
	.children {
		display: flex;
		flex-direction: column;
		gap: 0.125rem;
		margin: 0 0 0.25rem 0.75rem;
		padding-left: 0.5rem;
		border-left: 1px solid var(--border);
	}
	.children a {
		padding: 0.375rem 0.75rem;
		font-size: var(--fs-s);
	}
	.signature {
		margin: 0;
		color: var(--muted);
		font-size: var(--fs-2xs);
		line-height: 1;
		text-align: center;
		white-space: nowrap;
	}
	aside .signature {
		margin-top: auto;
		padding-top: 1rem;
	}

	/* A page head's picture reaches past the gutter; clipped here, it stops at
	   the column rather than running under the sidebar or widening a phone.
	   Clip rather than hidden: it is not a scroll container, so nothing sticky
	   inside loses its scroller. */
	.column {
		display: flex;
		flex-direction: column;
		flex: 1;
		min-width: 0;
		overflow-x: clip;
	}
	/* Opaque and stays: a shelf scrolls under it for a long time, and it keeps
	   the stacking context the account menu drops out of. */
	header {
		position: sticky;
		top: 0;
		z-index: 10;
		display: flex;
		align-items: center;
		gap: 0.75rem;
		height: var(--frame-top);
		padding: 0 var(--frame-gutter);
		border-bottom: 1px solid var(--border);
		background: var(--bg);
	}
	header .brand {
		display: none;
		flex-shrink: 0;
	}
	.bar {
		display: flex;
		flex: 1;
		align-items: center;
		gap: 0.75rem;
		min-width: 0;
	}
	.acts {
		position: relative;
		display: flex;
		flex-shrink: 0;
		gap: 0.5rem;
		align-items: center;
	}
	.toggle {
		padding: 0;
		border: none;
		background: none;
		cursor: pointer;
	}
	/* set off from what the product says on every page, which follows it */
	.acts:not(:last-child) {
		padding-right: 0.75rem;
		border-right: 1px solid var(--border);
	}
	.pop {
		position: absolute;
		top: calc(100% + 0.4rem);
		right: 0;
		z-index: 1;
		display: flex;
		flex-direction: column;
		gap: 0.35rem;
		min-width: 12rem;
		padding: 0.4rem;
		border: 1px solid var(--border);
		border-radius: 10px;
		background: var(--surface);
		box-shadow: var(--shadow-m);
	}
	.pop :global(.btn) {
		justify-content: flex-start;
		width: 100%;
	}
	main {
		flex: 1;
		padding: var(--shell-main-top) var(--frame-gutter) calc(3rem + var(--shell-bar-h));
		--frame-room: calc(
			100dvh - var(--shell-header) - var(--shell-main-top) - 3rem - var(--shell-bar-h)
		);
	}

	.help {
		display: grid;
		flex-shrink: 0;
		place-items: center;
		width: max(2rem, var(--tap));
		height: max(2rem, var(--tap));
		border-radius: var(--radius-s);
		color: var(--muted);
	}
	.help:hover {
		background: var(--surface-2);
		color: var(--text);
	}
	.help.on {
		color: var(--accent);
	}
	.help svg {
		width: 1.25rem;
		height: 1.25rem;
	}
	.account {
		position: relative;
	}
	.badge {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		min-height: var(--tap);
		padding: 0.25rem 0.7rem 0.25rem 0.25rem;
		border: 1px solid var(--border);
		border-radius: 999px;
		background: var(--surface);
		color: var(--text);
		font: inherit;
		font-size: var(--fs-m);
		cursor: pointer;
	}
	.badge:hover {
		border-color: var(--accent);
	}
	.initial {
		display: grid;
		place-items: center;
		width: 1.65rem;
		height: 1.65rem;
		border-radius: 999px;
		background: var(--accent);
		color: var(--bg);
		font-size: var(--fs-s);
		font-weight: 700;
	}
	.menu {
		position: absolute;
		top: calc(100% + 0.4rem);
		right: 0;
		display: flex;
		flex-direction: column;
		min-width: 12rem;
		padding: 0.3rem;
		border: 1px solid var(--border);
		border-radius: 10px;
		background: var(--surface);
		box-shadow: var(--shadow-m);
	}
	.me {
		display: flex;
		flex-direction: column;
		margin: 0 0 0.3rem;
		padding: 0.4rem 0.7rem 0.6rem;
		border-bottom: 1px solid var(--border);
		color: var(--muted);
		font-size: var(--fs-s);
	}
	.me strong {
		color: var(--text);
		font-size: var(--fs-m);
		font-weight: 500;
	}
	.me span {
		font-size: var(--fs-xs);
	}
	.menu a,
	.menu button {
		padding: 0.45rem 0.7rem;
		border: none;
		border-radius: 6px;
		background: none;
		color: var(--text);
		font: inherit;
		font-size: var(--fs-m);
		text-align: left;
		text-decoration: none;
		cursor: pointer;
	}
	.menu a:hover,
	.menu button:hover {
		background: var(--bg);
	}
	.menu .signature {
		margin-top: 0.3rem;
		font-size: var(--fs-xs);
		padding: 0.6rem 0.7rem 0.3rem;
		border-top: 1px solid var(--border);
	}
	.narrow,
	.here,
	.tabs,
	.scrim,
	.sheet {
		display: none;
	}
	h1.here {
		margin: 0;
		font-size: inherit;
	}
	/* a wide screen says where you are by the lit sidebar; the heading stays
	   for whoever reads the page without seeing it */
	@media (min-width: 768px) {
		h1.here {
			display: block;
			position: absolute;
			width: 1px;
			height: 1px;
			overflow: hidden;
			clip-path: inset(50%);
			white-space: nowrap;
		}
	}

	@media (max-width: 767.98px) {
		.frame {
			--frame-gutter: 1rem;
			--frame-mark: 1.5rem;
		}
		aside,
		.who {
			display: none;
		}
		header .brand {
			display: flex;
		}
		/* as tall as the header, so what clips the bar's overflow sideways does
		   not also cut a thumb's reach off its controls */
		.bar {
			flex: 0 1 auto;
			align-self: stretch;
			overflow: hidden;
		}
		/* where you are gives way first, down to its first letters; what the
		   product says on every page next, and the frame's own controls never */
		.here {
			display: block;
			flex: 1 1 0;
			min-width: 2rem;
			overflow: hidden;
			text-overflow: ellipsis;
			white-space: nowrap;
			font-weight: 600;
		}
		.here.section {
			text-transform: uppercase;
			letter-spacing: 0.02em;
		}
		.menu .narrow {
			display: block;
		}
		.tabs {
			position: fixed;
			inset: auto 0 0;
			z-index: 15;
			display: flex;
			flex-direction: row;
			gap: 0;
			padding-bottom: env(safe-area-inset-bottom);
			border-top: 1px solid var(--border);
			/* the shelf scrolls under it, and a solid bar would read as the end
			   of the page rather than something laid over it */
			background: color-mix(in srgb, var(--surface) 94%, transparent);
			backdrop-filter: blur(12px);
		}
		.tabs a,
		.tabs button {
			display: flex;
			flex: 1;
			flex-direction: column;
			align-items: center;
			gap: 0.125rem;
			min-width: 0;
			padding: 0.5rem 0.25rem 0.375rem;
			border: none;
			background: none;
			color: var(--muted);
			font: inherit;
			font-size: var(--fs-xs);
			font-weight: 500;
			text-decoration: none;
			cursor: pointer;
		}
		.tabs span {
			max-width: 100%;
			overflow: hidden;
			text-overflow: ellipsis;
			white-space: nowrap;
		}
		.tabs svg {
			width: 1.25rem;
			height: 1.25rem;
		}
		.tabs .on {
			color: var(--accent);
		}
		.scrim {
			position: fixed;
			inset: 0;
			z-index: 40;
			display: block;
			border: none;
			background: var(--veil-thin);
			cursor: default;
		}
		.sheet {
			position: fixed;
			inset: auto 0 0;
			z-index: 50;
			display: block;
			max-height: 75vh;
			overflow-y: auto;
			padding: 0.75rem 0.75rem max(0.75rem, env(safe-area-inset-bottom));
			border-top: 1px solid var(--border);
			border-radius: 1rem 1rem 0 0;
			background: var(--surface);
		}
		.grip {
			width: 2.5rem;
			height: 0.25rem;
			margin: 0 auto 0.5rem;
			border-radius: 999px;
			background: var(--border);
		}
	}
</style>
