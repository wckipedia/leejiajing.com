<script lang="ts">
	import { blockColours } from '$lib/retro';

	let { open }: { open: boolean } = $props();
</script>

<div class="blocks" class:open aria-hidden="true">
	{#each blockColours as colour, i}
		<span style:background-color={colour} style:--index={i}></span>
	{/each}
</div>

<style>
	.blocks {
		display: none;
	}

	@media (prefers-reduced-motion: no-preference) {
		.blocks {
			position: absolute;
			inset: 0;
			z-index: 1;
			display: flex;
			overflow: hidden;
			pointer-events: none;
			container-type: inline-size;
		}

		span {
			flex: 1;
			margin-right: -1px;
			background-image: linear-gradient(#fff6 6%, transparent 6% 88%, #211a4133 88% 97%, #211a41 97%);
			background-size: 100% 10cqw;
			box-shadow: inset 3px 0 #fff5, inset -5px 0 #211a4133, inset -2px 0 #211a41;
			transition: transform 180ms steps(8) calc((9 - var(--index)) * 10ms);
		}

		.open span {
			transform: translateY(101%);
			transition: transform 290ms steps(12) calc(85ms + var(--index) * 19ms);
		}
	}
</style>
