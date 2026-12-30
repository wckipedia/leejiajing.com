<script lang="ts">
	import { getContext } from 'svelte';
	import BlockWipe from './BlockWipe.svelte';
	import type { Project } from '$lib/data/portfolio';

	let { projects }: { projects: Project[] } = $props();

	const retro = getContext<{ enabled: boolean }>('retro');
	let openProjectId = $state<string | null>(null);

	function toggleProject(projectId: string) {
		openProjectId = openProjectId === projectId ? null : projectId;
	}
</script>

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
							<p><span class="scan">{project.problem}</span></p>
						</section>
						<section class="project-decisions">
							<h4>Key decisions</h4>
							<ol>
								{#each project.decisions as decision (decision)}
									<li><span class="scan">{decision}</span></li>
								{/each}
							</ol>
						</section>
						<section>
							<h4>Result</h4>
							<p><span class="scan">{project.result}</span></p>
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

<style>
	/* A sliced inline background follows the words across line breaks. */
	@media (prefers-reduced-motion: no-preference) and (forced-colors: none) {
		@supports (background-clip: text) {
			:global(.retro) .project-details--open .scan {
				box-decoration-break: slice;
				background-image: linear-gradient(to right, var(--muted) 45%, var(--rail) 45% 50%, transparent 50%);
				background-size: 225% 100%;
				background-clip: text;
				animation: print 900ms steps(40) 340ms backwards;
			}

			:global(.retro) .project-details--open .project-decisions .scan {
				animation-duration: 620ms;
				animation-delay: 460ms;
			}

			:global(.retro) .project-details--open li:nth-child(2) .scan { animation-delay: 680ms; }
			:global(.retro) .project-details--open li:nth-child(n + 3) .scan { animation-delay: 900ms; }
			:global(.retro) .project-details--open section:last-child .scan { animation-delay: 630ms; }
		}
	}

	@keyframes print {
		from { color: transparent; background-position: 100% 0; }
		to { color: transparent; background-position: 0 0; }
	}
</style>
