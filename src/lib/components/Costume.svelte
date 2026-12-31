<script lang="ts">
	import type { Outfit } from '$lib/wardrobe.svelte';
	let { outfit }: { outfit: Outfit } = $props();
</script>

<!-- Accessories share the portrait's 20-pixel grid and follow the head in each pose. -->
{#if outfit === 'Astronaut'}
	<path fill="#25203e" fill-rule="evenodd" d="M4-3H16V-2H19V1H21V14H19V16H16V17H4V16H1V14H-1V1H1V-2H4ZM5 2H15V3H18V5H19V12H17V14H14V15H6V14H3V12H2V5H3V3H5Z"/>
	<path fill="#e6f8ff" d="M0 2H2V-1H5V-2H15V-1H18V2H20V13H18V15H15V16H5V15H2V13H0ZM1 3V13H3V14H5V15H15V14H17V13H19V3H17V2H15V1H5V2H3V3Z" fill-rule="evenodd"/>
	<path fill="#49cffe" d="M-2 6H1V11H-2ZM19 6H22V11H19Z"/>
	<path fill="#88ebff" opacity=".25" d="M3 4H17V13H3Z"/>
	<path fill="white" d="M4 4H8V5H5V7H4Z"/>
{:else if outfit === 'Ninja'}
	<path fill="#9a163e" d="M3 5H-2V3H-6V5H-4V7H2ZM2 6H-2V9H-4V11H-1V9H2Z"/>
	<path fill="#ed294d" d="M1 4H19V7H1Z"/>
	<path fill="#fffbea" d="M10 4H13V7H10Z"/>
	<path fill="#221c39" d="M3 12H6V13H16V12H18V14H16V16H6V15H4Z"/>
	<path fill="#504767" d="M7 13H14V14H7Z"/>
{:else if outfit === 'Wizard'}
	<path fill="#23173e" d="M-2 4H2V1H4V-3H6V-6H8V-9H15V-7H13V-4H15V0H17V3H21V6H-2Z"/>
	<path fill="#7844d5" d="M3 3V1H5V-2H7V-5H9V-8H12V-3H14V0H16V3ZM-1 4H20V5H-1Z"/>
	<path fill="#ffdb43" d="M4 1H16V3H4ZM9-5H10V-4H11V-3H10V-2H9V-3H8V-4H9Z"/>
{:else if outfit === 'Dino onesie'}
	<path fill="#ff9d35" d="M0 1V-3H5V1ZM5-1V-6H10V-1ZM1 7H-3V3H1Z"/>
	<path fill="#144448" d="M0 2H2V-1H6V-3H15V-1H18V1H21V6H4V14H0Z"/>
	<path fill="#51d87c" d="M1 3H3V0H7V-2H14V0H17V2H20V5H3V13H1Z"/>
	<path fill="#fffde4" d="M11-1H15V3H11ZM5 5H7V7H5ZM15 5H17V7H15Z"/>
	<path fill="#16263d" d="M13 0H15V3H13ZM18 3H19V4H18Z"/>
{:else if outfit === 'Graduate'}
	<path fill="#181532" d="M-2 0H1V-1H5V-2H9V-3H12V-2H16V-1H19V0H22V2H19V3H17V5H4V3H1V2H-2Z"/>
	<path fill="#414a81" d="M2 0H6V-1H14V0H18V1H14V2H6V1H2Z"/>
	<path fill="#ffcb2d" d="M10 0H12V1H19V7H20V10H17V7H18V2H10Z"/>
{:else if outfit === 'Golden hoodie'}
	<path fill="#90410d" d="M2-4H5V-2H8V-4H9V-6H12V-4H13V-2H16V-4H19V0H18V3H3V0H2Z"/>
	<path fill="#ffcb21" d="M3-3H4V-1H8V0H9V-3H10V-5H11V-3H12V0H13V-1H17V-3H18V0H17V2H4V0H3Z"/>
	<path fill="#ff386b" d="M10-1H12V1H10Z"/>
	<path fill="#fff998" d="M-2 6H-1V8H0V9H-1V11H-2V9H-3V8H-2ZM21 1H22V3H23V4H22V6H21V4H20V3H21Z"/>
{/if}
