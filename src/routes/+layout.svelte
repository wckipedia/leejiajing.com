<script lang="ts">
	import type { Snippet } from 'svelte';
	import { afterNavigate } from '$app/navigation';
	import '../app.css';
	import { Footer, Header } from '$lib/components';

	let { children }: { children: Snippet } = $props();

	const sequence = ['arrowup', 'arrowup', 'arrowdown', 'arrowdown', 'arrowleft', 'arrowright', 'arrowleft', 'arrowright', 'b', 'a'];
	let keys: string[] = [];
	let Arcade = $state<typeof import('$lib/components/Arcade.svelte').default>();

	function closeArcade() {
		Arcade = undefined;
		keys = [];
	}

	afterNavigate(closeArcade);

	async function listen(event: KeyboardEvent) {
		if (Arcade || event.repeat) return;
		if (event.ctrlKey || event.metaKey || event.altKey || event.defaultPrevented ||
			(event.target instanceof HTMLElement &&
				(event.target.isContentEditable || event.target.matches('input, textarea, select')))) {
			keys = [];
			return;
		}
		keys.push(event.key.toLowerCase());
		while (keys.some((key, index) => key !== sequence[index])) keys.shift();
		if (keys.length >= 3) event.preventDefault();
		if (keys.length === sequence.length) {
			const game = await import('$lib/components/Arcade.svelte');
			if (keys.length === sequence.length) Arcade = game.default;
		}
	}
</script>

<svelte:window onkeydown={listen} />

{#if Arcade}
	<Arcade close={closeArcade} />
{/if}

<div class="site-shell">
	<a class="skip-link" href="#main-content">Skip to content</a>
	<Header />
	<main id="main-content">
		{@render children()}
	</main>
	<Footer />
</div>
