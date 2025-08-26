<script lang="ts">
	import BaseChart from './BaseChart.svelte';
	import type { ChartData } from '$lib/types';

	interface Props {
		data: ChartData;
		height?: number;
		centerText?: {
			label: string;
			value: string;
		};
	}

	let { data, height = 300, centerText }: Props = $props();

	const options = {
		plugins: {
			legend: {
				position: 'bottom' as const,
				labels: {
					usePointStyle: true,
					padding: 20,
					font: {
						size: 12,
					},
				},
			},
			tooltip: {
				callbacks: {
					label: (context: any) => {
						const label = context.label || '';
						const value = context.parsed;
						const total = context.dataset.data.reduce((a: number, b: number) => a + b, 0);
						const percentage = ((value / total) * 100).toFixed(1);
						const formattedValue = new Intl.NumberFormat('en-US', {
							style: 'currency',
							currency: 'USD',
						}).format(value);
						return `${label}: ${formattedValue} (${percentage}%)`;
					},
				},
			},
		},
		cutout: '60%',
	};
</script>

<div class="relative">
	<BaseChart type="doughnut" {data} {options} {height} />
	
	{#if centerText}
		<div class="absolute inset-0 flex items-center justify-center">
			<div class="text-center">
				<div class="text-sm text-gray-500 dark:text-gray-400">
					{centerText.label}
				</div>
				<div class="text-lg font-bold text-gray-900 dark:text-white">
					{centerText.value}
				</div>
			</div>
		</div>
	{/if}
</div>