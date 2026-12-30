<script lang="ts">
	import { onMount } from 'svelte';

	let { text, delay }: { text: string; delay: number } = $props();
	let position = $state(0);

	onMount(() => {
		const skip = window.matchMedia('(prefers-reduced-motion: reduce), (forced-colors: active)');
		const start = performance.now() + delay;
		let frame: number;

		function finish() {
			cancelAnimationFrame(frame);
			position = text.length;
		}

		function type(now: number) {
			position = Math.min(text.length, Math.max(0, Math.floor((now - start) / 14)));
			if (position < text.length) frame = requestAnimationFrame(type);
		}

		if (skip.matches) return finish();
		frame = requestAnimationFrame(type);
		skip.addEventListener('change', finish);
		return () => {
			cancelAnimationFrame(frame);
			skip.removeEventListener('change', finish);
		};
	});
</script>

{#if position === text.length}
	{text}
{:else}
	<span class="sr-only">{text}</span>
	<span aria-hidden="true">{text.slice(0, position)}<span class="pending" class:typing={position > 0}>{text.slice(position)}</span></span>
{/if}

<style>
	/* Invisible letters reserve the final line breaks as the cursor advances. */
	.pending {
		color: transparent;
	}

	.typing::before {
		content: '';
		position: absolute;
		width: .48em;
		height: 1em;
		margin-top: .25em;
		background: var(--rail);
		animation: blink 520ms steps(1) infinite;
	}

	@keyframes blink {
		75% { opacity: 0; }
	}
</style>
