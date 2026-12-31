<script lang="ts">
	import { Wardrobe } from '$lib/wardrobe.svelte';
	import RetroWipe from '$lib/components/RetroWipe.svelte';
	import { setContext, tick, type Snippet } from 'svelte';
	import { onNavigate } from '$app/navigation';
	import '../app.css';
	import { Footer, Header } from '$lib/components';

	let { children }: { children: Snippet } = $props();

	const retro = $state({ enabled: false });
	setContext('retro', retro);
	setContext('wardrobe', new Wardrobe());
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
</script>

<div class="site-shell">
	<a class="skip-link" href="#main-content">Skip to content</a>
	<Header />
	<main id="main-content">
		{@render children()}
	</main>
	<Footer />
</div>

<RetroWipe bind:this={wipe} />
