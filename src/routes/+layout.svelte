<script lang="ts">
	import RetroWipe from '$lib/components/RetroWipe.svelte';
	import { setContext, tick, type Snippet } from 'svelte';
	import { afterNavigate, onNavigate } from '$app/navigation';
	import '../app.css';
	import { Footer, Header } from '$lib/components';

	let { children }: { children: Snippet } = $props();

	const retro = $state({ enabled: false });
	setContext('retro', retro);
	setContext('toggleRetro', toggleRetro);

	let wipe: RetroWipe;

	onNavigate(async ({ from, to }) => {
		if (!retro.enabled || !to) return;

		const toContact = from?.route.id === '/' && to.route.id === '/contact';
		const toHome = from?.route.id === '/contact' && to.route.id === '/';
		if (!toContact && !toHome) return;

		// SvelteKit swaps the route under the blocks, then calls us after the DOM update.
		if (await wipe.cover(toContact ? 'to-contact' : 'to-home')) {
			return () => { void wipe.reveal(); };
		}
	});

	async function toggleRetro() {
		if (!await wipe.cover('theme')) {
			await swapDesign();
			return;
		}
		try {
			await swapDesign();
		} finally {
			await wipe.reveal();
		}
	}

	async function swapDesign() {
		retro.enabled = !retro.enabled;
		document.documentElement.classList.toggle('retro', retro.enabled);
		await tick();
		window.scrollTo({ top: 0, behavior: 'instant' });
	}

	const sequence = ['arrowup', 'arrowup', 'arrowdown', 'arrowdown', 'arrowleft', 'arrowright', 'arrowleft', 'arrowright', 'b', 'a'];
	let keys: string[] = [];
	let Arcade = $state<typeof import('$lib/components/Arcade.svelte').default>();

	function closeArcade() {
		Arcade = undefined;
		keys = [];
	}

	afterNavigate(closeArcade);

	async function openArcade() {
		const pending = keys;
		const game = await import('$lib/components/Arcade.svelte');
		if (pending === keys) Arcade = game.default;
	}

	setContext('openArcade', openArcade);

	function listen(event: KeyboardEvent) {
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
		if (keys.length === sequence.length) openArcade();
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

<RetroWipe bind:this={wipe} />
