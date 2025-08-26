<script lang="ts">
	import { goto } from '$app/navigation';
	import DashboardLayout from '$lib/components/DashboardLayout.svelte';
	import { budgetStore } from '$lib/stores/budgets';
	import { currentUser } from '$lib/stores/auth';
	import { CATEGORIES, type TransactionCategory } from '$lib/types';
	import { ArrowLeft, Save, X } from 'lucide-svelte';

	let form = $state({
		name: '',
		category: 'food' as TransactionCategory,
		totalAmount: '',
		period: 'monthly' as 'weekly' | 'monthly' | 'yearly',
		color: '#f59e0b'
	});

	let errors = $state<Record<string, string>>({});
	let isSubmitting = $state(false);
	let successMessage = $state('');

	function validateForm() {
		const newErrors: Record<string, string> = {};

		if (!form.name.trim()) {
			newErrors.name = 'Budget name is required';
		}

		if (!form.totalAmount || parseFloat(form.totalAmount) <= 0) {
			newErrors.totalAmount = 'Budget amount must be greater than 0';
		}

		if (!form.category) {
			newErrors.category = 'Category is required';
		}

		errors = newErrors;
		return Object.keys(newErrors).length === 0;
	}

	function resetForm() {
		form = {
			name: '',
			category: 'food' as TransactionCategory,
			totalAmount: '',
			period: form.period, // Keep the period selection
			color: '#f59e0b'
		};
		errors = {};
	}

	async function handleSubmit(andAddAnother = false) {
		if (!validateForm() || !$currentUser) return;

		isSubmitting = true;

		try {
			// Calculate start and end dates based on period
			const now = new Date();
			let startDate: Date;
			let endDate: Date;

			switch (form.period) {
				case 'weekly':
					startDate = new Date(now);
					startDate.setDate(now.getDate() - now.getDay()); // Start of week
					endDate = new Date(startDate);
					endDate.setDate(startDate.getDate() + 6); // End of week
					break;
				case 'yearly':
					startDate = new Date(now.getFullYear(), 0, 1); // Start of year
					endDate = new Date(now.getFullYear(), 11, 31); // End of year
					break;
				default: // monthly
					startDate = new Date(now.getFullYear(), now.getMonth(), 1); // Start of month
					endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0); // End of month
					break;
			}

			budgetStore.add({
				name: form.name.trim(),
				category: form.category,
				totalAmount: parseFloat(form.totalAmount),
				period: form.period,
				startDate,
				endDate,
				userId: $currentUser.id,
				color: form.color
			});

			if (andAddAnother) {
				// Show success message and reset form
				successMessage = `Budget "${form.name}" created successfully!`;
				resetForm();
				// Clear success message after 3 seconds
				setTimeout(() => {
					successMessage = '';
				}, 3000);
			} else {
				// Redirect to budgets page
				await goto('/budgets');
			}
		} catch (error) {
			console.error('Error creating budget:', error);
		} finally {
			isSubmitting = false;
		}
	}

	function handleCancel() {
		goto('/budgets');
	}

	// Update color and name based on category
	$effect(() => {
		const categoryInfo = CATEGORIES[form.category];
		if (categoryInfo) {
			form.color = categoryInfo.color;
			if (!form.name.trim()) {
				form.name = categoryInfo.name + ' Budget';
			}
		}
	});

	// Predefined colors
	const colorOptions = [
		'#f59e0b', // yellow
		'#3b82f6', // blue
		'#10b981', // green
		'#ef4444', // red
		'#8b5cf6', // purple
		'#ec4899', // pink
		'#06b6d4', // cyan
		'#84cc16', // lime
		'#f97316', // orange
		'#6b7280'  // gray
	];
</script>

<svelte:head>
	<title>Create Budget - Budget Dashboard</title>
</svelte:head>

<DashboardLayout>
	<div class="max-w-2xl mx-auto space-y-6">
		<!-- Header -->
		<div class="flex items-center justify-between">
			<div class="flex items-center">
				<button onclick={handleCancel} class="mr-4 p-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200">
					<ArrowLeft class="w-5 h-5" />
				</button>
				<div>
					<h1 class="text-3xl font-bold text-gray-900 dark:text-white">Create Budget</h1>
					<p class="text-gray-600 dark:text-gray-400 mt-1">
						Set up a new budget to track your spending
					</p>
				</div>
			</div>
		</div>

		{#if successMessage}
			<div class="bg-success-50 dark:bg-success-900/20 border border-success-200 dark:border-success-800 rounded-lg p-4">
				<p class="text-success-800 dark:text-success-200">{successMessage}</p>
			</div>
		{/if}

		<!-- Form -->
		<div class="card p-6">
			<form onsubmit={(e) => { e.preventDefault(); handleSubmit(false); }} class="space-y-6">
				<!-- Budget Name -->
				<div>
					<label class="form-label" for="name">Budget Name</label>
					<input
						id="name"
						type="text"
						bind:value={form.name}
						class={`form-input ${errors.name ? 'border-danger-500 focus:border-danger-500 focus:ring-danger-500' : ''}`}
						placeholder="e.g., Monthly Groceries"
					/>
					{#if errors.name}
						<p class="mt-1 text-sm text-danger-600 dark:text-danger-400">{errors.name}</p>
					{/if}
				</div>

				<!-- Category -->
				<div>
					<label class="form-label" for="category">Category</label>
					<select
						id="category"
						bind:value={form.category}
						class={`form-select ${errors.category ? 'border-danger-500 focus:border-danger-500 focus:ring-danger-500' : ''}`}
					>
						{#each Object.entries(CATEGORIES) as [key, category]}
							<option value={key}>
								{category.icon} {category.name}
							</option>
						{/each}
					</select>
					{#if errors.category}
						<p class="mt-1 text-sm text-danger-600 dark:text-danger-400">{errors.category}</p>
					{/if}
				</div>

				<!-- Budget Amount -->
				<div>
					<label class="form-label" for="totalAmount">Budget Amount</label>
					<div class="relative">
						<div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
							<span class="text-gray-500 text-sm">$</span>
						</div>
						<input
							id="totalAmount"
							type="number"
							step="0.01"
							min="0"
							bind:value={form.totalAmount}
							class={`form-input pl-8 ${errors.totalAmount ? 'border-danger-500 focus:border-danger-500 focus:ring-danger-500' : ''}`}
							placeholder="0.00"
						/>
					</div>
					{#if errors.totalAmount}
						<p class="mt-1 text-sm text-danger-600 dark:text-danger-400">{errors.totalAmount}</p>
					{/if}
				</div>

				<!-- Period -->
				<div>
					<label class="form-label">Budget Period</label>
					<div class="grid grid-cols-3 gap-3">
						{#each ['weekly', 'monthly', 'yearly'] as period}
							<label class="relative">
								<input
									type="radio"
									bind:group={form.period}
									value={period}
									class="sr-only"
								/>
								<div class={`border-2 rounded-lg p-4 cursor-pointer transition-colors text-center ${form.period === period ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20' : 'border-gray-300 dark:border-gray-600'}`}>
									<div class="font-medium text-gray-900 dark:text-white capitalize">
										{period}
									</div>
								</div>
							</label>
						{/each}
					</div>
				</div>

				<!-- Color -->
				<div>
					<label class="form-label">Color</label>
					<div class="flex flex-wrap gap-3">
						{#each colorOptions as color}
							<label class="relative">
								<input
									type="radio"
									bind:group={form.color}
									value={color}
									class="sr-only"
								/>
								<div 
									class={`w-10 h-10 rounded-full cursor-pointer border-4 transition-all ${form.color === color ? 'border-gray-400 dark:border-gray-300 scale-110' : 'border-gray-200 dark:border-gray-700'}`}
									style="background-color: {color};"
								></div>
							</label>
						{/each}
					</div>
				</div>

				<!-- Actions -->
				<div class="flex flex-col sm:flex-row sm:justify-end sm:space-x-3 space-y-3 sm:space-y-0">
					<button
						type="button"
						onclick={handleCancel}
						class="btn btn-secondary inline-flex items-center"
						disabled={isSubmitting}
					>
						<X class="w-4 h-4 mr-2" />
						Cancel
					</button>
					<button
						type="button"
						onclick={() => handleSubmit(true)}
						class="btn btn-warning inline-flex items-center"
						disabled={isSubmitting}
					>
						<Save class="w-4 h-4 mr-2" />
						{isSubmitting ? 'Creating...' : 'Save & Add Another'}
					</button>
					<button
						type="submit"
						class="btn btn-primary inline-flex items-center"
						disabled={isSubmitting}
					>
						<Save class="w-4 h-4 mr-2" />
						{isSubmitting ? 'Creating...' : 'Save & Close'}
					</button>
				</div>
			</form>
		</div>

		<!-- Preview -->
		{#if form.name && form.totalAmount && form.category}
			<div class="card p-6">
				<h3 class="text-lg font-semibold text-gray-900 dark:text-white mb-4">Preview</h3>
				<div class="border-2 border-gray-200 dark:border-gray-700 rounded-lg p-4">
					<div class="flex items-start justify-between mb-4">
						<div class="flex items-center">
							<div 
								class="p-3 rounded-lg mr-4"
								style="background-color: {form.color}20; color: {form.color};"
							>
								<span class="text-xl">
									{CATEGORIES[form.category]?.icon || '📦'}
								</span>
							</div>
							<div>
								<h4 class="text-lg font-semibold text-gray-900 dark:text-white">
									{form.name}
								</h4>
								<p class="text-sm text-gray-500 dark:text-gray-400">
									{CATEGORIES[form.category]?.name} • {form.period}
								</p>
							</div>
						</div>
						<span class="text-xs px-2 py-1 rounded-full bg-success-100 text-success-700 dark:bg-success-900/20 dark:text-success-400">
							New Budget
						</span>
					</div>

					<div class="space-y-3">
						<div class="flex justify-between text-sm">
							<span class="text-gray-600 dark:text-gray-400">Budget Amount</span>
							<span class="font-medium text-gray-900 dark:text-white">
								${parseFloat(form.totalAmount || '0').toFixed(2)}
							</span>
						</div>
						<div class="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3">
							<div class="h-3 rounded-full bg-gray-300 dark:bg-gray-600" style="width: 0%"></div>
						</div>
						<div class="flex justify-between text-xs text-gray-500 dark:text-gray-400">
							<span>0% used</span>
							<span>${parseFloat(form.totalAmount || '0').toFixed(2)} remaining</span>
						</div>
					</div>
				</div>
			</div>
		{/if}
	</div>
</DashboardLayout>