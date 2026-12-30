<script lang="ts">
	import { setContext, tick, type Snippet } from 'svelte';
	import { afterNavigate } from '$app/navigation';
	import '../app.css';
	import { Footer, Header } from '$lib/components';

	let { children }: { children: Snippet } = $props();

	const retro = $state({ enabled: false });
	setContext('retro', retro);
	setContext('toggleRetro', toggleRetro);

	const stripes = ['#ff575e', '#ff9235', '#ffdf39', '#52eb95', '#50e5ff', '#9985ff', '#ff78c4', '#ffce35', '#48f2ba', '#56aeff'];
	let wiping = $state(false);
	let curtain = $state<HTMLDivElement>();

	async function sweep(from: number, to: number) {
		const animations = Array.from(curtain!.children, (column, index) =>
			column.animate([from, to].map(y => ({ transform: `translateY(${y}%)` })), {
				duration: 290,
				delay: index * 24,
				easing: 'cubic-bezier(.4, 0, .2, 1)',
				fill: 'both'
			})
		);
		await Promise.all(animations.map(animation => animation.finished));
	}

	async function toggleRetro() {
		wiping = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		try {
			if (wiping) {
				await tick();
				await sweep(-101, 0);
			}
			await swapDesign();
			if (wiping) await sweep(0, 101);
		} finally {
			wiping = false;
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

{#if wiping}
	<div class="retro-wipe" bind:this={curtain} aria-hidden="true">
		{#each stripes as colour}
			<div style:background-color={colour}></div>
		{/each}
	</div>
{/if}

<style>
	.retro-wipe {
		position: fixed;
		inset: 0;
		z-index: 100;
		display: flex;
		overflow: hidden;
		pointer-events: none;
	}

	.retro-wipe div {
		flex: 1;
		margin-right: -1px;
		background-image: linear-gradient(#fff5 5%, transparent 5% 89%, #211a4133 89% 98%, #211a41 98%);
		background-size: 100% 10vw;
		box-shadow: inset 3px 0 #fff5, inset -5px 0 #211a4133, inset -2px 0 #211a41;
	}
</style>
