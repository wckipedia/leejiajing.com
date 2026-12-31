<script lang="ts">
	let { letter, assembling }: { letter: string; assembling: boolean } = $props();

	// Each digit identifies a connected four-cell piece in landing order.
	// No later piece needs to pass through an earlier one in its column.
	const alphabet: Record<string, string[]> = {
		L: ['55....', '55....', '44....', '43....', '43....', '13....', '132200', '112200'],
		E: ['778888', '775555', '66....', '3644..', '3644..', '33....', '002211', '002211'],
		J: ['..6665', '..6335', '....35', '....35', '....11', '44..11', '442200', '.2200.'],
		I: ['5554', '5344', '.34.', '.32.', '.32.', '.22.', '1100', '1100'],
		A: ['.8884.', '778446', '77..46', '55..36', '52..36', '522233', '11..00', '11..00'],
		N: ['88...99', '688..79', '665..79', '6555.73', '44.2273', '44..233', '11..200', '11...00'],
		G: ['.77776', '555666', '45....', '44....', '24.333', '22..13', '20..11', '.0001.']
	};
	const rows = $derived(alphabet[letter.toUpperCase()]);
	const width = $derived(rows[0].length * 10 + 4);
	const pieces = $derived.by(() => {
		const groups: { x: number; y: number }[][] = [];
		rows.forEach((row, y) => {
			[...row].forEach((id, x) => {
				if (id !== '.') (groups[Number(id)] ??= []).push({ x, y });
			});
		});
		return groups.map(cells => {
			const faces = (shape: string) => cells.map(({ x, y }) => `M${x * 10} ${y * 10}${shape}`).join('');
			return { faces };
		});
	});
</script>

<svg viewBox={`-2 -2 ${width} 88`} width={`${width / 54}em`} height="100%" aria-hidden="true" class:assembling style:--count={pieces.length}>
	<path class="depth" d={pieces.map(p => p.faces('m-1.5 -1.5h13v17h-13Z')).join('')} fill="#211a41" />
	{#each pieces as piece, i}
		<g style:--piece={i}>
			<path d={piece.faces('h10v10h-10Z')} fill="currentColor" />
			<path d={piece.faces('h10l-2 2h-6v6l-2 2Z')} fill="white" opacity=".56" />
			<path d={piece.faces('m10 0v10h-10l2-2h6v-6Z')} fill="#281443" opacity=".33" />
			<path d={piece.faces('h10v10h-10Z')} fill="none" stroke="#211a41" stroke-width=".58" />
		</g>
	{/each}
</svg>

<style>
	@media (prefers-reduced-motion: no-preference) {
		.assembling {
			overflow: visible;
			--first-drop: calc(320ms + var(--character-index) * 105ms);
			--interval: 220ms;
			--fall-time: 460ms;
		}
		.assembling .depth {
			animation: fade-in 320ms ease-out backwards;
			animation-delay: calc(var(--first-drop) + (var(--count) - 1) * var(--interval) + var(--fall-time));
		}
		.assembling g {
			--drop: calc(var(--first-drop) + var(--piece) * var(--interval));
			--fade: 100ms;
			animation:
				fade-in var(--fade) ease-out calc(var(--drop) - var(--fade)) backwards,
				place var(--fall-time) linear var(--drop) backwards;
		}
	}

	@keyframes fade-in {
		from { opacity: 0; }
		to { opacity: 1; }
	}

	@keyframes place {
		/* Sixteen rows at ten SVG units per tile. */
		from {
			transform: translateY(-160px);
			animation-timing-function: steps(16, end);
		}
		to { transform: translateY(0); }
	}
</style>
