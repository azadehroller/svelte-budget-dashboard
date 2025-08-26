<script lang="ts">
	import DashboardLayout from '$lib/components/DashboardLayout.svelte';
	import { transactions, transactionStore } from '$lib/stores/transactions';
	import { CATEGORIES } from '$lib/types';
	import { formatCurrency, formatDate } from '$lib/utils/formatters';
	import { 
		Search, 
		Filter, 
		Plus, 
		ArrowUpRight, 
		ArrowDownRight, 
		Edit, 
		Trash2 
	} from 'lucide-svelte';

	let searchQuery = $state('');
	let selectedCategory = $state('all');
	let selectedType = $state('all');

	let filteredTransactions = $derived(
		$transactions.filter(transaction => {
			const matchesSearch = transaction.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
				transaction.category.toLowerCase().includes(searchQuery.toLowerCase());
			const matchesCategory = selectedCategory === 'all' || transaction.category === selectedCategory;
			const matchesType = selectedType === 'all' || transaction.type === selectedType;
			
			return matchesSearch && matchesCategory && matchesType;
		}).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
	);

	function deleteTransaction(id: string) {
		if (confirm('Are you sure you want to delete this transaction?')) {
			transactionStore.delete(id);
		}
	}
</script>

<svelte:head>
	<title>Transactions - Budget Dashboard</title>
</svelte:head>

<DashboardLayout>
	<div class="space-y-6">
		<!-- Header -->
		<div class="flex flex-col sm:flex-row sm:items-center sm:justify-between">
			<div>
				<h1 class="text-3xl font-bold text-gray-900 dark:text-white">Transactions</h1>
				<p class="text-gray-600 dark:text-gray-400 mt-1">
					Manage your income and expenses
				</p>
			</div>
			<div class="mt-4 sm:mt-0">
				<a href="/transactions/new" class="btn btn-primary inline-flex items-center">
					<Plus class="w-4 h-4 mr-2" />
					Add Transaction
				</a>
			</div>
		</div>

		<!-- Filters -->
		<div class="card p-6">
			<div class="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0 lg:space-x-4">
				<!-- Search -->
				<div class="relative flex-1 max-w-md">
					<Search class="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
					<input
						type="text"
						placeholder="Search transactions..."
						bind:value={searchQuery}
						class="form-input pl-10"
					/>
				</div>

				<!-- Filters -->
				<div class="flex flex-col sm:flex-row space-y-3 sm:space-y-0 sm:space-x-3">
					<select bind:value={selectedType} class="form-select">
						<option value="all">All Types</option>
						<option value="income">Income</option>
						<option value="expense">Expenses</option>
					</select>

					<select bind:value={selectedCategory} class="form-select">
						<option value="all">All Categories</option>
						{#each Object.entries(CATEGORIES) as [key, category]}
							<option value={key}>{category.name}</option>
						{/each}
					</select>
				</div>
			</div>
		</div>

		<!-- Transactions List -->
		<div class="card">
			{#if filteredTransactions.length === 0}
				<div class="text-center py-12">
					<div class="mx-auto w-24 h-24 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mb-4">
						<Search class="w-8 h-8 text-gray-400" />
					</div>
					<h3 class="text-lg font-medium text-gray-900 dark:text-white mb-2">
						No transactions found
					</h3>
					<p class="text-gray-500 dark:text-gray-400 mb-6">
						{searchQuery || selectedCategory !== 'all' || selectedType !== 'all'
							? 'Try adjusting your search or filters'
							: 'Get started by adding your first transaction'
						}
					</p>
					<a href="/transactions/new" class="btn btn-primary inline-flex items-center">
						<Plus class="w-4 h-4 mr-2" />
						Add Transaction
					</a>
				</div>
			{:else}
				<!-- Desktop Table -->
				<div class="hidden md:block overflow-hidden">
					<table class="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
						<thead class="bg-gray-50 dark:bg-gray-800">
							<tr>
								<th class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
									Description
								</th>
								<th class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
									Category
								</th>
								<th class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
									Date
								</th>
								<th class="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
									Amount
								</th>
								<th class="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
									Actions
								</th>
							</tr>
						</thead>
						<tbody class="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
							{#each filteredTransactions as transaction}
								<tr class="hover:bg-gray-50 dark:hover:bg-gray-700">
									<td class="px-6 py-4 whitespace-nowrap">
										<div class="flex items-center">
											<div class={`p-2 rounded-lg mr-3 ${transaction.type === 'income' ? 'bg-success-100 dark:bg-success-900/20' : 'bg-danger-100 dark:bg-danger-900/20'}`}>
												{#if transaction.type === 'income'}
													<ArrowUpRight class="w-4 h-4 text-success-600 dark:text-success-400" />
												{:else}
													<ArrowDownRight class="w-4 h-4 text-danger-600 dark:text-danger-400" />
												{/if}
											</div>
											<div>
												<div class="text-sm font-medium text-gray-900 dark:text-white">
													{transaction.description}
												</div>
												<div class="text-sm text-gray-500 dark:text-gray-400">
													{transaction.type === 'income' ? 'Income' : 'Expense'}
												</div>
											</div>
										</div>
									</td>
									<td class="px-6 py-4 whitespace-nowrap">
										<span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium" style="background-color: {CATEGORIES[transaction.category]?.color}20; color: {CATEGORIES[transaction.category]?.color};">
											{CATEGORIES[transaction.category]?.icon}
											<span class="ml-1">{CATEGORIES[transaction.category]?.name}</span>
										</span>
									</td>
									<td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
										{formatDate(transaction.date)}
									</td>
									<td class="px-6 py-4 whitespace-nowrap text-right text-sm">
										<span class={`font-semibold ${transaction.type === 'income' ? 'text-success-600 dark:text-success-400' : 'text-danger-600 dark:text-danger-400'}`}>
											{transaction.type === 'income' ? '+' : '-'}{formatCurrency(transaction.amount)}
										</span>
									</td>
									<td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
										<div class="flex items-center justify-end space-x-2">
											<a
												href="/transactions/{transaction.id}/edit"
												class="text-primary-600 hover:text-primary-900 dark:text-primary-400 dark:hover:text-primary-300"
												title="Edit"
											>
												<Edit class="w-4 h-4" />
											</a>
											<button
												onclick={() => deleteTransaction(transaction.id)}
												class="text-danger-600 hover:text-danger-900 dark:text-danger-400 dark:hover:text-danger-300"
												title="Delete"
											>
												<Trash2 class="w-4 h-4" />
											</button>
										</div>
									</td>
								</tr>
							{/each}
						</tbody>
					</table>
				</div>

				<!-- Mobile Cards -->
				<div class="md:hidden divide-y divide-gray-200 dark:divide-gray-700">
					{#each filteredTransactions as transaction}
						<div class="p-4">
							<div class="flex items-center justify-between">
								<div class="flex items-center min-w-0 flex-1">
									<div class={`p-2 rounded-lg mr-3 ${transaction.type === 'income' ? 'bg-success-100 dark:bg-success-900/20' : 'bg-danger-100 dark:bg-danger-900/20'}`}>
										{#if transaction.type === 'income'}
											<ArrowUpRight class="w-4 h-4 text-success-600 dark:text-success-400" />
										{:else}
											<ArrowDownRight class="w-4 h-4 text-danger-600 dark:text-danger-400" />
										{/if}
									</div>
									<div class="min-w-0 flex-1">
										<p class="text-sm font-medium text-gray-900 dark:text-white truncate">
											{transaction.description}
										</p>
										<p class="text-sm text-gray-500 dark:text-gray-400">
											{CATEGORIES[transaction.category]?.name} • {formatDate(transaction.date)}
										</p>
									</div>
								</div>
								<div class="flex items-center space-x-2">
									<div class="text-right">
										<p class={`text-sm font-semibold ${transaction.type === 'income' ? 'text-success-600 dark:text-success-400' : 'text-danger-600 dark:text-danger-400'}`}>
											{transaction.type === 'income' ? '+' : '-'}{formatCurrency(transaction.amount)}
										</p>
									</div>
									<div class="flex space-x-1">
										<a
											href="/transactions/{transaction.id}/edit"
											class="p-1 text-primary-600 hover:text-primary-900 dark:text-primary-400"
										>
											<Edit class="w-4 h-4" />
										</a>
										<button
											onclick={() => deleteTransaction(transaction.id)}
											class="p-1 text-danger-600 hover:text-danger-900 dark:text-danger-400"
										>
											<Trash2 class="w-4 h-4" />
										</button>
									</div>
								</div>
							</div>
						</div>
					{/each}
				</div>
			{/if}
		</div>

		<!-- Summary Stats -->
		<div class="grid grid-cols-1 md:grid-cols-3 gap-6">
			<div class="card p-6 text-center">
				<div class="text-2xl font-bold text-success-600 dark:text-success-400">
					{formatCurrency(filteredTransactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0))}
				</div>
				<div class="text-sm text-gray-600 dark:text-gray-400">Total Income</div>
			</div>
			<div class="card p-6 text-center">
				<div class="text-2xl font-bold text-danger-600 dark:text-danger-400">
					{formatCurrency(filteredTransactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0))}
				</div>
				<div class="text-sm text-gray-600 dark:text-gray-400">Total Expenses</div>
			</div>
			<div class="card p-6 text-center">
				<div class="text-2xl font-bold text-gray-900 dark:text-white">
					{formatCurrency(filteredTransactions.reduce((sum, t) => sum + (t.type === 'income' ? t.amount : -t.amount), 0))}
				</div>
				<div class="text-sm text-gray-600 dark:text-gray-400">Net Amount</div>
			</div>
		</div>
	</div>
</DashboardLayout>