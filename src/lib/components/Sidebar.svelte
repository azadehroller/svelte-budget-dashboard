<script lang="ts">
	import { page } from '$app/stores';
	import { 
		Home, 
		CreditCard, 
		PieChart, 
		Target, 
		TrendingUp, 
		Settings, 
		Menu,
		X 
	} from 'lucide-svelte';

	let { isOpen = $bindable(false) } = $props();

	const navigation = [
		{ name: 'Dashboard', href: '/', icon: Home },
		{ name: 'Transactions', href: '/transactions', icon: CreditCard },
		{ name: 'Budgets', href: '/budgets', icon: Target },
		{ name: 'Analytics', href: '/analytics', icon: TrendingUp },
		{ name: 'Categories', href: '/categories', icon: PieChart },
		{ name: 'Settings', href: '/settings', icon: Settings },
	];

	function isActive(href: string): boolean {
		if (href === '/') {
			return $page.url.pathname === '/';
		}
		return $page.url.pathname.startsWith(href);
	}
</script>

<!-- Mobile menu button -->
<button
	onclick={() => isOpen = !isOpen}
	class="lg:hidden fixed top-4 left-4 z-50 p-2 rounded-lg bg-white dark:bg-gray-800 shadow-lg border border-gray-200 dark:border-gray-700"
	aria-label="Toggle navigation menu"
>
	{#if isOpen}
		<X class="w-5 h-5 text-gray-600 dark:text-gray-300" />
	{:else}
		<Menu class="w-5 h-5 text-gray-600 dark:text-gray-300" />
	{/if}
</button>

<!-- Overlay for mobile -->
{#if isOpen}
	<div 
		class="lg:hidden fixed inset-0 bg-gray-600 bg-opacity-75 z-40"
		onclick={() => isOpen = false}
	></div>
{/if}

<!-- Sidebar -->
<aside
	class={`
		fixed inset-y-0 left-0 z-50 w-64 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 transform transition-transform duration-200 ease-in-out lg:translate-x-0 lg:static lg:inset-0
		${isOpen ? 'translate-x-0' : '-translate-x-full'}
	`}
>
	<div class="flex flex-col h-full">
		<!-- Logo area (mobile) -->
		<div class="lg:hidden flex items-center p-4 border-b border-gray-200 dark:border-gray-700">
			<div class="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
				<span class="text-white font-bold text-lg">B</span>
			</div>
			<h1 class="ml-3 text-lg font-semibold text-gray-900 dark:text-white">
				Budget Dashboard
			</h1>
		</div>

		<!-- Navigation -->
		<nav class="flex-1 px-4 py-6 space-y-2">
			{#each navigation as item}
				<a
					href={item.href}
					onclick={() => isOpen = false}
					class={`
						flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-colors
						${isActive(item.href) 
							? 'bg-primary-50 dark:bg-primary-900/50 text-primary-700 dark:text-primary-300 border border-primary-200 dark:border-primary-800'
							: 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
						}
					`}
				>
					<svelte:component this={item.icon} class="w-5 h-5 mr-3" />
					{item.name}
				</a>
			{/each}
		</nav>

		<!-- Footer -->
		<div class="p-4 border-t border-gray-200 dark:border-gray-700">
			<div class="text-xs text-gray-500 dark:text-gray-400 text-center">
				Budget Dashboard v1.0
			</div>
		</div>
	</div>
</aside>