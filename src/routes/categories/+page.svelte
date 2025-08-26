<script lang="ts">
	import DashboardLayout from '$lib/components/DashboardLayout.svelte';
	import { transactions } from '$lib/stores/transactions';
	import { CATEGORIES } from '$lib/types';
	import { formatCurrency } from '$lib/utils/formatters';
	import { PieChart } from 'lucide-svelte';

	// Calculate stats for each category
	let categoryStats = $derived(
		Object.entries(CATEGORIES).map(([key, categoryInfo]) => {
			const categoryTransactions = $transactions.filter(t => t.category === key);
			const expenses = categoryTransactions.filter(t => t.type === 'expense');
			const income = categoryTransactions.filter(t => t.type === 'income');
			
			return {
				key,
				...categoryInfo,
				totalTransactions: categoryTransactions.length,
				totalExpenses: expenses.reduce((sum, t) => sum + t.amount, 0),
				totalIncome: income.reduce((sum, t) => sum + t.amount, 0),
				expenseCount: expenses.length,
				incomeCount: income.length,
			};
		}).filter(cat => cat.totalTransactions > 0)
		  .sort((a, b) => (b.totalExpenses + b.totalIncome) - (a.totalExpenses + a.totalIncome))
	);

	let totalExpenses = $derived(categoryStats.reduce((sum, cat) => sum + cat.totalExpenses, 0));
	let totalIncome = $derived(categoryStats.reduce((sum, cat) => sum + cat.totalIncome, 0));
</script>

<svelte:head>
	<title>Categories - Budget Dashboard</title>
</svelte:head>

<DashboardLayout>
	<div class="space-y-6">
		<!-- Header -->
		<div>
			<h1 class="text-3xl font-bold text-gray-900 dark:text-white">Categories</h1>
			<p class="text-gray-600 dark:text-gray-400 mt-1">
				View your spending and income patterns across different categories
			</p>
		</div>

		<!-- Summary Stats -->
		<div class="grid grid-cols-1 md:grid-cols-3 gap-6">
			<div class="card p-6">
				<div class="flex items-center">
					<div class="p-3 rounded-lg bg-primary-100 dark:bg-primary-900/20">
						<PieChart class="w-6 h-6 text-primary-600 dark:text-primary-400" />
					</div>
					<div class="ml-4">
						<p class="text-sm font-medium text-gray-600 dark:text-gray-400">
							Active Categories
						</p>
						<p class="text-2xl font-bold text-gray-900 dark:text-white">
							{categoryStats.length}
						</p>
					</div>
				</div>
			</div>
			
			<div class="card p-6">
				<div class="flex items-center">
					<div class="p-3 rounded-lg bg-success-100 dark:bg-success-900/20">
						<div class="w-6 h-6 text-success-600 dark:text-success-400 text-center">💰</div>
					</div>
					<div class="ml-4">
						<p class="text-sm font-medium text-gray-600 dark:text-gray-400">
							Total Income
						</p>
						<p class="text-2xl font-bold text-gray-900 dark:text-white">
							{formatCurrency(totalIncome)}
						</p>
					</div>
				</div>
			</div>
			
			<div class="card p-6">
				<div class="flex items-center">
					<div class="p-3 rounded-lg bg-danger-100 dark:bg-danger-900/20">
						<div class="w-6 h-6 text-danger-600 dark:text-danger-400 text-center">💸</div>
					</div>
					<div class="ml-4">
						<p class="text-sm font-medium text-gray-600 dark:text-gray-400">
							Total Expenses
						</p>
						<p class="text-2xl font-bold text-gray-900 dark:text-white">
							{formatCurrency(totalExpenses)}
						</p>
					</div>
				</div>
			</div>
		</div>

		<!-- Categories List -->
		{#if categoryStats.length === 0}
			<div class="card">
				<div class="text-center py-12">
					<div class="mx-auto w-24 h-24 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mb-4">
						<PieChart class="w-8 h-8 text-gray-400" />
					</div>
					<h3 class="text-lg font-medium text-gray-900 dark:text-white mb-2">
						No category data
					</h3>
					<p class="text-gray-500 dark:text-gray-400">
						Add some transactions to see category breakdowns
					</p>
				</div>
			</div>
		{:else}
			<div class="card">
				<div class="overflow-hidden">
					<!-- Desktop Table -->
					<div class="hidden md:block">
						<table class="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
							<thead class="bg-gray-50 dark:bg-gray-800">
								<tr>
									<th class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
										Category
									</th>
									<th class="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
										Total Income
									</th>
									<th class="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
										Total Expenses
									</th>
									<th class="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
										Net Amount
									</th>
									<th class="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
										Transactions
									</th>
								</tr>
							</thead>
							<tbody class="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
								{#each categoryStats as category}
									{@const netAmount = category.totalIncome - category.totalExpenses}
									<tr class="hover:bg-gray-50 dark:hover:bg-gray-700">
										<td class="px-6 py-4 whitespace-nowrap">
											<div class="flex items-center">
												<div 
													class="p-2 rounded-lg mr-3"
													style="background-color: {category.color}20; color: {category.color};"
												>
													<span class="text-lg">{category.icon}</span>
												</div>
												<div class="text-sm font-medium text-gray-900 dark:text-white">
													{category.name}
												</div>
											</div>
										</td>
										<td class="px-6 py-4 whitespace-nowrap text-right text-sm">
											{#if category.totalIncome > 0}
												<span class="text-success-600 dark:text-success-400 font-semibold">
													{formatCurrency(category.totalIncome)}
												</span>
												<div class="text-xs text-gray-500 dark:text-gray-400">
													{category.incomeCount} transaction{category.incomeCount === 1 ? '' : 's'}
												</div>
											{:else}
												<span class="text-gray-400">—</span>
											{/if}
										</td>
										<td class="px-6 py-4 whitespace-nowrap text-right text-sm">
											{#if category.totalExpenses > 0}
												<span class="text-danger-600 dark:text-danger-400 font-semibold">
													{formatCurrency(category.totalExpenses)}
												</span>
												<div class="text-xs text-gray-500 dark:text-gray-400">
													{category.expenseCount} transaction{category.expenseCount === 1 ? '' : 's'}
												</div>
											{:else}
												<span class="text-gray-400">—</span>
											{/if}
										</td>
										<td class="px-6 py-4 whitespace-nowrap text-right text-sm">
											<span class={`font-semibold ${netAmount >= 0 ? 'text-success-600 dark:text-success-400' : 'text-danger-600 dark:text-danger-400'}`}>
												{formatCurrency(netAmount)}
											</span>
										</td>
										<td class="px-6 py-4 whitespace-nowrap text-right text-sm text-gray-500 dark:text-gray-400">
											{category.totalTransactions}
										</td>
									</tr>
								{/each}
							</tbody>
						</table>
					</div>

					<!-- Mobile Cards -->
					<div class="md:hidden divide-y divide-gray-200 dark:divide-gray-700">
						{#each categoryStats as category}
							{@const netAmount = category.totalIncome - category.totalExpenses}
							<div class="p-6">
								<div class="flex items-center mb-4">
									<div 
										class="p-3 rounded-lg mr-4"
										style="background-color: {category.color}20; color: {category.color};"
									>
										<span class="text-xl">{category.icon}</span>
									</div>
									<div>
										<h3 class="font-medium text-gray-900 dark:text-white">
											{category.name}
										</h3>
										<p class="text-sm text-gray-500 dark:text-gray-400">
											{category.totalTransactions} transaction{category.totalTransactions === 1 ? '' : 's'}
										</p>
									</div>
								</div>
								
								<div class="grid grid-cols-2 gap-4">
									<div>
										<div class="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider">
											Income
										</div>
										<div class="text-sm font-semibold text-success-600 dark:text-success-400">
											{category.totalIncome > 0 ? formatCurrency(category.totalIncome) : '—'}
										</div>
									</div>
									<div>
										<div class="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider">
											Expenses
										</div>
										<div class="text-sm font-semibold text-danger-600 dark:text-danger-400">
											{category.totalExpenses > 0 ? formatCurrency(category.totalExpenses) : '—'}
										</div>
									</div>
									<div class="col-span-2 pt-2 border-t border-gray-200 dark:border-gray-700">
										<div class="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider">
											Net Amount
										</div>
										<div class={`text-sm font-semibold ${netAmount >= 0 ? 'text-success-600 dark:text-success-400' : 'text-danger-600 dark:text-danger-400'}`}>
											{formatCurrency(netAmount)}
										</div>
									</div>
								</div>
							</div>
						{/each}
					</div>
				</div>
			</div>
		{/if}

		<!-- Category Usage Chart -->
		{#if categoryStats.length > 0}
			<div class="card p-6">
				<h3 class="text-lg font-semibold text-gray-900 dark:text-white mb-6">
					Category Usage
				</h3>
				<div class="space-y-4">
					{#each categoryStats as category}
						{@const maxTransactions = Math.max(...categoryStats.map(c => c.totalTransactions))}
						<div class="flex items-center">
							<div class="flex-shrink-0 w-32 flex items-center">
								<span class="text-lg mr-2">{category.icon}</span>
								<span class="text-sm text-gray-600 dark:text-gray-400">{category.name}</span>
							</div>
							<div class="flex-1 mx-4">
								<div class="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
									<div 
										class="h-2 rounded-full"
										style="width: {(category.totalTransactions / maxTransactions) * 100}%; background-color: {category.color};"
									></div>
								</div>
							</div>
							<div class="flex-shrink-0 w-16 text-sm text-right text-gray-900 dark:text-white">
								{category.totalTransactions}
							</div>
						</div>
					{/each}
				</div>
			</div>
		{/if}
	</div>
</DashboardLayout>