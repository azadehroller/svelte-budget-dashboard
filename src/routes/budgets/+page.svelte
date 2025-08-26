<script lang="ts">
	import DashboardLayout from '$lib/components/DashboardLayout.svelte';
	import { budgetsWithSpentAmounts, budgetStore } from '$lib/stores/budgets';
	import { formatCurrency, getProgressColorClass } from '$lib/utils/formatters';
	import { CATEGORIES } from '$lib/types';
	import { Plus, Edit, Trash2, Target, TrendingUp, AlertTriangle } from 'lucide-svelte';

	function deleteBudget(id: string) {
		if (confirm('Are you sure you want to delete this budget?')) {
			budgetStore.delete(id);
		}
	}

	let totalBudget = $derived($budgetsWithSpentAmounts.reduce((sum, budget) => sum + budget.totalAmount, 0));
	let totalSpent = $derived($budgetsWithSpentAmounts.reduce((sum, budget) => sum + budget.spentAmount, 0));
	let overBudgetCount = $derived($budgetsWithSpentAmounts.filter(budget => budget.isOverBudget).length);
</script>

<svelte:head>
	<title>Budgets - Budget Dashboard</title>
</svelte:head>

<DashboardLayout>
	<div class="space-y-6">
		<!-- Header -->
		<div class="flex flex-col sm:flex-row sm:items-center sm:justify-between">
			<div>
				<h1 class="text-3xl font-bold text-gray-900 dark:text-white">Budgets</h1>
				<p class="text-gray-600 dark:text-gray-400 mt-1">
					Track your spending against your financial goals
				</p>
			</div>
			<div class="mt-4 sm:mt-0">
				<a href="/budgets/new" class="btn btn-primary inline-flex items-center">
					<Plus class="w-4 h-4 mr-2" />
					Create Budget
				</a>
			</div>
		</div>

		<!-- Summary Stats -->
		<div class="grid grid-cols-1 md:grid-cols-3 gap-6">
			<div class="card p-6">
				<div class="flex items-center">
					<div class="p-3 rounded-lg bg-primary-100 dark:bg-primary-900/20">
						<Target class="w-6 h-6 text-primary-600 dark:text-primary-400" />
					</div>
					<div class="ml-4">
						<p class="text-sm font-medium text-gray-600 dark:text-gray-400">
							Total Budget
						</p>
						<p class="text-2xl font-bold text-gray-900 dark:text-white">
							{formatCurrency(totalBudget)}
						</p>
					</div>
				</div>
			</div>
			
			<div class="card p-6">
				<div class="flex items-center">
					<div class="p-3 rounded-lg bg-warning-100 dark:bg-warning-900/20">
						<TrendingUp class="w-6 h-6 text-warning-600 dark:text-warning-400" />
					</div>
					<div class="ml-4">
						<p class="text-sm font-medium text-gray-600 dark:text-gray-400">
							Total Spent
						</p>
						<p class="text-2xl font-bold text-gray-900 dark:text-white">
							{formatCurrency(totalSpent)}
						</p>
					</div>
				</div>
			</div>
			
			<div class="card p-6">
				<div class="flex items-center">
					<div class="p-3 rounded-lg bg-danger-100 dark:bg-danger-900/20">
						<AlertTriangle class="w-6 h-6 text-danger-600 dark:text-danger-400" />
					</div>
					<div class="ml-4">
						<p class="text-sm font-medium text-gray-600 dark:text-gray-400">
							Over Budget
						</p>
						<p class="text-2xl font-bold text-gray-900 dark:text-white">
							{overBudgetCount}
						</p>
					</div>
				</div>
			</div>
		</div>

		<!-- Budget List -->
		{#if $budgetsWithSpentAmounts.length === 0}
			<div class="card">
				<div class="text-center py-12">
					<div class="mx-auto w-24 h-24 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mb-4">
						<Target class="w-8 h-8 text-gray-400" />
					</div>
					<h3 class="text-lg font-medium text-gray-900 dark:text-white mb-2">
						No budgets yet
					</h3>
					<p class="text-gray-500 dark:text-gray-400 mb-6">
						Create your first budget to start tracking your spending
					</p>
					<a href="/budgets/new" class="btn btn-primary inline-flex items-center">
						<Plus class="w-4 h-4 mr-2" />
						Create Budget
					</a>
				</div>
			</div>
		{:else}
			<div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
				{#each $budgetsWithSpentAmounts as budget}
					<div class="card p-6">
						<div class="flex items-start justify-between mb-4">
							<div class="flex items-center">
								<div 
									class="p-3 rounded-lg mr-4"
									style="background-color: {budget.color}20; color: {budget.color};"
								>
									<span class="text-xl">
										{CATEGORIES[budget.category]?.icon || '📦'}
									</span>
								</div>
								<div>
									<h3 class="text-lg font-semibold text-gray-900 dark:text-white">
										{budget.name}
									</h3>
									<p class="text-sm text-gray-500 dark:text-gray-400">
										{CATEGORIES[budget.category]?.name} • {budget.period}
									</p>
								</div>
							</div>
							
							<div class="flex items-center space-x-2">
								<span class={`text-xs px-2 py-1 rounded-full ${budget.isOverBudget ? 'bg-danger-100 text-danger-700 dark:bg-danger-900/20 dark:text-danger-400' : budget.progressPercentage > 80 ? 'bg-warning-100 text-warning-700 dark:bg-warning-900/20 dark:text-warning-400' : 'bg-success-100 text-success-700 dark:bg-success-900/20 dark:text-success-400'}`}>
									{budget.isOverBudget ? 'Over Budget' : budget.progressPercentage > 80 ? 'At Risk' : 'On Track'}
								</span>
								<div class="flex space-x-1">
									<a
										href="/budgets/{budget.id}/edit"
										class="p-1 text-primary-600 hover:text-primary-900 dark:text-primary-400"
										title="Edit"
									>
										<Edit class="w-4 h-4" />
									</a>
									<button
										onclick={() => deleteBudget(budget.id)}
										class="p-1 text-danger-600 hover:text-danger-900 dark:text-danger-400"
										title="Delete"
									>
										<Trash2 class="w-4 h-4" />
									</button>
								</div>
							</div>
						</div>

						<!-- Budget Progress -->
						<div class="space-y-3">
							<div class="flex justify-between text-sm">
								<span class="text-gray-600 dark:text-gray-400">Progress</span>
								<span class={`font-medium ${getProgressColorClass(budget.progressPercentage, budget.isOverBudget)}`}>
									{budget.progressPercentage.toFixed(1)}%
								</span>
							</div>
							
							<div class="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3">
								<div 
									class={`h-3 rounded-full transition-all duration-300 ${budget.isOverBudget ? 'bg-danger-500' : budget.progressPercentage > 80 ? 'bg-warning-500' : 'bg-success-500'}`}
									style="width: {Math.min(budget.progressPercentage, 100)}%"
								></div>
							</div>

							<div class="flex justify-between items-center">
								<div class="text-sm">
									<span class="text-gray-600 dark:text-gray-400">Spent: </span>
									<span class="font-medium text-gray-900 dark:text-white">
										{formatCurrency(budget.spentAmount)}
									</span>
								</div>
								<div class="text-sm">
									<span class="text-gray-600 dark:text-gray-400">Budget: </span>
									<span class="font-medium text-gray-900 dark:text-white">
										{formatCurrency(budget.totalAmount)}
									</span>
								</div>
							</div>

							<div class="flex justify-between items-center pt-2 border-t border-gray-200 dark:border-gray-700">
								<div class="text-sm">
									<span class="text-gray-600 dark:text-gray-400">Remaining: </span>
									<span class={`font-medium ${budget.remainingAmount >= 0 ? 'text-success-600 dark:text-success-400' : 'text-danger-600 dark:text-danger-400'}`}>
										{formatCurrency(budget.remainingAmount)}
									</span>
								</div>
								<div class="text-xs text-gray-500 dark:text-gray-400">
									{new Date(budget.startDate).toLocaleDateString()} - {new Date(budget.endDate).toLocaleDateString()}
								</div>
							</div>
						</div>
					</div>
				{/each}
			</div>
		{/if}

		<!-- Budget Performance Chart -->
		{#if $budgetsWithSpentAmounts.length > 0}
			<div class="card p-6">
				<h3 class="text-lg font-semibold text-gray-900 dark:text-white mb-6">
					Budget Performance
				</h3>
				<div class="space-y-4">
					{#each $budgetsWithSpentAmounts as budget}
						<div class="flex items-center space-x-4">
							<div class="flex-shrink-0 w-24 text-sm text-gray-600 dark:text-gray-400">
								{budget.name}
							</div>
							<div class="flex-1">
								<div class="flex justify-between text-xs text-gray-500 dark:text-gray-400 mb-1">
									<span>{formatCurrency(budget.spentAmount)}</span>
									<span>{formatCurrency(budget.totalAmount)}</span>
								</div>
								<div class="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
									<div 
										class={`h-2 rounded-full ${budget.isOverBudget ? 'bg-danger-500' : budget.progressPercentage > 80 ? 'bg-warning-500' : 'bg-success-500'}`}
										style="width: {Math.min(budget.progressPercentage, 100)}%"
									></div>
								</div>
							</div>
							<div class={`flex-shrink-0 w-16 text-sm font-medium text-right ${getProgressColorClass(budget.progressPercentage, budget.isOverBudget)}`}>
								{budget.progressPercentage.toFixed(0)}%
							</div>
						</div>
					{/each}
				</div>
			</div>
		{/if}
	</div>
</DashboardLayout>