<script lang="ts">
	import { APP_NAME, APPLE_META_TAGS, THEME_COLORS } from '#lib/constants/index.ts';
	import { mode } from 'mode-watcher';

	let { appName = APP_NAME } = $props();

	// the app's own theme, which can differ from the system's: the installed iOS app's status bar
	// sits on the page's colour, and its text must contrast with that
	const themeColor = $derived(mode.current === 'dark' ? THEME_COLORS.DARK : THEME_COLORS.LIGHT);
</script>

<svelte:head>
	<meta content={themeColor} name="theme-color" />

	<!-- Apple mobile web app meta tags -->
	<meta
		content={APPLE_META_TAGS.MOBILE_WEB_APP_CAPABLE.content}
		name={APPLE_META_TAGS.MOBILE_WEB_APP_CAPABLE.name}
	/>

	<meta
		content={APPLE_META_TAGS.STATUS_BAR_STYLE.content}
		name={APPLE_META_TAGS.STATUS_BAR_STYLE.name}
	/>

	<meta content={appName} name={APPLE_META_TAGS.MOBILE_WEB_APP_TITLE.name} />
</svelte:head>
