<script lang="ts" module>
	export interface Option {
		value: string;
		label: string;
		disabled?: boolean;
		/** the heading it stands under; options of one group follow one another */
		group?: string;
	}
</script>

<script lang="ts">
	// One of a list too long for a row of Picks, over the browser's own select:
	// on a phone that is the wheel a thumb knows, under a remote a list it can
	// walk, and neither is worth drawing again. The page hands over the options
	// already worded and in the order they are read; it had been writing the
	// element and its options out by hand, ninety times.

	let {
		id,
		value = $bindable(''),
		options,
		label,
		placeholder,
		none,
		wide = false,
		disabled = false,
		onchange
	}: {
		id?: string;
		value?: string;
		options: Option[];
		/** what a screen reader says the list is for, when no label stands over it */
		label?: string;
		/** what stands in it until something is chosen; it cannot be chosen back */
		placeholder?: string;
		/** the word for choosing nothing, where nothing is a choice */
		none?: string;
		/** as wide as what it stands in */
		wide?: boolean;
		disabled?: boolean;
		/** told the choice, for a list that acts rather than waiting for a Save */
		onchange?: (value: string) => void;
	} = $props();

	// a stored value the list no longer offers stays chosen and visible
	const stray = $derived(
		value !== '' && !options.some((o) => o.value === value) ? value : undefined
	);

	// runs of options under the same heading, in the order they were handed over
	const runs = $derived(
		options.reduce<{ group?: string; options: Option[] }[]>((all, option) => {
			const last = all.at(-1);
			if (last && last.group === option.group) last.options.push(option);
			else all.push({ group: option.group, options: [option] });
			return all;
		}, [])
	);
</script>

<select
	{id}
	bind:value
	aria-label={label}
	{disabled}
	class:wide
	onchange={(e) => onchange?.(e.currentTarget.value)}
>
	{#if none !== undefined}
		<option value="">{none}</option>
	{:else if placeholder !== undefined}
		<option value="" disabled>{placeholder}</option>
	{/if}
	{#if stray !== undefined}<option value={stray}>{stray}</option>{/if}
	{#snippet listed(list: Option[])}
		{#each list as option (option.value)}
			<option value={option.value} disabled={option.disabled}>{option.label}</option>
		{/each}
	{/snippet}
	{#each runs as run, i (i)}
		{#if run.group === undefined}
			{@render listed(run.options)}
		{:else}
			<optgroup label={run.group}>{@render listed(run.options)}</optgroup>
		{/if}
	{/each}
</select>

<style>
	select {
		min-width: 0;
		max-width: 100%;
		text-overflow: ellipsis;
	}
	.wide {
		width: 100%;
	}
	select:disabled {
		opacity: 0.55;
	}
</style>
