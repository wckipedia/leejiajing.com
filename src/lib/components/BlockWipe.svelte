<script lang="ts">
	import { blockColours } from '$lib/retro';

	type Props = { open: boolean; direction?: never } | { direction: 1 | -1; open?: never };
	let { open, direction }: Props = $props();
</script>

<div class="blocks" class:open class:rows={direction !== undefined} style:--direction={direction} aria-hidden="true">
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

		.rows {
			flex-direction: column;
			container-type: size;
		}

		.rows span {
			margin: 0 0 -1px;
			background-image: linear-gradient(90deg, #fff6 6%, transparent 6% 88%, #211a4133 88% 97%, #211a41 97%);
			background-size: 10cqh 100%;
			box-shadow: inset 0 3px #fff5, inset 0 -5px #211a4133, inset 0 -2px #211a41;
			transition: none;
			animation: slide-out 320ms steps(14) calc(var(--index) * 17ms) both;
		}

		.open span {
			transform: translateY(101%);
			transition: transform 290ms steps(12) calc(85ms + var(--index) * 19ms);
		}
	}

	@keyframes slide-out {
		to { transform: translateX(calc(101% * var(--direction))); }
	}
</style>
