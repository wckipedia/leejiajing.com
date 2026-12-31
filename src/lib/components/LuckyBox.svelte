<script lang="ts">
	import type { Wardrobe } from '$lib/wardrobe.svelte';

	let { wardrobe }: { wardrobe: Wardrobe } = $props();
	let box: HTMLButtonElement;
	let hits = $state(0);
	let showLabel = $state(false);

	function hit() {
		hits++;
		const previous = wardrobe.outfit;
		wardrobe.hit();
		if (wardrobe.outfit !== previous) showLabel = true;
	}

	export function bump(centre: number, previous: number, next: number) {
		if (Math.abs(centre - box.offsetLeft - box.offsetWidth / 2) > box.offsetWidth * .8) return false;
		const underside = box.offsetTop + box.offsetHeight;
		if (previous < underside || next > underside) return false;
		hit();
		return true;
	}
</script>

<button bind:this={box} aria-label={wardrobe.unlocked ? 'Hit five times to change outfit' : 'Pop a lucky coin'} onclick={hit}>
	{#key hits}
		<svg class:bumped={hits > 0} viewBox="0 0 18 18" shape-rendering="crispEdges" aria-hidden="true">
			<path fill="#211a41" d="M1 0H17V1H18V17H17V18H1V17H0V1H1Z"/>
			<path fill="#ec681e" d="M1 1H17V16H1Z"/>
			<path fill="#ffc934" d="M1 1H16V14H1Z"/>
			<path fill="#fff897" d="M1 1H16V2H2V14H1Z"/>
			<path fill="#712344" d="M3 3h1v1H3ZM14 3h1v1h-1ZM3 12h1v1H3ZM14 12h1v1h-1ZM6 4h6v1h1v3h-2v1h-1v1H8V8h1V7h2V6H7v1H5V5h1ZM8 11h2v2H8Z"/>
		</svg>
		{#if hits}
			<svg class="coin" viewBox="0 0 14 16" shape-rendering="crispEdges" aria-hidden="true">
				<path fill="#552342" d="M4 0H10V1H12V3H13V13H12V15H10V16H4V15H2V13H1V3H2V1H4Z"/>
				<path fill="#ffae18" d="M4 1H10V2H11V4H12V12H11V14H10V15H4V14H3V12H2V4H3V2H4Z"/>
				<path fill="#fff687" d="M4 2H10V3H5V5H4V12H3V4H4ZM6 5H8V11H6Z"/>
				<path fill="#db521e" d="M8 5H9V12H6V11H8Z"/>
			</svg>
		{/if}
	{/key}
	{#key wardrobe.outfit}
		{#if showLabel}
			<span class="label" class:rare={wardrobe.outfit === 'Golden hoodie'}>{wardrobe.outfit}</span>
		{/if}
	{/key}
</button>
<span class="sr-only" role="status">{wardrobe.unlocked ? wardrobe.outfit : ''}</span>

<style>
	button {
		position: absolute;
		/* Centre in layout so offsetLeft matches the visible collision edge. */
		--size: 54px;
		left: calc(var(--box-centre, 10%) - var(--size) / 2);
		bottom: calc(var(--floor) + 124px);
		width: var(--size);
		padding: 0;
		border: none;
		background: transparent;
		pointer-events: auto;
		cursor: pointer;
		touch-action: manipulation;
	}
	svg { display: block; width: 100%; }
	.bumped { animation: bump 230ms ease-out; }
	.coin { position: absolute; bottom: 100%; left: 20%; width: 60%; animation: pop 650ms ease-out both; }
	.label {
		position: absolute;
		bottom: 95%;
		left: 110%;
		font: 700 16px/1 var(--pixel);
		white-space: nowrap;
		background: #fffdf2;
		color: #211a41;
		padding: 5px 9px;
		border: 3px solid;
		box-shadow: 3px 3px #211a41;
		animation: reveal 1.5s both;
		pointer-events: none;
	}
	.rare { background: #ffdf39; }
	@keyframes reveal {
		0%, 100% { opacity: 0; }
		10%, 85% { opacity: 1; }
	}
	@keyframes bump { 40% { transform: translateY(-9px); } }
	@keyframes pop {
		0% { opacity: 0; transform: translateY(40%); }
		12% { opacity: 1; }
		25%, 75% { transform: translateY(-110%) scaleX(.18); }
		50% { transform: translateY(-160%); }
		85% { opacity: 1; }
		100% { transform: translateY(0); opacity: 0; }
	}
	@media (max-width: 700px) {
		button { bottom: calc(var(--floor) + 86px); --size: 44px; }
	}
	@media (prefers-reduced-motion: reduce) {
		.bumped { animation: none; }
		.coin { animation-name: fade; }
	}
	@keyframes fade { to { opacity: 0; } }
</style>
