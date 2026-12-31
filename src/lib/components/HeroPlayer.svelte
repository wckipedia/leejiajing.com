<script lang="ts">
	import { onMount } from 'svelte';

	const palette: Record<string, string> = {
		k: '#181429', h: '#302d40', l: '#565168', s: '#ffbf90', d: '#d98267',
		m: '#a84946', w: '#fffbea', g: '#68617a', p: '#22232c', r: '#0c0c14', a: '#494957', b: '#394174'
	};
	const head = [
		'.......kk..kk.......',
		'.....kkhhkkhhkkk....',
		'...kkhhlhhhhhhhhk...',
		'..khhllhhhlhhhhhhk..',
		'..khhlhhhlhhhkhhhhk.',
		'.khhhhhkhhhkkshkhkk.',
		'.khhhkkshkkssssksk..',
		'.kkhkksssssssssssk..',
		'..kkkkkkkkksskkkkkk.',
		'.kdskgwsskskkgwssk..',
		'.ksskgsksgsssgsksg..',
		'..kdkgsksgsssgsksg..',
		'...kdsgggsssdsgggk..',
		'....kdsssssddsssk...',
		'.....kddssmmssdk....',
		'......kkkkkkkkk.....'
	];
	const hoodie = [
		'....raar.....rar....',
		'...rapparrrrparr....',
		'...rappprddrpppr....',
		'...rppprwpprwpppr...',
		'...rpprpwpprwrppr...',
		'...rrrpppaapprrrr...',
		'...rssrprppprrssr...',
		'...rddrrrrrrrrddr...'
	];
	const stand = ['.....kbbbbbbbbk','.....kbbbk.kbbk','.....kkkk..kkkk','....kwwwk.kwwwk','....kkkkk.kkkkk'];
	const stride = ['....kbbbbbbbbbk','...kbbbkkkbbbbbk','..kwbbk....kkbbwk','..kwwk......kwwwk','...kk.......kkkkk'];
	const leap = ['.....kbbbbbbbbbk','....kbbbk..kbbwwk','...kwbbk...kkkkkk','...kwwk','....kk'];
	const duck = ['....kbbbbbbbbbk','...kwwwkkkwwwkk','...kkkkkkkkkkk'];

	// Batch pixels of the same colour into one path per sprite layer.
	function sprite(rows: string[]) {
		const paths: Record<string, string> = {};
		rows.forEach((row, y) => [...row].forEach((colour, x) => {
			if (palette[colour]) paths[colour] = (paths[colour] ?? '') + `M${x} ${y}h1v1h-1Z`;
		}));
		return Object.entries(paths);
	}
	const portrait = sprite(head);
	const body = sprite(hoodie);
	const legs = [stand, stride, leap, duck].map(sprite);
	let player: SVGSVGElement;
	let x = $state(0);
	let height = $state(0);
	let facing = $state(1);
	let pose = $state(0);

	onMount(() => {
		const stage = player.parentElement!;
		const keys = new Set<string>();
		let limit = 0;
		let velocity = 0;
		let frame = 0;
		let last = 0;
		let distance = 0;
		function resize() {
			const fraction = limit ? x / limit : .21;
			limit = Math.max(0, stage.clientWidth - player.clientWidth);
			x = limit * fraction;
		}
		resize();
		const observer = new ResizeObserver(resize);
		observer.observe(stage);
		observer.observe(player);

		function move(time: number) {
			const dt = Math.min(.04, (time - last) / 1000);
			last = time;
			const crouch = keys.has('ArrowDown') && !height && !velocity;
			const direction = Number(keys.has('ArrowRight')) - Number(keys.has('ArrowLeft'));
			if (direction) facing = direction;
			const before = x;
			if (!crouch) x = Math.max(0, Math.min(limit, x + direction * 280 * dt));
			distance += Math.abs(x - before);
			velocity -= 1800 * dt;
			height = Math.max(0, height + velocity * dt);
			if (!height) velocity = 0;
			pose = height ? 2 : crouch ? 3 : x !== before ? Math.floor(distance / 26) % 2 : 0;
			frame = height || (direction && !crouch) ? requestAnimationFrame(move) : 0;
		}
		function start() {
			if (frame) return;
			last = performance.now() - 16;
			move(performance.now());
		}
		function press(event: KeyboardEvent) {
			if (!event.key.startsWith('Arrow') || event.ctrlKey || event.altKey || event.metaKey ||
				event.shiftKey || event.defaultPrevented || document.querySelector('dialog[open]') ||
				(event.target instanceof HTMLElement && (event.target.isContentEditable ||
					event.target.closest('input, textarea, select, [role="tablist"]')))) return;
			const floor = stage.getBoundingClientRect().bottom;
			if (floor < player.clientHeight + 80 || floor > innerHeight + 1) return;
			event.preventDefault();
			if (event.repeat) return;
			keys.add(event.key);
			if (event.key === 'ArrowUp' && !height) velocity = 620;
			start();
		}
		function release(event: KeyboardEvent) {
			if (keys.delete(event.key)) start();
		}
		function reset() {
			keys.clear();
			cancelAnimationFrame(frame);
			frame = velocity = height = pose = 0;
		}
		window.addEventListener('keydown', press);
		window.addEventListener('keyup', release);
		window.addEventListener('blur', reset);
		window.addEventListener('scroll', reset);
		return () => {
			reset();
			observer.disconnect();
			window.removeEventListener('keydown', press);
			window.removeEventListener('keyup', release);
			window.removeEventListener('blur', reset);
			window.removeEventListener('scroll', reset);
		};
	});
</script>

{#snippet layer(paths: string[][], y: number)}
	<g transform="translate(0 {y})">
		{#each paths as [colour, path]}
			<path fill={palette[colour]} d={path} />
		{/each}
	</g>
{/snippet}

<svg bind:this={player} viewBox="0 0 20 27" shape-rendering="crispEdges"
	style:transform="translate({Math.round(x)}px, {-Math.round(height)}px) scaleX({facing})">
	{@render layer(legs[pose], pose === 3 ? 24 : 22)}
	{@render layer(body, pose === 3 ? 16 : 14)}
	{@render layer(portrait, pose === 3 ? 5 : pose === 1 ? 1 : 0)}
</svg>

<style>
	svg {
		position: absolute;
		left: 0;
		bottom: min(3.3vw, 4.8%);
		width: 60px;
	}
	@media (max-width: 700px) {
		svg { bottom: 3%; width: 40px; }
	}
</style>
