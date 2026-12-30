<script lang="ts">
	import { getContext, onMount } from 'svelte';

	const toggleRetro = getContext<() => Promise<void>>('toggleRetro');
	let clicks = 0;
	let previous = -Infinity;
	let switching = false;
	let dark = $state(false);

	onMount(() => {
		dark = document.documentElement.classList.contains('dark');
	});

	async function toggleTheme(event: MouseEvent) {
		if (switching) return;
		clicks = event.timeStamp - previous <= 600 ? clicks + 1 : 1;
		previous = event.timeStamp;

		// Four normal toggles restore the starting theme. Only the fifth is special.
		if (clicks === 5) {
			clicks = 0;
			switching = true;
			try {
				await toggleRetro();
			} finally {
				switching = false;
			}
			return;
		}

		dark = !dark;
		document.documentElement.classList.toggle('dark', dark);
		document.documentElement.style.colorScheme = dark ? 'dark' : 'light';
		localStorage.setItem('portfolio-theme', dark ? 'dark' : 'light');
	}
</script>

<button
	class="theme-toggle"
	type="button"
	aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
	aria-pressed={dark}
	onclick={toggleTheme}
>
	<span class="theme-toggle__track" aria-hidden="true">
		<span class="theme-toggle__thumb"></span>
		<span class="theme-toggle__option" data-active={!dark}>Light</span>
		<span class="theme-toggle__option" data-active={dark}>Dark</span>
	</span>
</button>

<style>
	.theme-toggle {
		touch-action: manipulation;
		user-select: none;
	}
</style>
