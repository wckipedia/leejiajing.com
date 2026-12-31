<script lang="ts">
	import { getContext, onMount } from 'svelte';
	import LuckyBox from './LuckyBox.svelte';

	import Costume from './Costume.svelte';
	import type { Wardrobe } from '$lib/wardrobe.svelte';

	const wardrobe = getContext<Wardrobe>('wardrobe');
	let box: LuckyBox;

	const palette: Record<string, string> = {
		k: '#181429', h: '#302d40', l: '#565168', s: '#ffbf90', d: '#d98267',
		m: '#a84946', w: '#fffbea', g: '#68617a', p: 'var(--cloth)', r: 'var(--seam)', a: 'var(--trim)', b: '#394174'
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
		'..kkkkkkkkkskkkkkk..',
		'.kdshskwsskgkwssgk..',
		'.kssksgsksgsgsksgk..',
		'..kdksgsksgsgsksgk..',
		'...kdssgggsdsgggsk..',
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
	// The raised sleeves overlap the cheeks while the feet move independently.
	const held = sprite([
		'....kk........kk....',
		'...ksskk....kkssk...',
		'...kssskrrrrksssk...',
		'...rddsrpddprsddr...',
		'..rarrprwppwrprrar..',
		'..rappprwppwrpppar..',
		'...rppprpaaprpppr...',
		'....rrrprppprrrr....',
		'.....rrrrrrrrrr.....',
		'.....kbbbbbbbbk.....'
	]);
	const foot = sprite(['.....kbbbk', '.....kbbbk', '....kkkkkk', '...kwwwwk', '...kkkkkk']);
	const startled = sprite([...head.slice(0, 13), '....kdsssskkdsssk...', '.....kddsskmssdk....', head[15]]);
	let tilt = $state(0);
	let cheering = $state(false);
	let dragging = $state(false);
	const legs = [stand, stride, leap, duck].map(sprite);
	let player: HTMLButtonElement;
	const controls = [
		['ArrowLeft', 'Move left', 'M9 1H6V3H4V5H2V7H0V9H2V11H4V13H6V15H9V10H16V6H9Z'],
		['ArrowRight', 'Move right', 'M7 1H10V3H12V5H14V7H16V9H14V11H12V13H10V15H7V10H0V6H7Z'],
		['ArrowDown', 'Crouch', 'M6 0H10V7H15V10H13V12H11V14H9V16H7V14H5V12H3V10H1V7H6Z'],
		['ArrowUp', 'Jump', 'M6 16H10V9H15V6H13V4H11V2H9V0H7V2H5V4H3V6H1V9H6Z']
	];
	let x = $state(0);
	let height = $state(0);
	const dangling = $derived(dragging && height > 5);
	let facing = $state(1);
	let pose = $state(0);

	onMount(() => {
		const stage = player.parentElement!;
		const initial = stage.closest('.hero')?.querySelector('.kinetic-name__character');
		const inputs = new Map<string | number, string>();
		function held(key: string) {
			for (const value of inputs.values()) if (value === key) return true;
			return false;
		}
		let limit = 0;
		let velocity = 0;
		let frame = 0;
		let last = 0;
		let distance = 0;
		function resize() {
			if (initial) {
				const letter = initial.getBoundingClientRect();
				const centre = letter.left + letter.width / 2 - stage.getBoundingClientRect().left;
				stage.style.setProperty('--box-centre', centre + 'px');
			}
			const fraction = limit ? x / limit : .21;
			limit = Math.max(0, stage.clientWidth - player.clientWidth);
			x = limit * fraction;
		}
		resize();
		const observer = new ResizeObserver(resize);
		observer.observe(stage);
		observer.observe(player);
		if (initial) observer.observe(initial);

		function move(time: number) {
			const dt = Math.min(.04, (time - last) / 1000);
			last = time;
			const crouch = held('ArrowDown') && !height && !velocity;
			const direction = Number(held('ArrowRight')) - Number(held('ArrowLeft'));
			if (direction) facing = direction;
			const before = x;
			if (!crouch) x = Math.max(0, Math.min(limit, x + direction * 280 * dt));
			distance += Math.abs(x - before);
			velocity -= 1800 * dt;
			const next = Math.max(0, height + velocity * dt);
			if (velocity > 0 && box.bump(x + player.clientWidth / 2, player.offsetTop - height, player.offsetTop - next)) {
				velocity = 0;
			} else {
				height = next;
			}
			if (!height) velocity = 0;
			pose = height ? 2 : crouch ? 3 : x !== before ? Math.floor(distance / 26) % 2 : 0;
			frame = height || (direction && !crouch) ? requestAnimationFrame(move) : 0;
		}
		function start() {
			if (frame || dragging) return;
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
			hold(event.key, event.key);
		}
		function hold(id: string | number, key: string) {
			inputs.set(id, key);
			if (key === 'ArrowUp' && !height) velocity = 620;
			start();
		}
		function release(event: KeyboardEvent) {
			if (inputs.delete(event.key)) start();
		}
		for (const button of stage.querySelectorAll<HTMLButtonElement>('.controls button')) {
			const key = button.value;
			button.onpointerdown = event => {
				if (event.button !== 0) return;
				button.setPointerCapture(event.pointerId);
				hold(event.pointerId, key);
			};
			button.onlostpointercapture = event => {
				if (inputs.delete(event.pointerId)) start();
			};
			button.onclick = event => {
				if (event.detail !== 0) return;
				hold(key, key);
				inputs.delete(key);
				start();
			};
		}
		let grab: { id: number; left: number; top: number; x: number; height: number } | undefined;
		let settle: ReturnType<typeof setTimeout>;
		function lean(delta: number) {
			tilt = Math.max(-12, Math.min(12, delta * 1.6));
			clearTimeout(settle);
			settle = setTimeout(() => tilt = 0, 85);
		}
		let suppressClick = false;
		let cheerTimer: ReturnType<typeof setTimeout>;
		player.onclick = event => {
			if (event.detail && suppressClick) return;
			cheering = true;
			clearTimeout(cheerTimer);
			cheerTimer = setTimeout(() => cheering = false, 650);
			if (!height && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
				velocity = 380;
				start();
			}
		};
		player.onpointerdown = event => {
			if (event.button !== 0 || grab) return;
			suppressClick = false;
			player.setPointerCapture(event.pointerId);
			grab = { id: event.pointerId, left: event.clientX, top: event.clientY, x, height };
		};
		player.onpointermove = event => {
			if (!grab || event.pointerId !== grab.id) return;
			const dx = event.clientX - grab.left;
			const dy = event.clientY - grab.top;
			if (!dragging && Math.hypot(dx, dy) < 5) return;
			suppressClick = true;
			cheering = false;
			dragging = true;
			cancelAnimationFrame(frame);
			frame = velocity = 0;
			const nextX = Math.max(0, Math.min(limit, grab.x + dx));
			if (nextX !== x) lean(nextX - x);
			x = nextX;
			height = Math.max(0, Math.min(player.offsetTop, grab.height - dy));
			pose = height ? 1 : 0;
		};
		player.onlostpointercapture = event => {
			if (event.pointerId !== grab?.id) return;
			grab = undefined;
			dragging = false;
			clearTimeout(settle);
			tilt = 0;
			start();
		};
		function reset() {
			grab = undefined;
			dragging = false;
			clearTimeout(settle);
			tilt = 0;
			inputs.clear();
			cancelAnimationFrame(frame);
			frame = velocity = height = pose = 0;
		}
		window.addEventListener('keydown', press);
		window.addEventListener('keyup', release);
		window.addEventListener('blur', reset);
		window.addEventListener('scroll', reset);
		return () => {
			reset();
			clearTimeout(cheerTimer);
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

<div class="stage">
	<LuckyBox bind:this={box} {wardrobe} />
	<button type="button" class="player" aria-label="Cheer on Jia Jing" class:dragging bind:this={player}
		style:--cloth={wardrobe.colours[0]} style:--seam={wardrobe.colours[1]} style:--trim={wardrobe.colours[2]}
		style:transform="translate({Math.round(x)}px, {-Math.round(height)}px) scaleX({facing})">
		<svg aria-hidden="true" style:--lean={dangling ? tilt * facing + "deg" : "0deg"} viewBox="0 0 20 27" shape-rendering="crispEdges">
			{#if dangling}
				{#each [false, true] as right}
					<g transform={right ? 'translate(20 0) scale(-1 1)' : undefined}>
						<g class="foot" class:right>{@render layer(foot, 22)}</g>
					</g>
				{/each}
				{@render layer(startled, 0)}
				{@render layer(held, 13)}
				<g class="surprise">
					<path fill="#211a41" d="M21 0H26V7H25V11H21Z"/>
					<path fill="#ffdf46" d="M22 1H25V5H24V7H22ZM22 8H24V10H22Z"/>
				</g>
			{:else}
				{@render layer(legs[pose], pose === 3 ? 24 : 22)}
				{@render layer(body, pose === 3 ? 16 : 14)}
				{@render layer(portrait, pose === 3 ? 5 : pose === 1 ? 1 : 0)}
			{/if}
			<g transform="translate(0 {pose === 3 ? 5 : pose === 1 && !dangling ? 1 : 0})">
				<Costume outfit={wardrobe.outfit} />
			</g>
			{#if cheering}
				<g class="heart" style:translate={wardrobe.unlocked ? "0 -8px" : undefined}>
					<path fill="#211a41" d="M5 -11H9V-10H11V-11H15V-10H16V-6H15V-5H14V-4H13V-3H12V-2H11V-1H9V-2H8V-3H7V-4H6V-5H5V-6H4V-10H5Z"/>
					<path fill="#ff3871" d="M5 -10H9V-9H11V-10H15V-6H14V-5H13V-4H12V-3H11V-2H9V-3H8V-4H7V-5H6V-6H5Z"/>
					<path fill="white" d="M6 -9H8V-8H7V-7H6Z"/>
				</g>
			{/if}
		</svg>
	</button>
	<div class="controls" role="group" aria-label="Character controls">
		{#each controls as [key, label, path]}
			<button type="button" value={key} aria-label={label}>
				<svg viewBox="0 0 16 16" width="20" aria-hidden="true"><path d={path} /></svg>
			</button>
		{/each}
	</div>
</div>

<style>
	@media (prefers-reduced-motion: no-preference) {
		.player svg {
			transform-origin: 50% 15%;
			transform: rotate(var(--lean));
			transition: transform 140ms ease-out;
		}
		.foot { animation: kick 340ms steps(3) 3; }
		.foot.right { animation-delay: 170ms; }
		.surprise { animation: exclaim 900ms ease-out both; }
		.heart { animation: float-heart 650ms ease-out both; }
	}
	@keyframes kick {
		45% { transform: translate(-2px, -2px); }
	}
	@keyframes exclaim {
		from { opacity: 0; transform: translate(-2px, 4px); }
		18%, 70% { opacity: 1; transform: translate(0); }
		to { opacity: 0; transform: translateY(-3px); }
	}
	@keyframes float-heart {
		0% { opacity: 0; }
		20%, 70% { opacity: 1; }
		100% { opacity: 0; transform: translateY(-10px); }
	}
	.player {
		background: transparent;
		border: 0;
		padding: 0;
		cursor: grab;
		touch-action: none;
		pointer-events: auto;
		user-select: none;
		-webkit-touch-callout: none;
	}
	.player.dragging { cursor: grabbing; z-index: 2; }
	.player svg { overflow: visible; display: block; width: 100%; }
	.stage { --floor: min(3.3vw, 4.8%); z-index: 1; position: absolute; inset: 0; pointer-events: none; overflow: hidden; }
	.controls { display: none; }
	@media (any-pointer: coarse), (max-width: 700px) {
		.controls {
			position: absolute;
			inset: auto 4% calc(min(3.3vw, 4.8%) + 90px);
			left: min(calc(var(--box-centre) + 38px), 96% - 214px);
			display: flex;
			gap: 10px;
			z-index: 1;
		}
		.controls button {
			pointer-events: auto;
			touch-action: none;
			user-select: none;
			-webkit-touch-callout: none;
			display: grid;
			place-items: center;
			width: 46px;
			height: 44px;
			border: 3px solid #211a41;
			background: #fffdf2;
			box-shadow: 0 4px #211a41;
			fill: #211a41;
		}
		.controls button:nth-child(3) { margin-left: auto; background: #ff90cb; }
		.controls button:last-child { background: #ffdd52; }
		.controls button:active { transform: translateY(4px); box-shadow: none; }
	}
	.player {
		position: absolute;
		left: 0;
		bottom: var(--floor);
		width: 60px;
	}
	@media (max-width: 700px) {
		.controls { bottom: calc(3% + 62px); }
		.stage { --floor: 3%; }
		.player { width: 40px; }
	}
</style>
