<script lang="ts">
	import { getContext } from 'svelte';
	import DialogueText from './DialogueText.svelte';
	import BlockWipe from './BlockWipe.svelte';
	import type { Project } from '$lib/data/portfolio';

	let { projects }: { projects: Project[] } = $props();

	const retro = getContext<{ enabled: boolean }>('retro');
	let openProjectId = $state<string | null>(null);

	function toggleProject(projectId: string) {
		openProjectId = openProjectId === projectId ? null : projectId;
	}
</script>

{#snippet dialogue(id: string, text: string, delay: number)}
	{#if retro.enabled && openProjectId === id}
		<DialogueText {text} {delay} />
	{:else}
		{text}
	{/if}
{/snippet}

<div class="project-index">
	{#each projects as project (project.id)}
		<article class:project-entry--open={openProjectId === project.id} class="project-entry">
			<h3>
				<button
					type="button"
					aria-expanded={openProjectId === project.id}
					aria-controls={`${project.id}-details`}
					onclick={() => toggleProject(project.id)}
				>
					<span class="project-entry__title">{project.title}</span>
					<span class="project-entry__summary">{project.summary}</span>
					<span class="project-entry__control" aria-hidden="true">
						{openProjectId === project.id ? 'Close' : 'Open'}
					</span>
				</button>
			</h3>

			<div
				id={`${project.id}-details`}
				class="project-details"
				class:project-details--open={openProjectId === project.id}
			>
				<div class="project-details__overflow">
					{#if retro.enabled}
						<BlockWipe open={openProjectId === project.id} />
					{/if}
					<div class="project-details__grid">
						<section>
							<h4>Problem</h4>
							<p>{@render dialogue(project.id, project.problem, 300)}</p>
						</section>
						<section class="project-decisions">
							<h4>Key decisions</h4>
							<ol>
								{#each project.decisions as decision, index (decision)}
									<li>{@render dialogue(project.id, decision, 450 + index * 300)}</li>
								{/each}
							</ol>
						</section>
						<section>
							<h4>Result</h4>
							<p>{@render dialogue(project.id, project.result, 600)}</p>
						</section>
					</div>

					<div class="project-details__footer">
						<ul aria-label={`${project.title} technologies`}>
							{#each project.tech as technology (technology)}
								<li>{technology}</li>
							{/each}
						</ul>

						<div class="project-links">
							{#if project.links?.github}
								<a href={project.links.github} target="_blank" rel="noreferrer">GitHub</a>
							{/if}
							{#if project.links?.demo}
								<a href={project.links.demo} target="_blank" rel="noreferrer">Live project</a>
							{/if}
						</div>
					</div>
				</div>
			</div>
		</article>
	{/each}
</div>
