<script lang="ts">
	import { getContext } from 'svelte';
	import { blockColours } from '$lib/retro';
	import type { TimelineEntry } from '$lib/data/portfolio';

	let {
		work,
		education
	}: {
		work: TimelineEntry[];
		education: TimelineEntry[];
	} = $props();

	type Tab = 'work' | 'education';

	const retro = getContext<{ enabled: boolean }>('retro');
	let activeTab = $state<Tab>('work');
	let tabDirection = $state<1 | -1>(1);
	let drop = $state(false);
	const entries = $derived(activeTab === 'work' ? work : education);

	function selectTab(tab: Tab) {
		if (tab === activeTab) return;

		tabDirection = tab === 'education' ? 1 : -1;
		drop = retro.enabled;
		activeTab = tab;
		requestAnimationFrame(() => {
			document.getElementById(`${tab}-tab`)?.focus();
		});
	}

	function handleTabKeydown(event: KeyboardEvent) {
		if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
			event.preventDefault();
			selectTab(activeTab === 'work' ? 'education' : 'work');
		}

		if (event.key === 'Home') {
			event.preventDefault();
			selectTab('work');
		}

		if (event.key === 'End') {
			event.preventDefault();
			selectTab('education');
		}
	}
</script>

{#snippet words(text: string, row: number)}
	{#if retro.enabled && drop}
		{#each text.split(' ') as word, column}
			{#if column > 0}{' '}{/if}<span
				class="falling-word"
				style:--delay={`${row * 32 + (column % 7) * 22}ms`}
				style:--tile={blockColours[(column + row) % blockColours.length]}
			>{word}</span>
		{/each}
	{:else}
		{text}
	{/if}
{/snippet}

<div class="history">
	<div class="history-tabs" role="tablist" aria-label="Career history">
		<button
			id="work-tab"
			type="button"
			role="tab"
			aria-selected={activeTab === 'work'}
			aria-controls="history-panel"
			tabindex={activeTab === 'work' ? 0 : -1}
			onclick={() => selectTab('work')}
			onkeydown={handleTabKeydown}
		>
			Work
		</button>
		<button
			id="education-tab"
			type="button"
			role="tab"
			aria-selected={activeTab === 'education'}
			aria-controls="history-panel"
			tabindex={activeTab === 'education' ? 0 : -1}
			onclick={() => selectTab('education')}
			onkeydown={handleTabKeydown}
		>
			Education
		</button>
	</div>

	{#key activeTab}
		<div
			id="history-panel"
			class="history-panel"
			class:history-panel--forward={tabDirection === 1}
			class:history-panel--backward={tabDirection === -1}
			role="tabpanel"
			aria-labelledby={`${activeTab}-tab`}
		>
			{#each entries as entry, index (entry.id)}
				{@const row = index * 3}
				<article class="history-entry">
					<div class="history-entry__heading">
						<div>
							<h3>{@render words(entry.organization, row)}</h3>
							<p>{@render words(entry.role, row + 1)}</p>
						</div>
						<p class="history-entry__period">{@render words(entry.period, row)}</p>
					</div>
					<ul>
						{#each entry.highlights as highlight, line (highlight)}
							<li>{@render words(highlight, row + line + 2)}</li>
						{/each}
					</ul>
				</article>
			{/each}
		</div>
	{/key}
</div>

<style>
	@media (prefers-reduced-motion: no-preference) {
		.falling-word {
			display: inline-block;
			max-width: 100%;
			overflow-wrap: anywhere;
			animation: land 390ms steps(9) var(--delay) backwards;
		}
	}

	@keyframes land {
		0% {
			opacity: 0;
			transform: translateY(-3.5rem);
		}
		12%, 70% {
			opacity: 1;
			color: var(--ink);
			background: var(--tile);
			box-shadow: inset 0 2px #fff7, inset 0 -3px #211a4133;
		}
		72% { transform: translateY(0); }
		84% { transform: translateY(-5px); }
		100% { transform: none; }
	}
</style>
