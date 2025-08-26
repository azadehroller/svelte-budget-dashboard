<script lang="ts">
	import favicon from '$lib/assets/favicon.svg';
	import '../app.css';
	import { onMount } from 'svelte';
	import { themeStore } from '$lib/stores/theme';

	let { children } = $props();

	onMount(() => {
		themeStore.init();
	});
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
	<title>Budget Dashboard</title>
	<meta name="description" content="Personal finance management dashboard" />
</svelte:head>

<div class="min-h-screen bg-gray-50 dark:bg-gray-900">
	{@render children?.()}
</div>
