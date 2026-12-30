<script lang="ts">
	import { blockColours } from '$lib/retro';
	import BlockGlyph from './BlockGlyph.svelte';
	import { onMount, tick } from 'svelte';

	// Interaction concept adapted from https://codepen.io/JuanFuentes/full/rgXKGQ
	let {
		text,
		retro = false,
		id,
		class: className = ''
	}: {
		text: string;
		retro?: boolean;
		id?: string;
		class?: string;
	} = $props();

	let container: HTMLHeadingElement;
	let trigger: HTMLButtonElement;
	let characters: HTMLSpanElement[] = [];

	let assembling = $state(false);
	const words = $derived(text.split(' '));

	onMount(() => {
		characters = Array.from(container.querySelectorAll<HTMLSpanElement>('.kinetic-name__character'));
		const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
		const coarsePointer = window.matchMedia('(pointer: coarse)');
		let centers: { x: number; y: number }[] = [];
		let target = { x: 0, y: 0 };
		let cursor = { x: 0, y: 0 };
		let animationFrame = 0;
		let visible = true;
		let interactive = !reduceMotion.matches && !coarsePointer.matches;
		let interactionBounds: DOMRect | null = null;
		let pointerTracking = false;
		let clicks = 0;
		let lastClick = 0;
		let session: AbortController | undefined;

		async function assembleName() {
			assembling = true;
			await tick();
			const drops = container.getAnimations({ subtree: true });
			await Promise.allSettled(drops.map(drop => drop.finished));
			assembling = false;
		}

		if (retro && !reduceMotion.matches) assembleName();

		function resetGravity() {
			session?.abort();
			session = undefined;
			container.classList.remove('is-falling');
			clicks = 0;
		}

		async function activate(event: MouseEvent) {
			if (reduceMotion.matches || session) return;
			clicks = event.timeStamp - lastClick < 700 ? clicks + 1 : 1;
			lastClick = event.timeStamp;
			if (clicks < 5) return;

			session = new AbortController();
			const { signal } = session;
			window.addEventListener('resize', resetGravity, { signal });
			window.addEventListener('scroll', resetGravity, { signal });
			window.addEventListener('blur', resetGravity, { signal });
			window.addEventListener('keydown', (e) => {
				if (e.key === 'Escape') resetGravity();
			}, { signal });

			try {
				const { dropLetters } = await import('$lib/gravity');
				if (signal.aborted) return;
				if (assembling) {
					assembling = false;
					await tick();
				}
				handlePointerLeave();
				container.classList.add('is-falling', 'intro-complete');
				signal.addEventListener('abort', dropLetters(characters, resetGravity));
			} catch (error) {
				if (signal.aborted) return;
				resetGravity();
				console.warn('Gravity mode unavailable', error);
			}
		}

		function applyBaseState() {
			for (const character of characters) {
				character.style.fontVariationSettings = '';
				character.style.transform = '';
			}
		}

		function measureCharacters() {
			centers = characters.map((character) => {
				const rect = character.getBoundingClientRect();
				return {
					x: rect.left + rect.width / 2,
					y: rect.top + rect.height / 2
				};
			});
		}

		function stopAnimation() {
			if (animationFrame) cancelAnimationFrame(animationFrame);
			animationFrame = 0;
		}

		function animate() {
			if (!interactive || !visible || document.hidden) {
				stopAnimation();
				return;
			}

			cursor.x += (target.x - cursor.x) * 0.16;
			cursor.y += (target.y - cursor.y) * 0.16;

			const containerRect = container.getBoundingClientRect();
			const influence = Math.max(containerRect.width * 0.34, 180);

			characters.forEach((character, index) => {
				const center = centers[index];
				if (!center) return;

				const distance = Math.hypot(cursor.x - center.x, cursor.y - center.y);
				const proximity = Math.max(0, 1 - distance / influence);

				if (retro) {
					character.style.transform = `translateY(${-12 * proximity}px) scale(${1 + proximity * 0.045})`;
				} else {
					character.style.fontVariationSettings = `'wght' ${Math.round(500 + proximity * 200)}`;
					character.style.transform = `scaleX(${0.88 + proximity * 0.28})`;
				}
			});

			animationFrame = requestAnimationFrame(animate);
		}

		function startAnimation() {
			if (!assembling && !session && !animationFrame && interactive && visible && !document.hidden) {
				animationFrame = requestAnimationFrame(animate);
			}
		}

		function handlePointerEnter(event: PointerEvent) {
			measureCharacters();
			interactionBounds = container.getBoundingClientRect();
			cursor = { x: event.clientX, y: event.clientY };
			target = { ...cursor };
			if (!pointerTracking) {
				pointerTracking = true;
				window.addEventListener('pointermove', handleWindowPointerMove);
			}
			startAnimation();
		}

		function handlePointerMove(event: PointerEvent) {
			target.x = event.clientX;
			target.y = event.clientY;
			startAnimation();
		}

		function handleWindowPointerMove(event: PointerEvent) {
			if (
				interactionBounds &&
				(event.clientX < interactionBounds.left ||
					event.clientX > interactionBounds.right ||
					event.clientY < interactionBounds.top ||
					event.clientY > interactionBounds.bottom)
			) {
				handlePointerLeave();
				return;
			}

			handlePointerMove(event);
		}

		function handlePointerLeave() {
			stopAnimation();
			if (pointerTracking) {
				pointerTracking = false;
				window.removeEventListener('pointermove', handleWindowPointerMove);
			}
			applyBaseState();
		}

		function handleVisibilityChange() {
			if (document.hidden) {
				resetGravity();
				handlePointerLeave();
			}
		}

		function handleMotionPreference() {
			trigger.disabled = reduceMotion.matches;
			if (reduceMotion.matches) resetGravity();
			interactive = !reduceMotion.matches && !coarsePointer.matches;
			if (!interactive) {
				stopAnimation();
				applyBaseState();
			}
		}

		const resizeObserver = new ResizeObserver(measureCharacters);
		resizeObserver.observe(container);

		const intersectionObserver = new IntersectionObserver(
			([entry]) => {
				visible = Boolean(entry?.isIntersecting);
				if (!visible) stopAnimation();
			},
			{ threshold: 0.05 }
		);
		intersectionObserver.observe(container);

		trigger.disabled = reduceMotion.matches;
		trigger.addEventListener('click', activate);
		container.addEventListener('pointerenter', handlePointerEnter);
		container.addEventListener('pointermove', handlePointerMove);
		container.addEventListener('pointerleave', handlePointerLeave);
		container.addEventListener('mouseleave', handlePointerLeave);
		reduceMotion.addEventListener('change', handleMotionPreference);
		coarsePointer.addEventListener('change', handleMotionPreference);
		window.addEventListener('blur', handlePointerLeave);
		document.addEventListener('visibilitychange', handleVisibilityChange);

		document.fonts.ready.then(measureCharacters);
		measureCharacters();

		return () => {
			resetGravity();
			trigger.removeEventListener('click', activate);
			stopAnimation();
			resizeObserver.disconnect();
			intersectionObserver.disconnect();
			container.removeEventListener('pointerenter', handlePointerEnter);
			container.removeEventListener('pointermove', handlePointerMove);
			container.removeEventListener('pointerleave', handlePointerLeave);
			container.removeEventListener('mouseleave', handlePointerLeave);
			window.removeEventListener('pointermove', handleWindowPointerMove);
			reduceMotion.removeEventListener('change', handleMotionPreference);
			coarsePointer.removeEventListener('change', handleMotionPreference);
			window.removeEventListener('blur', handlePointerLeave);
			document.removeEventListener('visibilitychange', handleVisibilityChange);
		};
	});
</script>

<h1 {id} bind:this={container} class={`kinetic-name ${className}`} aria-label={text}>
	<button bind:this={trigger} type="button" class="kinetic-name__visual" aria-label={text}>
		{#each words as word, wordIndex (`${word}-${wordIndex}`)}
			<span class="kinetic-name__word">
				{#each [...word] as character, characterIndex (`${wordIndex}-${characterIndex}`)}
					<span
						class="kinetic-name__character"
						style:--character-index={wordIndex * (retro ? 3 : 4) + characterIndex}
						style:color={retro ? blockColours[wordIndex * 3 + characterIndex] : undefined}
					>
						{#if retro}<BlockGlyph letter={character} {assembling} />{:else}{character}{/if}
					</span>
				{/each}
			</span>
		{/each}
	</button>
</h1>
