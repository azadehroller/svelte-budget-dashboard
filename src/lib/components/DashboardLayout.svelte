<script lang="ts">
	import Header from './Header.svelte';
	import Sidebar from './Sidebar.svelte';

	let { children } = $props();
	let sidebarOpen = $state(false);
</script>

<div class="flex h-screen bg-gray-50 dark:bg-gray-900">
	<!-- Sidebar -->
	<Sidebar bind:isOpen={sidebarOpen} />
	
	<!-- Main content -->
	<div class="flex-1 flex flex-col lg:ml-64">
		<!-- Header -->
		<Header />
		
		<!-- Page content -->
		<main class="flex-1 overflow-y-auto p-4 lg:p-8">
			{@render children?.()}
		</main>
	</div>
</div>