<script lang="ts">
	import { goto } from '$app/navigation';
	import DashboardLayout from '$lib/components/DashboardLayout.svelte';
	import { transactionStore } from '$lib/stores/transactions';
	import { currentUser } from '$lib/stores/auth';
	import { CATEGORIES, type TransactionCategory } from '$lib/types';
	import { ArrowLeft, Save, X } from 'lucide-svelte';

	let form = $state({
		type: 'expense' as 'income' | 'expense',
		amount: '',
		description: '',
		category: 'food' as TransactionCategory,
		date: new Date().toISOString().split('T')[0]
	});

	let errors = $state<Record<string, string>>({});
	let isSubmitting = $state(false);
	let successMessage = $state('');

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

	function resetForm() {
		form = {
			type: form.type, // Keep the type selection
			amount: '',
			description: '',
			category: form.type === 'income' ? 'salary' : 'food',
			date: new Date().toISOString().split('T')[0]
		};
		errors = {};
	}

	async function handleSubmit(andAddAnother = false) {
		if (!validateForm() || !$currentUser) return;

		isSubmitting = true;

		try {
			transactionStore.add({
				type: form.type,
				amount: parseFloat(form.amount),
				description: form.description.trim(),
				category: form.category,
				date: new Date(form.date),
				userId: $currentUser.id
			});

			if (andAddAnother) {
				// Show success message and reset form
				successMessage = `${form.type === 'income' ? 'Income' : 'Expense'} added successfully!`;
				resetForm();
				// Clear success message after 3 seconds
				setTimeout(() => {
					successMessage = '';
				}, 3000);
			} else {
				// Redirect to transactions page
				await goto('/transactions');
			}
		} catch (error) {
			console.error('Error creating transaction:', error);
		} finally {
			isSubmitting = false;
		}
	}

	function handleCancel() {
		goto('/transactions');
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
	<title>Add Transaction - Budget Dashboard</title>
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
					<h1 class="text-3xl font-bold text-gray-900 dark:text-white">Add Transaction</h1>
					<p class="text-gray-600 dark:text-gray-400 mt-1">
						Record a new income or expense transaction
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
				<!-- Transaction Type -->
				<div>
					<label class="form-label">Transaction Type</label>
					<div class="grid grid-cols-2 gap-3">
						<label class="relative">
							<input
								type="radio"
								bind:group={form.type}
								value="expense"
								class="sr-only"
							/>
							<div class={`border-2 rounded-lg p-4 cursor-pointer transition-colors ${form.type === 'expense' ? 'border-danger-500 bg-danger-50 dark:bg-danger-900/20' : 'border-gray-300 dark:border-gray-600'}`}>
								<div class="text-center">
									<div class="text-2xl mb-2">💸</div>
									<div class="font-medium text-gray-900 dark:text-white">Expense</div>
									<div class="text-sm text-gray-500 dark:text-gray-400">Money going out</div>
								</div>
							</div>
						</label>

						<label class="relative">
							<input
								type="radio"
								bind:group={form.type}
								value="income"
								class="sr-only"
							/>
							<div class={`border-2 rounded-lg p-4 cursor-pointer transition-colors ${form.type === 'income' ? 'border-success-500 bg-success-50 dark:bg-success-900/20' : 'border-gray-300 dark:border-gray-600'}`}>
								<div class="text-center">
									<div class="text-2xl mb-2">💰</div>
									<div class="font-medium text-gray-900 dark:text-white">Income</div>
									<div class="text-sm text-gray-500 dark:text-gray-400">Money coming in</div>
								</div>
							</div>
						</label>
					</div>
				</div>

				<!-- Amount -->
				<div>
					<label class="form-label" for="amount">Amount</label>
					<div class="relative">
						<div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
							<span class="text-gray-500 text-sm">$</span>
						</div>
						<input
							id="amount"
							type="number"
							step="0.01"
							min="0"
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
						placeholder="What was this transaction for?"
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
						{#each availableCategories as [key, category]}
							<option value={key}>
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
						type="button"
						onclick={() => handleSubmit(true)}
						class={`btn ${form.type === 'income' ? 'btn-success' : 'btn-danger'} inline-flex items-center`}
						disabled={isSubmitting}
					>
						<Save class="w-4 h-4 mr-2" />
						{isSubmitting ? 'Saving...' : 'Save & Add Another'}
					</button>
					<button
						type="submit"
						class={`btn ${form.type === 'income' ? 'btn-success' : 'btn-primary'} inline-flex items-center`}
						disabled={isSubmitting}
					>
						<Save class="w-4 h-4 mr-2" />
						{isSubmitting ? 'Saving...' : 'Save & Close'}
					</button>
				</div>
			</form>
		</div>

		<!-- Preview -->
		{#if form.amount && form.description && form.category}
			<div class="card p-6">
				<h3 class="text-lg font-semibold text-gray-900 dark:text-white mb-4">Preview</h3>
				<div class="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
					<div class="flex items-center">
						<div class={`p-2 rounded-lg mr-3 ${form.type === 'income' ? 'bg-success-100 dark:bg-success-900/20' : 'bg-danger-100 dark:bg-danger-900/20'}`}>
							<span class="text-lg">
								{CATEGORIES[form.category]?.icon}
							</span>
						</div>
						<div>
							<div class="font-medium text-gray-900 dark:text-white">
								{form.description}
							</div>
							<div class="text-sm text-gray-500 dark:text-gray-400">
								{CATEGORIES[form.category]?.name} • {new Date(form.date).toLocaleDateString()}
							</div>
						</div>
					</div>
					<div class={`text-lg font-bold ${form.type === 'income' ? 'text-success-600 dark:text-success-400' : 'text-danger-600 dark:text-danger-400'}`}>
						{form.type === 'income' ? '+' : '-'}${parseFloat(form.amount || '0').toFixed(2)}
					</div>
				</div>
			</div>
		{/if}
	</div>
</DashboardLayout>