<script lang="ts">
	import { page } from '$app/stores';
	import { goto } from '$app/navigation';
	import DashboardLayout from '$lib/components/DashboardLayout.svelte';
	import { transactions, transactionStore } from '$lib/stores/transactions';
	import { currentUser } from '$lib/stores/auth';
	import { CATEGORIES, type TransactionCategory } from '$lib/types';
	import { ArrowLeft, Save, X, Trash2, ArrowUpRight, ArrowDownRight } from 'lucide-svelte';
	import { onMount } from 'svelte';

	const transactionId = $page.params.id;
	let transaction = $state($transactions.find(t => t.id === transactionId));

	let form = $state({
		type: transaction?.type || 'expense' as 'income' | 'expense',
		amount: transaction?.amount.toString() || '',
		description: transaction?.description || '',
		category: transaction?.category || 'food' as TransactionCategory,
		date: transaction?.date ? new Date(transaction.date).toISOString().split('T')[0] : new Date().toISOString().split('T')[0]
	});

	let errors = $state<Record<string, string>>({});
	let isSubmitting = $state(false);

	onMount(() => {
		if (!transaction) {
			// Transaction not found, redirect to transactions page
			goto('/transactions');
		}
	});

	function validateForm() {
		const newErrors: Record<string, string> = {};

		if (!form.amount || parseFloat(form.amount) <= 0) {
			newErrors.amount = 'Amount must be greater than 0';
		}

		if (!form.description.trim()) {
			newErrors.description = 'Description is required';
		}

		if (!form.category) {
			newErrors.category = 'Category is required';
		}

		if (!form.date) {
			newErrors.date = 'Date is required';
		}

		errors = newErrors;
		return Object.keys(newErrors).length === 0;
	}

	async function handleSubmit() {
		if (!validateForm() || !$currentUser || !transaction) return;

		isSubmitting = true;

		try {
			transactionStore.update(transactionId, {
				type: form.type,
				amount: parseFloat(form.amount),
				description: form.description.trim(),
				category: form.category,
				date: new Date(form.date),
				userId: $currentUser.id
			});

			// Redirect to transactions page
			await goto('/transactions');
		} catch (error) {
			console.error('Error updating transaction:', error);
		} finally {
			isSubmitting = false;
		}
	}

	function handleCancel() {
		goto('/transactions');
	}

	function handleDelete() {
		if (confirm('Are you sure you want to delete this transaction?')) {
			transactionStore.delete(transactionId);
			goto('/transactions');
		}
	}

	// Update category based on type
	$effect(() => {
		if (form.type === 'income' && !['salary', 'freelance', 'investments', 'other'].includes(form.category)) {
			form.category = 'salary';
		} else if (form.type === 'expense' && ['salary', 'freelance', 'investments'].includes(form.category)) {
			form.category = 'food';
		}
	});

	let incomeCategories = $derived(
		Object.entries(CATEGORIES).filter(([key]) => 
			['salary', 'freelance', 'investments', 'other'].includes(key)
		)
	);

	let expenseCategories = $derived(
		Object.entries(CATEGORIES).filter(([key]) => 
			!['salary', 'freelance', 'investments'].includes(key)
		)
	);

	let availableCategories = $derived(form.type === 'income' ? incomeCategories : expenseCategories);
</script>

<svelte:head>
	<title>Edit Transaction - Budget Dashboard</title>
</svelte:head>

<DashboardLayout>
	{#if transaction}
		<div class="max-w-2xl mx-auto space-y-6">
			<!-- Header -->
			<div class="flex items-center justify-between">
				<div class="flex items-center">
					<button onclick={handleCancel} class="mr-4 p-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200">
						<ArrowLeft class="w-5 h-5" />
					</button>
					<div>
						<h1 class="text-3xl font-bold text-gray-900 dark:text-white">Edit Transaction</h1>
						<p class="text-gray-600 dark:text-gray-400 mt-1">
							Update transaction details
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
					<!-- Transaction Type -->
					<div>
						<label class="form-label">Transaction Type</label>
						<div class="grid grid-cols-2 gap-3">
							<button
								type="button"
								onclick={() => form.type = 'income'}
								class={`p-3 rounded-lg border-2 font-medium transition-colors ${
									form.type === 'income'
										? 'border-success-500 bg-success-50 text-success-700 dark:bg-success-900/20 dark:text-success-300'
										: 'border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800'
								}`}
							>
								Income
							</button>
							<button
								type="button"
								onclick={() => form.type = 'expense'}
								class={`p-3 rounded-lg border-2 font-medium transition-colors ${
									form.type === 'expense'
										? 'border-danger-500 bg-danger-50 text-danger-700 dark:bg-danger-900/20 dark:text-danger-300'
										: 'border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800'
								}`}
							>
								Expense
							</button>
						</div>
					</div>

					<!-- Amount -->
					<div>
						<label class="form-label" for="amount">Amount</label>
						<div class="relative">
							<span class="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">$</span>
							<input
								id="amount"
								type="number"
								step="0.01"
								bind:value={form.amount}
								class={`form-input pl-8 ${errors.amount ? 'border-danger-500 focus:border-danger-500 focus:ring-danger-500' : ''}`}
								placeholder="0.00"
							/>
						</div>
						{#if errors.amount}
							<p class="mt-1 text-sm text-danger-600 dark:text-danger-400">{errors.amount}</p>
						{/if}
					</div>

					<!-- Description -->
					<div>
						<label class="form-label" for="description">Description</label>
						<input
							id="description"
							type="text"
							bind:value={form.description}
							class={`form-input ${errors.description ? 'border-danger-500 focus:border-danger-500 focus:ring-danger-500' : ''}`}
							placeholder="Enter description"
						/>
						{#if errors.description}
							<p class="mt-1 text-sm text-danger-600 dark:text-danger-400">{errors.description}</p>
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
							{#each availableCategories as [value, category]}
								<option {value}>
									{category.icon} {category.name}
								</option>
							{/each}
						</select>
						{#if errors.category}
							<p class="mt-1 text-sm text-danger-600 dark:text-danger-400">{errors.category}</p>
						{/if}
					</div>

					<!-- Date -->
					<div>
						<label class="form-label" for="date">Date</label>
						<input
							id="date"
							type="date"
							bind:value={form.date}
							class={`form-input ${errors.date ? 'border-danger-500 focus:border-danger-500 focus:ring-danger-500' : ''}`}
						/>
						{#if errors.date}
							<p class="mt-1 text-sm text-danger-600 dark:text-danger-400">{errors.date}</p>
						{/if}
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
							class={`btn btn-primary inline-flex items-center`}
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
				<div class="flex items-center justify-between">
					<div class="flex items-center">
						<div 
							class={`p-3 rounded-lg mr-4 ${
								form.type === 'income' 
									? 'bg-success-100 dark:bg-success-900/20 text-success-600 dark:text-success-400'
									: 'bg-danger-100 dark:bg-danger-900/20 text-danger-600 dark:text-danger-400'
							}`}
						>
							{#if form.type === 'income'}
								<ArrowUpRight class="w-6 h-6" />
							{:else}
								<ArrowDownRight class="w-6 h-6" />
							{/if}
						</div>
						<div>
							<p class="font-medium text-gray-900 dark:text-white">
								{form.description || 'Transaction description'}
							</p>
							<p class="text-sm text-gray-500 dark:text-gray-400">
								{form.category ? CATEGORIES[form.category]?.name : 'Category'} • {form.date || 'Date'}
							</p>
						</div>
					</div>
					<p class={`text-xl font-bold ${
						form.type === 'income' ? 'text-success-600 dark:text-success-400' : 'text-danger-600 dark:text-danger-400'
					}`}>
						{form.type === 'income' ? '+' : '-'}${form.amount || '0.00'}
					</p>
				</div>
			</div>
		</div>
	{/if}
</DashboardLayout>