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
			const left = Math.min(...cells.map(cell => cell.x));
			const right = Math.max(...cells.map(cell => cell.x));
			const bottom = Math.max(...cells.map(cell => cell.y));
			const square = right - left === 1 && bottom - cells[0].y === 1;
			const side = left + right < rows[0].length - 1 ? 1 : -1;
			const faces = (shape: string) => cells.map(({ x, y }) => `M${x * 10} ${y * 10}${shape}`).join('');
			return { faces, bottom, side, square };
		});
	});
</script>

<svg viewBox={`-2 -2 ${width} 88`} width={`${width / 54}em`} height="100%" aria-hidden="true" class:assembling style:--count={pieces.length}>
	<path class="depth" d={pieces.map(p => p.faces('m-1.5 -1.5h13v17h-13Z')).join('')} fill="#211a41" />
	{#each pieces as piece, i}
		<g
			style:--piece={i}
			style:--shift={`${piece.side * 10}px`}
			style:--turn={`${piece.square ? 0 : 90 * piece.side}deg`}
			style:--above={`${-10 * (piece.bottom + 1)}px`}
		>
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
			animation: settle-shadow 320ms ease-out backwards;
			animation-delay: calc(var(--first-drop) + (var(--count) - 1) * var(--interval) + var(--fall-time));
		}
		.assembling g {
			transform-box: fill-box;
			transform-origin: center;
			animation: place var(--fall-time) linear backwards;
			animation-delay: calc(var(--first-drop) + var(--piece) * var(--interval));
		}
	}

	@keyframes settle-shadow {
		from { opacity: 0; }
		to { opacity: 1; }
	}

	@keyframes place {
		0% {
			transform: translate(var(--shift), calc(var(--above) - 85px)) rotate(var(--turn));
			opacity: 0;
		}
		12% { opacity: 1; }
		30% { transform: translate(var(--shift), calc(var(--above) - 48px)) rotate(var(--turn)); }
		50% { transform: translate(var(--shift), calc(var(--above) - 28px)) rotate(0); }
		65% {
			transform: translateY(var(--above));
			animation-timing-function: cubic-bezier(.45, 0, .8, .6);
		}
		100% { transform: none; }
	}
</style>
