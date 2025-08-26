<script lang="ts">
	import DashboardLayout from '$lib/components/DashboardLayout.svelte';
	import { themeStore, theme } from '$lib/stores/theme';
	import { currentUser } from '$lib/stores/auth';
	import { transactionStore } from '$lib/stores/transactions';
	import { budgetStore } from '$lib/stores/budgets';
	import { User, Moon, Sun, Database, Trash2, Download, Upload } from 'lucide-svelte';

	let showDataSection = $state(false);

	function exportData() {
		// In a real app, this would export to JSON or CSV
		alert('Export functionality would be implemented here');
	}

	function clearAllData() {
		if (confirm('Are you sure you want to clear all data? This action cannot be undone.')) {
			transactionStore.clear();
			budgetStore.clear();
			alert('All data has been cleared');
		}
	}

	function handleFileImport(event: Event) {
		const input = event.target as HTMLInputElement;
		if (input.files && input.files[0]) {
			// In a real app, this would parse and import the data
			alert('Import functionality would be implemented here');
		}
	}
</script>

<svelte:head>
	<title>Settings - Budget Dashboard</title>
</svelte:head>

<DashboardLayout>
	<div class="space-y-8">
		<!-- Header -->
		<div>
			<h1 class="text-3xl font-bold text-gray-900 dark:text-white">Settings</h1>
			<p class="text-gray-600 dark:text-gray-400 mt-1">
				Manage your account and application preferences
			</p>
		</div>

		<!-- Profile Section -->
		<div class="card p-6">
			<h2 class="text-xl font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
				<User class="w-5 h-5 mr-2" />
				Profile
			</h2>
			
			{#if $currentUser}
				<div class="flex items-center space-x-4 mb-6">
					{#if $currentUser.avatar}
						<img
							src={$currentUser.avatar}
							alt={$currentUser.name}
							class="w-16 h-16 rounded-full"
						/>
					{:else}
						<div class="w-16 h-16 bg-gray-300 dark:bg-gray-600 rounded-full flex items-center justify-center">
							<span class="text-gray-600 dark:text-gray-300 text-xl font-medium">
								{$currentUser.name.charAt(0)}
							</span>
						</div>
					{/if}
					<div>
						<h3 class="text-lg font-medium text-gray-900 dark:text-white">
							{$currentUser.name}
						</h3>
						<p class="text-gray-600 dark:text-gray-400">
							{$currentUser.email}
						</p>
						<p class="text-sm text-gray-500 dark:text-gray-400">
							Member since {$currentUser.createdAt.toLocaleDateString()}
						</p>
					</div>
				</div>
			{/if}

			<div class="space-y-4">
				<div>
					<label class="form-label" for="name">Display Name</label>
					<input
						id="name"
						type="text"
						value={$currentUser?.name || ''}
						class="form-input"
						placeholder="Your name"
					/>
				</div>
				<div>
					<label class="form-label" for="email">Email Address</label>
					<input
						id="email"
						type="email"
						value={$currentUser?.email || ''}
						class="form-input"
						placeholder="your@email.com"
					/>
				</div>
				<button class="btn btn-primary">
					Save Changes
				</button>
			</div>
		</div>

		<!-- Appearance Section -->
		<div class="card p-6">
			<h2 class="text-xl font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
				{#if $theme === 'dark'}
					<Moon class="w-5 h-5 mr-2" />
				{:else}
					<Sun class="w-5 h-5 mr-2" />
				{/if}
				Appearance
			</h2>
			
			<div class="space-y-4">
				<div>
					<label class="form-label">Theme</label>
					<div class="grid grid-cols-2 gap-3">
						<label class="relative">
							<input
								type="radio"
								name="theme"
								value="light"
								checked={$theme === 'light'}
								onchange={() => themeStore.set('light')}
								class="sr-only"
							/>
							<div class={`border-2 rounded-lg p-4 cursor-pointer transition-colors ${$theme === 'light' ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20' : 'border-gray-300 dark:border-gray-600'}`}>
								<div class="flex items-center justify-center">
									<Sun class="w-8 h-8 text-yellow-500 mr-3" />
									<div>
										<div class="font-medium text-gray-900 dark:text-white">Light</div>
										<div class="text-sm text-gray-500 dark:text-gray-400">Classic light theme</div>
									</div>
								</div>
							</div>
						</label>

						<label class="relative">
							<input
								type="radio"
								name="theme"
								value="dark"
								checked={$theme === 'dark'}
								onchange={() => themeStore.set('dark')}
								class="sr-only"
							/>
							<div class={`border-2 rounded-lg p-4 cursor-pointer transition-colors ${$theme === 'dark' ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20' : 'border-gray-300 dark:border-gray-600'}`}>
								<div class="flex items-center justify-center">
									<Moon class="w-8 h-8 text-blue-500 mr-3" />
									<div>
										<div class="font-medium text-gray-900 dark:text-white">Dark</div>
										<div class="text-sm text-gray-500 dark:text-gray-400">Dark mode theme</div>
									</div>
								</div>
							</div>
						</label>
					</div>
				</div>
			</div>
		</div>

		<!-- Data Management Section -->
		<div class="card p-6">
			<h2 class="text-xl font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
				<Database class="w-5 h-5 mr-2" />
				Data Management
			</h2>
			
			<div class="space-y-4">
				<div class="flex flex-col sm:flex-row sm:items-center sm:justify-between p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
					<div>
						<h3 class="font-medium text-gray-900 dark:text-white">Export Data</h3>
						<p class="text-sm text-gray-600 dark:text-gray-400">
							Download all your transactions and budgets as JSON
						</p>
					</div>
					<button onclick={exportData} class="btn btn-secondary mt-3 sm:mt-0">
						<Download class="w-4 h-4 mr-2" />
						Export
					</button>
				</div>

				<div class="flex flex-col sm:flex-row sm:items-center sm:justify-between p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
					<div>
						<h3 class="font-medium text-gray-900 dark:text-white">Import Data</h3>
						<p class="text-sm text-gray-600 dark:text-gray-400">
							Upload and restore your data from a backup file
						</p>
					</div>
					<div class="mt-3 sm:mt-0">
						<input
							type="file"
							accept=".json"
							onchange={handleFileImport}
							class="hidden"
							id="import-file"
						/>
						<label for="import-file" class="btn btn-secondary cursor-pointer">
							<Upload class="w-4 h-4 mr-2" />
							Import
						</label>
					</div>
				</div>

				<div class="flex flex-col sm:flex-row sm:items-center sm:justify-between p-4 bg-red-50 dark:bg-red-900/20 rounded-lg border border-red-200 dark:border-red-800">
					<div>
						<h3 class="font-medium text-red-900 dark:text-red-400">Clear All Data</h3>
						<p class="text-sm text-red-700 dark:text-red-300">
							Permanently delete all transactions and budgets
						</p>
					</div>
					<button onclick={clearAllData} class="btn btn-danger mt-3 sm:mt-0">
						<Trash2 class="w-4 h-4 mr-2" />
						Clear Data
					</button>
				</div>
			</div>
		</div>

		<!-- Application Info -->
		<div class="card p-6">
			<h2 class="text-xl font-semibold text-gray-900 dark:text-white mb-4">
				Application Info
			</h2>
			
			<div class="space-y-3 text-sm">
				<div class="flex justify-between">
					<span class="text-gray-600 dark:text-gray-400">Version</span>
					<span class="text-gray-900 dark:text-white">1.0.0</span>
				</div>
				<div class="flex justify-between">
					<span class="text-gray-600 dark:text-gray-400">Framework</span>
					<span class="text-gray-900 dark:text-white">SvelteKit</span>
				</div>
				<div class="flex justify-between">
					<span class="text-gray-600 dark:text-gray-400">Build Date</span>
					<span class="text-gray-900 dark:text-white">{new Date().toLocaleDateString()}</span>
				</div>
			</div>
		</div>
	</div>
</DashboardLayout>