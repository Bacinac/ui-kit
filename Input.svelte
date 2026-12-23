<script lang="ts">
	// The one box a person types into: a word, a number, a time, a password. A
	// page drew its own each time it needed one, two hundred of them, each with
	// its own width and none with a name. Alone it stands in a row of controls
	// and says what it is through `label`; under a visible label it is what
	// `Field` draws.

	import type { FullAutoFill } from 'svelte/elements';

	let {
		id,
		value = $bindable(''),
		type = 'text',
		label,
		placeholder,
		autocomplete,
		min,
		max,
		step,
		maxlength,
		list,
		chars,
		wide = false,
		mono = false,
		disabled = false,
		onchange,
		onkeydown
	}: {
		id?: string;
		value?: string | number | null;
		type?: 'text' | 'password' | 'number' | 'time' | 'date' | 'email' | 'url' | 'tel' | 'search';
		/** what a screen reader says the box is for, when no label stands over it */
		label?: string;
		placeholder?: string;
		autocomplete?: FullAutoFill;
		min?: number | string;
		max?: number | string;
		step?: number | string;
		/** the most characters the thing it is for takes */
		maxlength?: number;
		/** the id of a datalist whose entries it suggests */
		list?: string;
		/** how many characters it is for; unset, the browser's own width */
		chars?: number;
		/** as wide as what it stands in */
		wide?: boolean;
		/** a value read character by character: a host name, an address, a key */
		mono?: boolean;
		disabled?: boolean;
		/** told the value once it is entered, for a box that acts rather than
		 *  waiting for a Save */
		onchange?: (value: string) => void;
		onkeydown?: (event: KeyboardEvent) => void;
	} = $props();
</script>

<input
	{id}
	{type}
	bind:value
	aria-label={label}
	{placeholder}
	{autocomplete}
	{min}
	{max}
	{step}
	{maxlength}
	{list}
	{disabled}
	class:wide
	class:mono
	style:width={chars && !wide ? `calc(${chars}ch + 1.6rem)` : undefined}
	onchange={(e) => onchange?.(e.currentTarget.value)}
	{onkeydown}
/>

<style>
	input {
		min-width: 0;
		max-width: 100%;
	}
	.wide {
		width: 100%;
	}
	.mono {
		font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
	}
	input:disabled {
		opacity: 0.55;
	}
</style>
