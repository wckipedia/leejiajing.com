<script lang="ts">
	let { letter }: { letter: string } = $props();
	// Each digit is a five-bit row of the title alphabet.
	const rows: Record<string, number[]> = {
		L: [24,24,24,24,24,24,31],
		E: [31,24,24,30,24,24,31],
		J: [31,6,6,6,6,30,14],
		I: [31,4,4,4,4,4,31],
		A: [14,27,27,31,27,27,27],
		N: [17,25,29,31,23,19,17],
		G: [15,24,24,23,19,27,15]
	};
	const tiles = $derived(rows[letter.toUpperCase()].flatMap((row, y) =>
		[0,1,2,3,4].filter(x => row & (16 >> x)).map(x => ({ x: x * 10, y: y * 10 }))
	));
	// Batch the faces of every block into a handful of paths per letter.
	function faces(shape: string) {
		return tiles.map(({ x, y }) => `M${x} ${y}${shape}`).join('');
	}
</script>

<svg viewBox="-2 -2 54 78" width="100%" height="100%" aria-hidden="true">
	<path d={faces('m-1.5 -1.5h13v17h-13Z')} fill="#211a41" />
	<path d={faces('h10v10h-10Z')} fill="currentColor" />
	<path d={faces('h10l-2 2h-6v6l-2 2Z')} fill="white" opacity=".56" />
	<path d={faces('m10 0v10h-10l2-2h6v-6Z')} fill="#281443" opacity=".33" />
	<path d={faces('h10v10h-10Z')} fill="none" stroke="#211a41" stroke-width=".58" />
</svg>
