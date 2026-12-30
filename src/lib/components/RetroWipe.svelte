<script lang="ts">
	import { tick } from 'svelte';
	import { blockColours } from '$lib/retro';

	type Wipe = 'theme' | 'to-contact' | 'to-home';

	let mode = $state<Wipe>();
	let curtain = $state<HTMLDivElement>();

	async function sweep(from: number, to: number) {
		if (!curtain) return;
		const vertical = mode === 'theme';
		const translate = vertical ? 'translateY' : 'translateX';
		const animations = Array.from(curtain.children, (strip, i) =>
			strip.animate([from, to].map(value => ({ transform: `${translate}(${value}%)` })), {
				duration: vertical ? 290 : 220,
				delay: vertical ? i * 24 : i * 14,
				easing: vertical ? 'cubic-bezier(.4, 0, .2, 1)' : 'steps(16)',
				fill: 'both'
			})
		);
		await Promise.all(animations.map(animation => animation.finished));
	}

	export async function cover(next: Wipe) {
		if (mode || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
		mode = next;
		await tick();
		await sweep(next === 'to-contact' ? 101 : -101, 0);
		return true;
	}

	export async function reveal() {
		try {
			await sweep(0, mode === 'to-contact' ? -101 : 101);
		} finally {
			mode = undefined;
		}
	}
</script>

{#if mode}
	<div class="retro-wipe" class:route={mode !== 'theme'} bind:this={curtain} aria-hidden="true">
		{#each blockColours as colour}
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

	.route {
		top: var(--header-height);
		z-index: 49;
		flex-direction: column;
		container-type: size;
	}

	.route div {
		margin: 0 0 -1px;
		background-image: linear-gradient(90deg, #fff5 5%, transparent 5% 89%, #211a4133 89% 98%, #211a41 98%);
		background-size: 10cqh 100%;
		box-shadow: inset 0 3px #fff5, inset 0 -5px #211a4133, inset 0 -2px #211a41;
	}
</style>
