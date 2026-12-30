<script lang="ts">
	let { letter }: { letter: string } = $props();
	// Vary the width of the glyphs while keeping every tile square.
	const alphabet: Record<string, string[]> = {
		L: ['##...', '##...', '##...', '##...', '##...', '##...', '#####', '#####'],
		E: ['######', '######', '##....', '#####.', '#####.', '##....', '######', '######'],
		J: ['..####', '..####', '....##', '....##', '....##', '##..##', '######', '.####.'],
		I: ['####', '####', '.##.', '.##.', '.##.', '.##.', '####', '####'],
		A: ['.####.', '######', '##..##', '##..##', '######', '######', '##..##', '##..##'],
		N: ['##...##', '###..##', '####.##', '####.##', '##.####', '##.####', '##..###', '##...##'],
		G: ['.#####', '######', '##....', '##....', '##.###', '##..##', '######', '.####.']
	};
	const rows = $derived(alphabet[letter.toUpperCase()]);
	const width = $derived(rows[0].length * 10 + 4);
	const tiles = $derived(rows.flatMap((row, y) =>
		[...row].flatMap((cell, x) => cell === '#' ? [{ x: x * 10, y: y * 10 }] : [])
	));

	// Batch the faces of every block into a handful of paths per letter.
	function faces(shape: string) {
		return tiles.map(({ x, y }) => `M${x} ${y}${shape}`).join('');
	}
</script>

<svg viewBox={`-2 -2 ${width} 88`} width={`${width / 54}em`} height="100%" aria-hidden="true">
	<path d={faces('m-1.5 -1.5h13v17h-13Z')} fill="#211a41" />
	<path d={faces('h10v10h-10Z')} fill="currentColor" />
	<path d={faces('h10l-2 2h-6v6l-2 2Z')} fill="white" opacity=".56" />
	<path d={faces('m10 0v10h-10l2-2h6v-6Z')} fill="#281443" opacity=".33" />
	<path d={faces('h10v10h-10Z')} fill="none" stroke="#211a41" stroke-width=".58" />
</svg>
