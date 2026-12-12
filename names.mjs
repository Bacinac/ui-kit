// Every button, link and clicked element has a name a screen reader can say.
// A face of words names itself; a face that is only a sign (an Icon, an svg, a
// picture with an empty alt, a glyph) needs aria-label, or `label` on a
// component that hands it on. `title` is not a name: it is a tooltip no remote
// and no phone shows. The Svelte compiler asks this too, but it takes any
// component or any <img alt> for words, which is exactly the face of an icon
// button here.
//
// Read from the parsed tree, not the text: `node names.mjs <dir>` lists every
// unnamed one and fails.
//
// With `--controls` it also refuses a select or an input a page wrote out by
// hand, outside the kit: the kit's `Select`, `Input`, `Field`, `Toggle` and
// `Picks` are those controls, and a hand-made one is where their look and
// their names drift. A slider, a file, a colour and a hidden field have no
// kit control and pass. A product turns the flag on once its pages are swept.

import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse } from 'svelte/compiler';

const WORD = /[\p{L}\p{N}]/u;
const LABELLED = new Set(['Button', 'ArmedButton']);

const attribute = (node, name) =>
	node.attributes?.find((a) => a.type === 'Attribute' && a.name === name);

function said(value) {
	if (value === true || value === undefined) return false;
	const parts = Array.isArray(value) ? value : [value];
	return parts.some((p) => p.type === 'ExpressionTag' || WORD.test(p.data ?? ''));
}

function named(node) {
	if (node.attributes?.some((a) => a.type === 'SpreadAttribute')) return true;
	return ['aria-label', 'aria-labelledby', ...(node.type === 'Component' ? ['label'] : [])].some(
		(name) => said(attribute(node, name)?.value)
	);
}

function worded(fragment) {
	return (fragment?.nodes ?? []).some(words);
}

function words(node) {
	switch (node.type) {
		case 'Text':
			return WORD.test(node.data);
		case 'ExpressionTag':
			return node.expression.type !== 'Literal' || WORD.test(String(node.expression.value));
		case 'RenderTag':
		case 'AwaitBlock':
			return true;
		case 'IfBlock':
			return worded(node.consequent) && !!node.alternate && worded(node.alternate);
		case 'EachBlock':
			return worded(node.body);
		case 'KeyBlock':
			return worded(node.fragment);
		case 'RegularElement':
			if (node.name === 'img') return said(attribute(node, 'alt')?.value);
			if (node.name === 'svg') return false;
			return named(node) || worded(node.fragment);
		case 'Component':
			if (node.name === 'Icon') return false;
			return node.fragment.nodes.length === 0 || worded(node.fragment);
		default:
			return false;
	}
}

function clicked(node) {
	// A surface drawn on with the pointer — a zone traced over a camera frame —
	// has no keyboard or spoken form, and says so by stepping out of the tree.
	const role = attribute(node, 'role')?.value;
	if (Array.isArray(role) && ['presentation', 'none'].includes(role[0]?.data)) return false;
	if (node.type === 'RegularElement') {
		if (node.name === 'button') return true;
		if (node.name === 'a' && attribute(node, 'href')) return true;
	}
	if (node.type === 'Component' && LABELLED.has(node.name)) return true;
	return (
		(node.type === 'RegularElement' || node.type === 'Component') &&
		(!!attribute(node, 'onclick') ||
			node.attributes.some((a) => a.type === 'OnDirective' && a.name === 'click'))
	);
}

function children(node) {
	return [
		node.fragment,
		node.consequent,
		node.alternate,
		node.body,
		node.fallback,
		node.pending,
		node.then,
		node.catch
	].filter(Boolean);
}

export function unnamed(source) {
	const found = [];
	const visit = (fragment) => {
		for (const node of fragment?.nodes ?? []) {
			if (clicked(node) && !named(node)) {
				// a component with nothing inside draws its own face, and is read in its own file
				const face =
					node.name === 'img'
						? said(attribute(node, 'alt')?.value)
						: (node.type === 'Component' && node.fragment.nodes.length === 0) || worded(node.fragment);
				if (!face) found.push({ name: node.name, line: source.slice(0, node.start).split('\n').length });
			}
			children(node).forEach(visit);
		}
	};
	visit(parse(source, { modern: true }).fragment);
	return found;
}

const UNDRAWN = new Set(['range', 'file', 'color', 'hidden']);
const INSTEAD = { checkbox: 'Toggle or Picks', radio: 'Picks' };

/** Every select and input written out by hand, with the kit control that is it. */
export function handmade(source) {
	const found = [];
	const visit = (fragment) => {
		for (const node of fragment?.nodes ?? []) {
			if (node.type === 'RegularElement' && (node.name === 'select' || node.name === 'input')) {
				const type = attribute(node, 'type')?.value;
				const kind = Array.isArray(type) && type.length === 1 ? type[0].data : undefined;
				if (node.name === 'select' || !UNDRAWN.has(kind)) {
					found.push({
						name: node.name,
						line: source.slice(0, node.start).split('\n').length,
						instead: node.name === 'select' ? 'Select' : (INSTEAD[kind] ?? 'Input or Field')
					});
				}
			}
			children(node).forEach(visit);
		}
	};
	visit(parse(source, { modern: true }).fragment);
	return found;
}

function* svelteFiles(dir) {
	for (const entry of readdirSync(dir, { withFileTypes: true })) {
		const path = join(dir, entry.name);
		if (entry.isDirectory()) {
			if (entry.name !== 'node_modules') yield* svelteFiles(path);
		} else if (entry.name.endsWith('.svelte')) {
			yield path;
		}
	}
}

if (import.meta.url === `file://${process.argv[1]}`) {
	const args = process.argv.slice(2);
	const controls = args.includes('--controls');
	const root = args.find((a) => !a.startsWith('--')) ?? 'src';
	const kit = dirname(fileURLToPath(import.meta.url)) + sep;
	const off = [];
	const made = [];
	for (const path of svelteFiles(root)) {
		const source = readFileSync(path, 'utf8');
		const where = relative(process.cwd(), path);
		for (const { name, line } of unnamed(source)) {
			off.push(`${where}:${line}: <${name}> has no name to say`);
		}
		// the kit is where these controls are drawn
		if (controls && !resolve(path).startsWith(kit)) {
			for (const { name, line, instead } of handmade(source)) {
				made.push(`${where}:${line}: <${name}> written by hand, the kit's ${instead} is this control`);
			}
		}
	}
	if (off.length) {
		console.error(off.join('\n'));
		console.error('a button whose face is a sign takes aria-label (label= on Button), in words from i18n');
	}
	if (made.length) {
		console.error(made.join('\n'));
		console.error(`${made.length} controls written by hand: a select or an input is drawn by the kit, never by a page`);
	}
	if (off.length || made.length) process.exit(1);
	console.log(
		controls
			? 'names: every button says what it is, and every select and input is the kit\'s'
			: 'names: every button says what it is'
	);
}
