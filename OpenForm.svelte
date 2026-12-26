<script lang="ts">
	// A form that is a button until somebody wants it: adding a person, joining
	// an account. Pressed, the button gives way to the fields in one row with
	// Save at the end of it; saved or given up, the button is back. A page that
	// showed the empty form all the time asked every visitor to read past it.

	import type { Snippet } from 'svelte';
	import Button, { type Tone } from './Button.svelte';
	import SaveButton from './SaveButton.svelte';
	import { t } from './i18n.svelte';

	let {
		label,
		tone = 'quiet',
		size = 'normal',
		open = $bindable(false),
		dirty,
		blocked = false,
		saveLabel,
		onsave,
		oncancel,
		children
	}: {
		/** the button's word: what the form does */
		label: string;
		tone?: Tone;
		size?: 'normal' | 'small';
		open?: boolean;
		/** something has been entered */
		dirty: boolean;
		/** something on the form stands in the way — a missing field */
		blocked?: boolean;
		/** a verb more exact than "save", when the page has one */
		saveLabel?: string;
		/** sends it; the form closes unless this answers `false`, at once or as a
		 *  promise, or throws */
		onsave: () => unknown;
		/** told the form was given up, to empty the fields */
		oncancel?: () => void;
		children: Snippet;
	} = $props();

	let saving = $state(false);
	let form = $state<HTMLFormElement>();

	$effect(() => {
		form?.querySelector<HTMLElement>('input, select, textarea')?.focus();
	});

	async function submit(event: SubmitEvent) {
		event.preventDefault();
		if (!dirty || blocked || saving) return;
		saving = true;
		try {
			if ((await onsave()) !== false) open = false;
		} finally {
			saving = false;
		}
	}

	function cancel() {
		open = false;
		oncancel?.();
	}
</script>

{#if open}
	<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
	<form
		class="open-form"
		bind:this={form}
		onsubmit={submit}
		onkeydown={(e) => {
			if (e.key === 'Escape') cancel();
		}}
	>
		{@render children()}
		<SaveButton type="submit" {size} {dirty} {saving} {blocked} label={saveLabel} />
		<Button {size} onclick={cancel}>{t('common.cancel')}</Button>
	</form>
{:else}
	<Button {tone} {size} onclick={() => (open = true)}>{label}</Button>
{/if}

<style>
	.open-form {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-end;
		gap: 0.5rem;
		min-width: 0;
	}
</style>
