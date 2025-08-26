<script lang="ts">
	import { themeStore } from '$lib/stores/theme';
	import { currentUser } from '$lib/stores/auth';
	import { Sun, Moon, Bell, Settings, LogOut } from 'lucide-svelte';

	let showUserMenu = $state(false);
</script>

<header class="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
	<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
		<div class="flex justify-between items-center h-16">
			<!-- Logo -->
			<div class="flex items-center">
				<div class="flex-shrink-0 flex items-center">
					<div class="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
						<span class="text-white font-bold text-lg">B</span>
					</div>
					<h1 class="ml-3 text-xl font-semibold text-gray-900 dark:text-white">
						Budget Dashboard
					</h1>
				</div>
			</div>

			<!-- Right side -->
			<div class="flex items-center space-x-4">
				<!-- Theme Toggle -->
				<button
					onclick={() => themeStore.toggle()}
					class="p-2 rounded-lg text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
					aria-label="Toggle theme"
				>
					<Sun class="w-5 h-5 hidden dark:block" />
					<Moon class="w-5 h-5 block dark:hidden" />
				</button>

				<!-- Notifications -->
				<button
					class="p-2 rounded-lg text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors relative"
					aria-label="Notifications"
				>
					<Bell class="w-5 h-5" />
					<span class="absolute top-0 right-0 w-2 h-2 bg-danger-500 rounded-full"></span>
				</button>

				<!-- User Menu -->
				{#if $currentUser}
					<div class="relative">
						<button
							onclick={() => showUserMenu = !showUserMenu}
							class="flex items-center space-x-2 p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
						>
							{#if $currentUser.avatar}
								<img
									src={$currentUser.avatar}
									alt={$currentUser.name}
									class="w-8 h-8 rounded-full"
								/>
							{:else}
								<div class="w-8 h-8 bg-gray-300 dark:bg-gray-600 rounded-full flex items-center justify-center">
									<span class="text-gray-600 dark:text-gray-300 font-medium">
										{$currentUser.name.charAt(0)}
									</span>
								</div>
							{/if}
							<span class="text-gray-700 dark:text-gray-200 font-medium hidden sm:block">
								{$currentUser.name}
							</span>
						</button>

						{#if showUserMenu}
							<div class="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-800 rounded-lg shadow-lg py-1 z-10 border border-gray-200 dark:border-gray-700">
								<a
									href="/settings"
									class="flex items-center px-4 py-2 text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700"
								>
									<Settings class="w-4 h-4 mr-3" />
									Settings
								</a>
								<button
									onclick={() => {/* logout logic */}}
									class="w-full flex items-center px-4 py-2 text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700"
								>
									<LogOut class="w-4 h-4 mr-3" />
									Sign Out
								</button>
							</div>
						{/if}
					</div>
				{/if}
			</div>
		</div>
	</div>
</header>

<!-- Click outside to close user menu -->
{#if showUserMenu}
	<div 
		class="fixed inset-0 z-5" 
		onclick={() => showUserMenu = false}
	></div>
{/if}