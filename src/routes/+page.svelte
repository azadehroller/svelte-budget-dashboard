<script lang="ts">
	import { onMount } from 'svelte';
	import DashboardLayout from '$lib/components/DashboardLayout.svelte';
	import MetricCard from '$lib/components/MetricCard.svelte';
	import DonutChart from '$lib/components/charts/DonutChart.svelte';
	import LineChart from '$lib/components/charts/LineChart.svelte';
	import BarChart from '$lib/components/charts/BarChart.svelte';
	
	import { dashboardMetrics, transactions, transactionsByCategory } from '$lib/stores/transactions';
	import { budgetsWithSpentAmounts } from '$lib/stores/budgets';
	import { currentUser, authStore } from '$lib/stores/auth';
	
	import { 
		createExpensesByCategoryChart, 
		createIncomeVsExpensesChart, 
		createBalanceTrendChart 
	} from '$lib/utils/chartHelpers';
	import { formatCurrency } from '$lib/utils/formatters';
	
	import { 
		Wallet, 
		TrendingUp, 
		TrendingDown, 
		PieChart, 
		Plus,
		ArrowUpRight,
		ArrowDownRight
	} from 'lucide-svelte';

	// Mock login for demo
	onMount(() => {
		if (!$currentUser) {
			authStore.login('demo@example.com', 'password');
		}
	});

	let expensesByCategoryChart = $derived(createExpensesByCategoryChart($transactions));
	let incomeVsExpensesChart = $derived(createIncomeVsExpensesChart($transactions));
	let balanceTrendChart = $derived(createBalanceTrendChart($transactions));
	
	let recentTransactions = $derived(
		$transactions
			.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
			.slice(0, 5)
	);
	
	let totalSpent = $derived($budgetsWithSpentAmounts.reduce((sum, budget) => sum + budget.spentAmount, 0));
</script>

<svelte:head>
	<title>Dashboard - Budget Dashboard</title>
</svelte:head>

<DashboardLayout>
	<div class="space-y-8">
		<!-- Page Header -->
		<div class="flex justify-between items-center">
			<div>
				<h1 class="text-3xl font-bold text-gray-900 dark:text-white">Dashboard</h1>
				<p class="text-gray-600 dark:text-gray-400 mt-1">
					Welcome back{#if $currentUser}, {$currentUser.name}{/if}! Here's your financial overview.
				</p>
			</div>
			<div class="flex space-x-3">
				<a href="/transactions/new" class="btn btn-secondary inline-flex items-center">
					<Plus class="w-4 h-4 mr-2" />
					Add Transaction
				</a>
				<a href="/budgets/new" class="btn btn-primary inline-flex items-center">
					<Plus class="w-4 h-4 mr-2" />
					Create Budget
				</a>
			</div>
		</div>

		<!-- Metrics Cards -->
		<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
			<MetricCard
				title="Total Balance"
				value={$dashboardMetrics.totalBalance}
				format="currency"
				icon={Wallet}
				color={$dashboardMetrics.totalBalance >= 0 ? 'green' : 'red'}
				trend={{ value: 12.5, isPositive: true }}
			/>
			<MetricCard
				title="Monthly Income"
				value={$dashboardMetrics.monthlyIncome}
				format="currency"
				icon={TrendingUp}
				color="green"
				trend={{ value: 8.2, isPositive: true }}
			/>
			<MetricCard
				title="Monthly Expenses"
				value={$dashboardMetrics.monthlyExpenses}
				format="currency"
				icon={TrendingDown}
				color="red"
				trend={{ value: -3.1, isPositive: false }}
			/>
			<MetricCard
				title="Savings Rate"
				value={$dashboardMetrics.savingsRate}
				format="percentage"
				icon={PieChart}
				color={$dashboardMetrics.savingsRate > 20 ? 'green' : $dashboardMetrics.savingsRate > 10 ? 'yellow' : 'red'}
				trend={{ value: 2.3, isPositive: true }}
			/>
		</div>

		<!-- Charts Row -->
		<div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
			<!-- Expenses by Category -->
			<div class="card p-6">
				<div class="flex items-center justify-between mb-6">
					<h3 class="text-lg font-semibold text-gray-900 dark:text-white">
						Expenses by Category
					</h3>
					<a href="/analytics" class="text-primary-600 hover:text-primary-700 text-sm font-medium">
						View Details
					</a>
				</div>
				{#if expensesByCategoryChart.labels.length > 0}
					<DonutChart 
						data={expensesByCategoryChart}
						height={250}
						centerText={{
							label: 'Total Spent',
							value: formatCurrency(totalSpent)
						}}
					/>
				{:else}
					<div class="flex items-center justify-center h-64 text-gray-500 dark:text-gray-400">
						No expense data available
					</div>
				{/if}
			</div>

			<!-- Income vs Expenses -->
			<div class="card p-6">
				<div class="flex items-center justify-between mb-6">
					<h3 class="text-lg font-semibold text-gray-900 dark:text-white">
						Income vs Expenses
					</h3>
					<a href="/analytics" class="text-primary-600 hover:text-primary-700 text-sm font-medium">
						View Details
					</a>
				</div>
				<BarChart data={incomeVsExpensesChart} height={250} />
			</div>
		</div>

		<!-- Bottom Row -->
		<div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
			<!-- Balance Trend -->
			<div class="lg:col-span-2 card p-6">
				<div class="flex items-center justify-between mb-6">
					<h3 class="text-lg font-semibold text-gray-900 dark:text-white">
						Balance Trend
					</h3>
					<a href="/analytics" class="text-primary-600 hover:text-primary-700 text-sm font-medium">
						View Details
					</a>
				</div>
				<LineChart data={balanceTrendChart} height={200} />
			</div>

			<!-- Recent Transactions -->
			<div class="card p-6">
				<div class="flex items-center justify-between mb-6">
					<h3 class="text-lg font-semibold text-gray-900 dark:text-white">
						Recent Transactions
					</h3>
					<a href="/transactions" class="text-primary-600 hover:text-primary-700 text-sm font-medium">
						View All
					</a>
				</div>
				<div class="space-y-4">
					{#each recentTransactions as transaction}
						<div class="flex items-center justify-between">
							<div class="flex items-center">
								<div class={`p-2 rounded-lg ${transaction.type === 'income' ? 'bg-success-100 dark:bg-success-900/20' : 'bg-danger-100 dark:bg-danger-900/20'}`}>
									{#if transaction.type === 'income'}
										<ArrowUpRight class="w-4 h-4 text-success-600 dark:text-success-400" />
									{:else}
										<ArrowDownRight class="w-4 h-4 text-danger-600 dark:text-danger-400" />
									{/if}
								</div>
								<div class="ml-3">
									<p class="text-sm font-medium text-gray-900 dark:text-white">
										{transaction.description}
									</p>
									<p class="text-xs text-gray-500 dark:text-gray-400">
										{transaction.category}
									</p>
								</div>
							</div>
							<div class="text-right">
								<p class={`text-sm font-semibold ${transaction.type === 'income' ? 'text-success-600 dark:text-success-400' : 'text-danger-600 dark:text-danger-400'}`}>
									{transaction.type === 'income' ? '+' : '-'}{formatCurrency(transaction.amount)}
								</p>
								<p class="text-xs text-gray-500 dark:text-gray-400">
									{new Date(transaction.date).toLocaleDateString()}
								</p>
							</div>
						</div>
					{:else}
						<div class="text-center text-gray-500 dark:text-gray-400 py-8">
							No transactions yet
						</div>
					{/each}
				</div>
			</div>
		</div>

		<!-- Budget Overview -->
		{#if $budgetsWithSpentAmounts.length > 0}
			<div class="card p-6">
				<div class="flex items-center justify-between mb-6">
					<h3 class="text-lg font-semibold text-gray-900 dark:text-white">
						Budget Overview
					</h3>
					<a href="/budgets" class="text-primary-600 hover:text-primary-700 text-sm font-medium">
						Manage Budgets
					</a>
				</div>
				<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
					{#each $budgetsWithSpentAmounts.slice(0, 3) as budget}
						<div class="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
							<div class="flex items-center justify-between mb-3">
								<h4 class="font-medium text-gray-900 dark:text-white">
									{budget.name}
								</h4>
								<span class={`text-xs px-2 py-1 rounded-full ${budget.isOverBudget ? 'bg-danger-100 text-danger-700 dark:bg-danger-900/20 dark:text-danger-400' : 'bg-success-100 text-success-700 dark:bg-success-900/20 dark:text-success-400'}`}>
									{budget.isOverBudget ? 'Over Budget' : 'On Track'}
								</span>
							</div>
							<div class="space-y-2">
								<div class="flex justify-between text-sm">
									<span class="text-gray-600 dark:text-gray-400">Spent</span>
									<span class="font-medium text-gray-900 dark:text-white">
										{formatCurrency(budget.spentAmount)}
									</span>
								</div>
								<div class="flex justify-between text-sm">
									<span class="text-gray-600 dark:text-gray-400">Budget</span>
									<span class="font-medium text-gray-900 dark:text-white">
										{formatCurrency(budget.totalAmount)}
									</span>
								</div>
								<div class="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
									<div 
										class={`h-2 rounded-full ${budget.isOverBudget ? 'bg-danger-500' : budget.progressPercentage > 80 ? 'bg-warning-500' : 'bg-success-500'}`}
										style="width: {Math.min(budget.progressPercentage, 100)}%"
									></div>
								</div>
								<div class="flex justify-between text-xs text-gray-500 dark:text-gray-400">
									<span>{budget.progressPercentage.toFixed(1)}% used</span>
									<span>
										{formatCurrency(budget.remainingAmount)} remaining
									</span>
								</div>
							</div>
						</div>
					{/each}
				</div>
			</div>
		{/if}
	</div>
</DashboardLayout>
