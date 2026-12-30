<script lang="ts">
	import { getContext } from 'svelte';

	const openArcade = getContext<() => void>('openArcade');

	// Stepped silhouettes leave the centre open for the title and links.
	function hills(base: number, height: number, phase: number) {
		let path = 'M0 60';
		for (let x = 0; x < 300; x += 2) {
			const slope = Math.abs(x - 150) / 150;
			const wave = Math.sin(x / 14 + phase) + Math.cos(x / 8 + phase);
			path += `V${Math.round(base - slope * height + 4 * wave)}h2`;
		}
		return path + 'V60Z';
	}
</script>

<div class="scenery" aria-hidden="true">
	{#snippet cloud()}
		<svg viewBox="0 0 50 16" shape-rendering="crispEdges">
			<path fill="var(--cloud)" d="M0 15V12H4V9H9V7H15V3H19V0H29V3H33V7H40V9H44V12H50V15Z" />
			<path fill="var(--cloud-shadow)" d="M0 15V13H15V11H21V13H32V10H39V12H44V13H50V16H0Z" />
		</svg>
	{/snippet}
	<div class="cloud one">{@render cloud()}</div>
	<div class="cloud two">{@render cloud()}</div>
	<div class="cloud three">{@render cloud()}</div>
	<div class="cloud four">{@render cloud()}</div>
	{#each [[8,38],[25,14],[42,10],[75,18],[86,55],[19,61],[66,78],[92,27],[55,17],[34,73]] as point, i}
		<i style="left:{point[0]}%;top:{point[1]}%;animation-delay:{-i * 0.7}s"></i>
	{/each}
	<svg class="terrain" viewBox="0 0 300 60" preserveAspectRatio="none" shape-rendering="crispEdges">
		<defs>
			<pattern id="grass" width="12" height="9" patternUnits="userSpaceOnUse">
				<rect width="12" height="9" fill="#4bc271" />
				<path d="M0 2H2V3H0ZM7 7H9V8H7Z" fill="#279c70" />
			</pattern>
			<pattern id="soil" width="14" height="7" patternUnits="userSpaceOnUse">
				<rect width="14" height="7" fill="#89485c" />
				<path d="M0 0H6V3H0ZM8 4H13V6H8Z" fill="#bb6955" />
			</pattern>
			<g id="pine">
				<path fill="#25565f" d="M-1 0V-6H-6V-8H-4V-10H-2V-11H-4V-13H-2V-15H-1V-18H1V-15H2V-13H4V-11H2V-10H4V-8H6V-6H1V0Z" />
				<path fill="#1f9664" d="M-6-8V-9H-4V-11H-2V-13H-4V-14H-2V-16H-1V-18H1V-15H2V-13H0V-11H2V-9H0V-8Z"/>
				<path fill="#8bdf67" d="M-1-18H1V-15H-1V-14H-3V-16H-1ZM-4-11H-1V-10H-3V-9H-5V-10H-4Z"/>
			</g>
		</defs>
		<path d={hills(44,32,0)} fill="var(--ridge)" />
		<path d={hills(48,25,3)} fill="var(--valley)" />
		<path d={hills(52,16,5)} fill="url(#grass)" />
		{#each [[6,51,1.8],[21,54,1.2],[34,52,0.8],[264,54,1],[279,53,1.6],[295,52,1.25]] as tree}
			<use href="#pine" transform="translate({tree[0]} {tree[1]}) scale({tree[2]})" />
		{/each}
		<path d="M0 51H300V60H0Z" fill="url(#soil)" />
		<path d="M0 51H300V55H0Z" fill="#215650" />
		<path d="M0 51H300V54H0Z" fill="#42bf57" />
		<path d="M0 51H300V52H0Z" fill="#bcff64" />
		{#each [13,29,46,50,82,105,109,181,201,243,256,287] as x, i}
			<g transform="translate({x} 51)">
				<path d="M0 0V-4H1V-2H2V-1H1V0Z" fill="#236457" />
				<path d="M0-3H1V-4H2V-5H1V-6H0V-5H-1V-4H0Z" fill={i%2 ? '#ff7bbb' : '#ffec54'} />
			</g>
		{/each}
	</svg>
</div>

<button class="bot" aria-label="Play Letter Leap" title="Play Letter Leap" onclick={openArcade}>
	<svg viewBox="0 0 20 22" shape-rendering="crispEdges" aria-hidden="true">
		<path fill="#211a41" d="M8 0h4v3h5v2h3v13h-3v4h-5v-3H8v3H3v-4H0V5h3V3h5Z"/>
		<path fill="#6affe1" d="M9 1h2v3h5v2h3v10h-3v2H4v-2H1V6h3V4h5Z"/>
		<path fill="white" d="M4 4h12v1H4v2H2V6h2Z"/>
		<path fill="#211a41" d="M5 7h13v8H5Z"/>
		<path fill="white" d="M8 9h2v4H8zm6 0h2v4h-2Z"/>
	</svg>
</button>

<style>
	.bot {
		position: absolute;
		z-index: 1;
		left: 24%;
		bottom: min(3.3vw, 4.8%);
		width: clamp(44px, 4.5vw, 76px);
		padding: 6px 4px 0;
		cursor: pointer;
	}
	@media (max-width: 700px) {
		.bot { left: 18%; bottom: 3%; }
	}
	@media (prefers-reduced-motion: no-preference) {
		.bot:is(:hover, :focus-visible) svg { animation: hop 440ms steps(7); }
	}
	@keyframes hop { 50% { transform: translateY(-55%); } }

	.scenery {
		position: absolute;
		inset: 0;
		overflow: hidden;
		pointer-events: none;
		--cloud: #fffdf2;
		--cloud-shadow: #c6ebff;
		--ridge: #8bc8ed;
		--valley: #57beb7;
		background: linear-gradient(#71caff, #c2efff 65%, #fff7cf);
	}
	:global(.dark) .scenery {
		--cloud: #423d79;
		--cloud-shadow: #343263;
		--ridge: #514e9d;
		--valley: #32628a;
		background: linear-gradient(#141433, #333275 64%, #b566ac);
	}
	.terrain { position: absolute; bottom: 0; width: 100%; height: min(22vw, 32%); }
	:global(.dark) .terrain { filter: brightness(.72) hue-rotate(32deg); }
	.cloud { position: absolute; width: clamp(7rem, 17vw, 19rem); }
	.one { top: 10%; left: 3%; }
	.two { top: 6%; right: 9%; width: 12%; }
	.three { top: 54%; left: -4%; width: 19%; }
	.four { top: 42%; right: -6%; width: 22%; }
	i {
		position: absolute;
		width: clamp(9px, 1vw, 18px);
		aspect-ratio: 1;
		background: white;
		clip-path: polygon(40% 0,60% 0,60% 30%,70% 30%,70% 40%,100% 40%,100% 60%,70% 60%,70% 70%,60% 70%,60% 100%,40% 100%,40% 70%,30% 70%,30% 60%,0 60%,0 40%,30% 40%,30% 30%,40% 30%);
	}
	@media (max-width: 700px) {
		.terrain { width: 165%; left: -14%; height: 20%; }
		.four { top: 52%; }
	}
	@media (prefers-reduced-motion: no-preference) {
		i { animation: twinkle 3.2s ease-in-out infinite; }
		i:nth-of-type(2n) { animation-duration: 4.3s; }
		i:nth-of-type(3n) { animation-duration: 2.7s; }
		.cloud { left: 0; right: auto; animation: drift 70s linear infinite; }
		.one { animation-delay: -12s; }
		.two { animation-duration: 96s; animation-delay: -78s; }
		.three { animation-duration: 57s; animation-delay: -7s; }
		.four { animation-duration: 82s; animation-delay: -71s; }
	}
	@keyframes drift {
		from { transform: translateX(-100%); }
		to { transform: translateX(100vw); }
	}
	@keyframes twinkle {
		0%, 100% { transform: scale(.45); opacity: .25; }
		42% { transform: scale(1.35); opacity: 1; }
		56% { transform: scale(.85); opacity: .8; }
		68% { transform: scale(1.05); opacity: 1; }
	}
</style>
