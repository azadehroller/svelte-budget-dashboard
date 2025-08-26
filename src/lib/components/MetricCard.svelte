<script lang="ts">
	import { formatCurrency, formatPercentage } from '$lib/utils/formatters';
	import type { ComponentType } from 'svelte';
	import { TrendingUp, TrendingDown } from 'lucide-svelte';

	interface Props {
		title: string;
		value: number;
		format?: 'currency' | 'percentage' | 'number';
		trend?: {
			value: number;
			isPositive: boolean;
		};
		icon: ComponentType;
		color?: 'blue' | 'green' | 'red' | 'yellow';
	}

	let { 
		title, 
		value, 
		format = 'number', 
		trend,
		icon,
		color = 'blue'
	}: Props = $props();

	function formatValue(val: number, fmt: string): string {
		switch (fmt) {
			case 'currency':
				return formatCurrency(val);
			case 'percentage':
				return formatPercentage(val);
			default:
				return val.toLocaleString();
		}
	}

	const colorClasses = {
		blue: {
			bg: 'bg-primary-50 dark:bg-primary-900/20',
			icon: 'text-primary-600 dark:text-primary-400',
			iconBg: 'bg-primary-100 dark:bg-primary-800/50'
		},
		green: {
			bg: 'bg-success-50 dark:bg-success-900/20',
			icon: 'text-success-600 dark:text-success-400',
			iconBg: 'bg-success-100 dark:bg-success-800/50'
		},
		red: {
			bg: 'bg-danger-50 dark:bg-danger-900/20',
			icon: 'text-danger-600 dark:text-danger-400',
			iconBg: 'bg-danger-100 dark:bg-danger-800/50'
		},
		yellow: {
			bg: 'bg-warning-50 dark:bg-warning-900/20',
			icon: 'text-warning-600 dark:text-warning-400',
			iconBg: 'bg-warning-100 dark:bg-warning-800/50'
		}
	};

	let colors = $derived(colorClasses[color]);
</script>

<div class="card p-6">
	<div class="flex items-center justify-between">
		<div class="flex items-center">
			<div class={`p-3 rounded-lg ${colors.iconBg}`}>
				<svelte:component this={icon} class={`w-6 h-6 ${colors.icon}`} />
			</div>
			<div class="ml-4">
				<p class="text-sm font-medium text-gray-600 dark:text-gray-400">
					{title}
				</p>
				<p class="text-2xl font-bold text-gray-900 dark:text-white">
					{formatValue(value, format)}
				</p>
			</div>
		</div>
	</div>
	
	{#if trend}
		<div class="mt-4 flex items-center">
			{#if trend.isPositive}
				<TrendingUp class="w-4 h-4 text-success-500 mr-1" />
				<span class="text-sm font-medium text-success-600 dark:text-success-400">
					+{formatPercentage(trend.value, 1)}
				</span>
			{:else}
				<TrendingDown class="w-4 h-4 text-danger-500 mr-1" />
				<span class="text-sm font-medium text-danger-600 dark:text-danger-400">
					{formatPercentage(trend.value, 1)}
				</span>
			{/if}
			<span class="text-sm text-gray-500 dark:text-gray-400 ml-2">
				vs last month
			</span>
		</div>
	{/if}
</div>