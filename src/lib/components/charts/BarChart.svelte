<script lang="ts">
	import BaseChart from './BaseChart.svelte';
	import type { ChartData } from '$lib/types';

	interface Props {
		data: ChartData;
		height?: number;
		horizontal?: boolean;
	}

	let { data, height = 300, horizontal = false }: Props = $props();

	const options = {
		indexAxis: horizontal ? 'y' as const : 'x' as const,
		plugins: {
			legend: {
				display: data.datasets.length > 1,
				position: 'top' as const,
				labels: {
					usePointStyle: true,
					padding: 20,
				},
			},
		},
		scales: {
			[horizontal ? 'x' : 'y']: {
				beginAtZero: true,
				grid: {
					color: 'rgba(0, 0, 0, 0.05)',
				},
				ticks: {
					callback: function(value: any) {
						return new Intl.NumberFormat('en-US', {
							style: 'currency',
							currency: 'USD',
							minimumFractionDigits: 0,
							maximumFractionDigits: 0,
						}).format(value);
					},
				},
			},
			[horizontal ? 'y' : 'x']: {
				grid: {
					display: false,
				},
			},
		},
	};
</script>

<BaseChart type="bar" {data} {options} {height} />