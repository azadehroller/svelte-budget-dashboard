<script lang="ts">
	import BaseChart from './BaseChart.svelte';
	import type { ChartData } from '$lib/types';

	interface Props {
		data: ChartData;
		height?: number;
		smooth?: boolean;
	}

	let { data, height = 300, smooth = true }: Props = $props();

	const options = {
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
			y: {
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
			x: {
				grid: {
					display: false,
				},
			},
		},
		elements: {
			line: {
				tension: smooth ? 0.4 : 0,
			},
			point: {
				radius: 4,
				hoverRadius: 6,
			},
		},
		interaction: {
			intersect: false,
			mode: 'index' as const,
		},
	};
</script>

<BaseChart type="line" {data} {options} {height} />