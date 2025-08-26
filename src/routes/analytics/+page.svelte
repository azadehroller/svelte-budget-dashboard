<script lang="ts">
	import DashboardLayout from '$lib/components/DashboardLayout.svelte';
	import DonutChart from '$lib/components/charts/DonutChart.svelte';
	import LineChart from '$lib/components/charts/LineChart.svelte';
	import BarChart from '$lib/components/charts/BarChart.svelte';
	
	import { transactions, transactionsByCategory } from '$lib/stores/transactions';
	import { 
		createExpensesByCategoryChart, 
		createIncomeVsExpensesChart, 
		createBalanceTrendChart 
	} from '$lib/utils/chartHelpers';
	import { formatCurrency } from '$lib/utils/formatters';
	import { CATEGORIES } from '$lib/types';

	let expensesByCategoryChart = $derived(createExpensesByCategoryChart($transactions));
	let incomeVsExpensesChart = $derived(createIncomeVsExpensesChart($transactions));
	let balanceTrendChart = $derived(createBalanceTrendChart($transactions));

	let totalExpenses = $derived(
		$transactions
			.filter(t => t.type === 'expense')
			.reduce((sum, t) => sum + t.amount, 0)
	);
</script>

<svelte:head>
	<title>Analytics - Budget Dashboard</title>
</svelte:head>

<DashboardLayout>
	<div class="space-y-8">
		<!-- Header -->
		<div>
			<h1 class="text-3xl font-bold text-gray-900 dark:text-white">Analytics</h1>
			<p class="text-gray-600 dark:text-gray-400 mt-1">
				Detailed insights into your financial patterns
			</p>
		</div>

		<!-- Charts Grid -->
		<div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
			<!-- Expenses by Category -->
			<div class="card p-6">
				<h3 class="text-lg font-semibold text-gray-900 dark:text-white mb-6">
					Expenses by Category
				</h3>
				{#if expensesByCategoryChart.labels.length > 0}
					<DonutChart 
						data={expensesByCategoryChart}
						height={300}
						centerText={{
							label: 'Total Spent',
							value: formatCurrency(totalExpenses)
						}}
					/>
				{:else}
					<div class="flex items-center justify-center h-64 text-gray-500 dark:text-gray-400">
						No expense data available
					</div>
				{/if}
			</div>

			<!-- Income vs Expenses Trend -->
			<div class="card p-6">
				<h3 class="text-lg font-semibold text-gray-900 dark:text-white mb-6">
					Income vs Expenses
				</h3>
				<BarChart data={incomeVsExpensesChart} height={300} />
			</div>
		</div>

		<!-- Balance Trend -->
		<div class="card p-6">
			<h3 class="text-lg font-semibold text-gray-900 dark:text-white mb-6">
				Balance Trend Over Time
			</h3>
			<LineChart data={balanceTrendChart} height={350} />
		</div>

		<!-- Category Breakdown -->
		{#if $transactionsByCategory.length > 0}
			<div class="card p-6">
				<h3 class="text-lg font-semibold text-gray-900 dark:text-white mb-6">
					Category Spending Breakdown
				</h3>
				<div class="space-y-4">
					{#each $transactionsByCategory as { category, amount }}
						{@const categoryInfo = CATEGORIES[category]}
						<div class="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
							<div class="flex items-center">
								<div class="text-2xl mr-3">
									{categoryInfo?.icon || '📦'}
								</div>
								<div>
									<div class="font-medium text-gray-900 dark:text-white">
										{categoryInfo?.name || category}
									</div>
									<div class="text-sm text-gray-500 dark:text-gray-400">
										{$transactions.filter(t => t.category === category && t.type === 'expense').length} transactions
									</div>
								</div>
							</div>
							<div class="text-right">
								<div class="text-lg font-semibold text-gray-900 dark:text-white">
									{formatCurrency(amount)}
								</div>
								<div class="text-sm text-gray-500 dark:text-gray-400">
									{((amount / totalExpenses) * 100).toFixed(1)}% of total
								</div>
							</div>
						</div>
					{/each}
				</div>
			</div>
		{/if}
	</div>
</DashboardLayout>