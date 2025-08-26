<script lang="ts">
	import { page } from '$app/stores';
	import { goto } from '$app/navigation';
	import DashboardLayout from '$lib/components/DashboardLayout.svelte';
	import { budgets, budgetStore } from '$lib/stores/budgets';
	import { currentUser } from '$lib/stores/auth';
	import { CATEGORIES, type TransactionCategory } from '$lib/types';
	import { ArrowLeft, Save, X, Trash2 } from 'lucide-svelte';
	import { onMount } from 'svelte';

	const budgetId = $page.params.id;
	let budget = $state($budgets.find(b => b.id === budgetId));

	let form = $state({
		name: budget?.name || '',
		category: budget?.category || 'food' as TransactionCategory,
		totalAmount: budget?.totalAmount.toString() || '',
		period: budget?.period || 'monthly' as 'weekly' | 'monthly' | 'yearly',
		color: budget?.color || '#f59e0b'
	});

	let errors = $state<Record<string, string>>({});
	let isSubmitting = $state(false);

	onMount(() => {
		if (!budget) {
			// Budget not found, redirect to budgets page
			goto('/budgets');
		}
	});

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

	async function handleSubmit() {
		if (!validateForm() || !$currentUser || !budget) return;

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

			budgetStore.update(budgetId, {
				name: form.name.trim(),
				category: form.category,
				totalAmount: parseFloat(form.totalAmount),
				period: form.period,
				startDate,
				endDate,
				userId: $currentUser.id,
				color: form.color
			});

			// Redirect to budgets page
			await goto('/budgets');
		} catch (error) {
			console.error('Error updating budget:', error);
		} finally {
			isSubmitting = false;
		}
	}

	function handleCancel() {
		goto('/budgets');
	}

	function handleDelete() {
		if (confirm('Are you sure you want to delete this budget?')) {
			budgetStore.delete(budgetId);
			goto('/budgets');
		}
	}

	// Update color and name based on category
	$effect(() => {
		const categoryInfo = CATEGORIES[form.category];
		if (categoryInfo) {
			form.color = categoryInfo.color;
		}
	});

	const presetColors = [
		'#f59e0b', // Warning/Orange
		'#10b981', // Success/Green
		'#3b82f6', // Primary/Blue
		'#8b5cf6', // Purple
		'#ef4444', // Danger/Red
		'#ec4899', // Pink
		'#14b8a6', // Teal
		'#6366f1', // Indigo
	];
</script>

<svelte:head>
	<title>Edit Budget - Budget Dashboard</title>
</svelte:head>

<DashboardLayout>
	{#if budget}
		<div class="max-w-2xl mx-auto space-y-6">
			<!-- Header -->
			<div class="flex items-center justify-between">
				<div class="flex items-center">
					<button onclick={handleCancel} class="mr-4 p-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200">
						<ArrowLeft class="w-5 h-5" />
					</button>
					<div>
						<h1 class="text-3xl font-bold text-gray-900 dark:text-white">Edit Budget</h1>
						<p class="text-gray-600 dark:text-gray-400 mt-1">
							Update budget details
						</p>
					</div>
				</div>
				<button
					onclick={handleDelete}
					class="btn btn-danger inline-flex items-center"
				>
					<Trash2 class="w-4 h-4 mr-2" />
					Delete
				</button>
			</div>

			<!-- Form -->
			<div class="card p-6">
				<form onsubmit={(e) => { e.preventDefault(); handleSubmit(); }} class="space-y-6">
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
							{#each Object.entries(CATEGORIES) as [value, category]}
								<option {value}>
									{category.icon} {category.name}
								</option>
							{/each}
						</select>
						{#if errors.category}
							<p class="mt-1 text-sm text-danger-600 dark:text-danger-400">{errors.category}</p>
						{/if}
					</div>

					<!-- Amount -->
					<div>
						<label class="form-label" for="totalAmount">Budget Amount</label>
						<div class="relative">
							<span class="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">$</span>
							<input
								id="totalAmount"
								type="number"
								step="0.01"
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
							<button
								type="button"
								onclick={() => form.period = 'weekly'}
								class={`p-3 rounded-lg border-2 font-medium transition-colors ${
									form.period === 'weekly'
										? 'border-primary-500 bg-primary-50 text-primary-700 dark:bg-primary-900/20 dark:text-primary-300'
										: 'border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800'
								}`}
							>
								Weekly
							</button>
							<button
								type="button"
								onclick={() => form.period = 'monthly'}
								class={`p-3 rounded-lg border-2 font-medium transition-colors ${
									form.period === 'monthly'
										? 'border-primary-500 bg-primary-50 text-primary-700 dark:bg-primary-900/20 dark:text-primary-300'
										: 'border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800'
								}`}
							>
								Monthly
							</button>
							<button
								type="button"
								onclick={() => form.period = 'yearly'}
								class={`p-3 rounded-lg border-2 font-medium transition-colors ${
									form.period === 'yearly'
										? 'border-primary-500 bg-primary-50 text-primary-700 dark:bg-primary-900/20 dark:text-primary-300'
										: 'border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800'
								}`}
							>
								Yearly
							</button>
						</div>
					</div>

					<!-- Color -->
					<div>
						<label class="form-label">Budget Color</label>
						<div class="flex flex-wrap gap-2">
							{#each presetColors as color}
								<button
									type="button"
									onclick={() => form.color = color}
									class={`w-10 h-10 rounded-lg border-2 ${
										form.color === color
											? 'border-gray-900 dark:border-white scale-110'
											: 'border-gray-300 dark:border-gray-600'
									}`}
									style="background-color: {color};"
									title={color}
								/>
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
							type="submit"
							class="btn btn-primary inline-flex items-center"
							disabled={isSubmitting}
						>
							<Save class="w-4 h-4 mr-2" />
							{isSubmitting ? 'Saving...' : 'Save Changes'}
						</button>
					</div>
				</form>
			</div>

			<!-- Preview -->
			<div class="card p-6">
				<h3 class="text-lg font-semibold text-gray-900 dark:text-white mb-4">Preview</h3>
				<div class="p-4 rounded-lg border-2" style="border-color: {form.color}20; background-color: {form.color}10;">
					<div class="flex items-center justify-between mb-2">
						<div class="flex items-center">
							<div class="p-2 rounded-lg mr-3" style="background-color: {form.color}20; color: {form.color};">
								{CATEGORIES[form.category]?.icon || '📊'}
							</div>
							<div>
								<h4 class="font-semibold text-gray-900 dark:text-white">
									{form.name || 'Budget Name'}
								</h4>
								<p class="text-sm text-gray-500 dark:text-gray-400">
									{CATEGORIES[form.category]?.name || 'Category'} • {form.period}
								</p>
							</div>
						</div>
						<div class="text-right">
							<p class="text-2xl font-bold text-gray-900 dark:text-white">
								${form.totalAmount || '0.00'}
							</p>
							<p class="text-sm text-gray-500 dark:text-gray-400">Budget</p>
						</div>
					</div>
					<div class="mt-4">
						<div class="flex justify-between text-sm mb-1">
							<span class="text-gray-600 dark:text-gray-400">Progress</span>
							<span class="text-gray-600 dark:text-gray-400">$0 / ${form.totalAmount || '0.00'}</span>
						</div>
						<div class="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
							<div class="h-2 rounded-full" style="width: 0%; background-color: {form.color};" />
						</div>
					</div>
				</div>
			</div>
		</div>
	{/if}
</DashboardLayout>