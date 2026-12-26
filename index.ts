// Everything a product imports from the kit, in one place, so an import line
// never has to know which file something lives in.
//
// CSS is deliberately NOT re-exported here: a product imports `tokens.css` and
// `base.css` from its own app.css, which is where a stylesheet belongs.

export { theme, type Theme } from './theme.svelte';
export { toasts, type Toast, type ToastKind } from './toasts.svelte';
export { dialog, type DialogKind, type DialogRequest } from './dialogs.svelte';
export { dismissLayer } from './layers';
export {
	i18n,
	t,
	registerModule,
	formatNumber,
	formatDateTime,
	formatTime,
	formatDate,
	formatBytes,
	formatRuntime,
	duration,
	plural,
	type Locale,
	type Word
} from './i18n.svelte';
export {
	request,
	bytes,
	json,
	send,
	refusal,
	onUnauthorized,
	ApiError,
	Latest,
	TRANSFER_MS,
	type Asking,
	type Sending
} from './http';
export { withLang } from './lang';
export { cssUrl } from './css';
export { recall, keep, forget } from './stored';
export { SettingsDraft, type StoredSetting } from './settings.svelte';
export { VersionWatch, type Revision, type Surroundings } from './version.svelte';
export { MAKER } from './maker';
export { Help, renderMarkdown, type HelpArticle, type HelpEntry, type HelpGroup } from './help';
export { default as ArmedButton } from './ArmedButton.svelte';
export { default as Button } from './Button.svelte';
export type { Tone } from './Button.svelte';
export { default as Card } from './Card.svelte';
export { default as Chips } from './Chips.svelte';
export { default as Dialog } from './Dialog.svelte';
export { default as Dialogs } from './Dialogs.svelte';
export { default as Field } from './Field.svelte';
export { default as Input } from './Input.svelte';
export { default as Menu } from './Menu.svelte';
export type { MenuItem } from './Menu.svelte';
export { default as Meter } from './Meter.svelte';
export { default as Notice } from './Notice.svelte';
export { default as OpenForm } from './OpenForm.svelte';
export { default as Pairs } from './Pairs.svelte';
export type { Pair } from './Pairs.svelte';
export { default as Picks } from './Picks.svelte';
export type { Pick } from './Picks.svelte';
export { default as Progress } from './Progress.svelte';
export { default as Row } from './Row.svelte';
export { default as SearchBox } from './SearchBox.svelte';
export { default as Select } from './Select.svelte';
export type { Option } from './Select.svelte';
export { default as State } from './State.svelte';
export type { Condition } from './State.svelte';
export { default as Tag } from './Tag.svelte';
export type { Tone as TagTone } from './Tag.svelte';
export { default as Letters } from './Letters.svelte';
export { filedAs, initialOf, compareHr, lettersOf } from './letters';
export { default as Tabs } from './Tabs.svelte';
export type { Tab } from './Tabs.svelte';
export { default as Icon } from './Icon.svelte';
export { settle } from './settle';
export { follow } from './follow';
export { hold } from './hold';
export { default as Heading } from './Heading.svelte';
export { default as Frame } from './Frame.svelte';
export { hereIn } from './Frame.svelte';
export type { Section, Account, AccountItem } from './Frame.svelte';
export { narrow } from './narrow.svelte';
export { default as HelpIndex } from './HelpIndex.svelte';
export { default as HelpPage } from './HelpPage.svelte';
export { default as Hint } from './Hint.svelte';
export { default as PageHead } from './PageHead.svelte';
export { default as PageActions } from './PageActions.svelte';
export type { Fact } from './PageHead.svelte';
export { default as Stats } from './Stats.svelte';
export type { Stat } from './Stats.svelte';
export { default as SaveBar } from './SaveBar.svelte';
export { default as SaveButton } from './SaveButton.svelte';
export { default as Toasts } from './Toasts.svelte';
export { default as About } from './About.svelte';
export { default as AiProviderCard, AI_PROVIDERS } from './AiProviderCard.svelte';
export type { AiCall, AiRole, AiSetting } from './AiProviderCard.svelte';
export { default as Signature } from './Signature.svelte';
export { default as Toggle } from './Toggle.svelte';
export { default as SettingField } from './SettingField.svelte';
export type { FieldSetting } from './SettingField.svelte';
