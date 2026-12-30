<script lang="ts">
	import { onMount } from 'svelte';
	import { projects } from '$lib/data/portfolio';

	let { close }: { close: () => void } = $props();
	let dialog: HTMLDialogElement;
	let phase = $state<'ready' | 'running' | 'missed' | 'won'>('ready');
	const letters = [...'LEEJIAJING'];
	const playerX = 100;
	const ground = 232;
	const stride = 305;
	const gap = 64;
	const duration = 0.84;
	let distance = $state(0);
	let jumpTime = $state(0);
	let collected = $state(0);
	let frame = 0;
	let previous = 0;
	const lift = $derived(340 * jumpTime * (duration - jumpTime) / (duration * duration));
	const action = $derived(phase === 'ready' ? 'Start' : phase === 'running' ? 'Jump' : 'Play again');

	function play() {
		if (phase === 'running') {
			if (!jumpTime) jumpTime = 0.001;
			return;
		}
		collected = distance = jumpTime = 0;
		phase = 'running';
		previous = performance.now();
		frame = requestAnimationFrame(tick);
	}

	function tick(now: number) {
		const dt = Math.max(0, Math.min((now - previous) / 1000, 0.05));
		previous = now;
		distance += dt * (205 + 6 * collected);
		if (jumpTime) {
			jumpTime += dt;
			if (jumpTime >= duration) jumpTime = 0;
		}

		const next = (collected + 1) * stride - distance;
		if (Math.abs(next) < 23 && lift > 54) collected++;
		const overGap = Math.abs(distance - Math.round(distance / stride) * stride) < gap / 2;
		if ((distance > stride / 2 && overGap && !lift) || next < -23) {
			phase = 'missed';
		} else if (collected === letters.length && !jumpTime) {
			phase = 'won';
		} else {
			frame = requestAnimationFrame(tick);
		}
	}

	function control(event: KeyboardEvent) {
		if (event.key === 'ArrowUp' || event.code === 'Space') {
			if (event.target instanceof HTMLElement && event.target.matches('.exit')) return;
			event.preventDefault();
			if (!event.repeat) play();
		}
	}

	onMount(() => {
		dialog.showModal();
		dialog.querySelector<HTMLButtonElement>(".world")?.focus();
		return () => {
			cancelAnimationFrame(frame);
			dialog.close();
		};
	});
</script>

<dialog bind:this={dialog} aria-labelledby="arcade-title" onclose={close} onkeydown={control}>
	<header>
		<h2 id="arcade-title">Letter Leap</h2>
		<span aria-label="{collected} of 10 letters">{#each letters as letter, i}<b class:lit={i < collected}>{letter}</b>{/each}</span>
		<button class="exit" onclick={close} aria-label="Close game">×</button>
	</header>
	<button class="world" onclick={play} aria-label={action}>
		<svg viewBox="0 0 660 300" aria-hidden="true">
			<defs>
				<linearGradient id="sky" x2="0" y2="1">
					<stop stop-color="#151633" />
					<stop offset="1" stop-color="#80509c" />
				</linearGradient>
				<pattern id="windows" width="15" height="18" patternUnits="userSpaceOnUse">
					<rect width="5" height="7" fill="#aa90dd" opacity=".35" />
				</pattern>
			</defs>
			<rect width="660" height="300" fill="url(#sky)" />
			{#each Array(62) as _, i}
				<rect x={(i * 151) % 660} y={(i * i * 19) % 174} width={i % 3 + 1} height="2" fill="#eeeaff" />
			{/each}
			<circle cx="547" cy="76" r="43" fill="#ffdbab" />
			{#each Array(17) as _, i}
				<g transform="translate({i * 41} {112 + (i * 83) % 102})">
					<rect width="43" height="200" fill="#272147" />
					<rect x="5" y="10" width="32" height="180" fill="url(#windows)" />
				</g>
			{/each}
			{#each [...letters, ''] as letter, i}
				{@const x = playerX + stride * i - distance}
				{#if x > -stride && x < 660}
					<g transform="translate({x} {ground})">
						<rect x={i ? gap / 2 : -playerX} width={i ? stride - gap : playerX + stride - gap / 2} height="70" fill="#131626" />
						<rect x={i ? gap / 2 : -playerX} width={i ? stride - gap : playerX + stride - gap / 2} height="5" fill="#78fbd4" />
						<text x={stride / 2} y="39" fill="#beb8de" font-size="14" text-anchor="middle">{projects[i % projects.length].title}</text>
						{#if letter && i >= collected}
							<circle cx={stride} cy="-96" r="23" fill="#ffda76" stroke="#fff3bb" stroke-width="3" />
							<text x={stride} y="-87" fill="#25203f" font-size="26" font-weight="700" text-anchor="middle">{letter}</text>
						{/if}
					</g>
				{/if}
			{/each}
			<g transform="translate({playerX - 19} {ground - 40 - lift})" fill="#81ffdc">
				<path d="M6 5h12V0h5v5h10v5h5v21h-5v5H5v-5H0V10h6z" />
				<rect x="8" y="12" width="28" height="15" rx="4" fill="#131626" />
				<path d="M16 16h4v7h-4zm12 0h4v7h-4z" fill="white" />
				<rect x="6" y={jumpTime ? 32 : 35} width="8" height="5" />
				<rect x="25" y="35" width="8" height="5" />
			</g>
		</svg>
		{#if phase !== 'running'}
			<strong>{phase === 'ready' ? 'Start' : phase === 'won' ? 'Name complete! Play again' : 'Missed! Try again'}</strong>
		{/if}
	</button>
	<p role="status">{phase === 'running' ? 'Jump to catch each letter' : phase === 'ready' ? 'Collect all 10 letters' : phase === 'won' ? 'All 10 collected!' : `Caught ${collected} / 10`} <span>Space, ↑ or tap</span></p>
</dialog>

<style>
	dialog {
		margin: auto;
		width: min(94vw, 44rem, 150dvh);
		background: #101120;
		color: #f6f3ff;
		border: 1px solid #554d71;
		border-radius: 1rem;
		font-family: 'IBM Plex Mono', monospace;
	}
	dialog::backdrop { background: #060716c9; }
	header, p {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 0.8rem 4%;
		font-size: clamp(0.62rem, 2.3vw, 0.85rem);
	}
	h2 { font-weight: bold; font-size: 1.25em; }
	b { color: #8986a2; letter-spacing: 0.14em; }
	b:nth-child(4), b:nth-child(7) { margin-left: 0.5em; }
	.lit, p span { color: #81ffdc; }
	button { cursor: pointer; touch-action: manipulation; }
	button:focus-visible { outline: 2px solid #81ffdc; outline-offset: -2px; }
	.exit { width: 2rem; font-size: 1.6rem; line-height: 1.2; }
	.world { position: relative; display: block; width: 100%; }
	strong {
		position: absolute;
		top: 23%;
		left: 50%;
		transform: translate(-50%, -50%);
		padding: 0.5em 1em;
		background: #81ffdc;
		color: #101120;
		font-size: clamp(0.7rem, 2.7vw, 1.2rem);
		white-space: nowrap;
		box-shadow: 0 4px #367870;
	}
</style>
