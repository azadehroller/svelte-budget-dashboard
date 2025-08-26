<script lang="ts">
	import { onMount, onDestroy } from 'svelte';
	import { Chart, registerables } from 'chart.js';
	import type { ChartConfiguration, ChartType, TooltipItem } from 'chart.js';

	interface Props {
		type: ChartType;
		data: ChartConfiguration['data'];
		options?: ChartConfiguration['options'];
		height?: number;
		className?: string;
	}

	let { 
		type, 
		data, 
		options = {},
		height = 300,
		className = ''
	}: Props = $props();

	let canvas: HTMLCanvasElement;
	let chart: Chart;

	// Register Chart.js components
	Chart.register(...registerables);

	onMount(() => {
		const ctx = canvas.getContext('2d');
		if (!ctx) return;

		const defaultOptions: ChartConfiguration['options'] = {
			responsive: true,
			maintainAspectRatio: false,
			plugins: {
				legend: {
					position: 'bottom',
					labels: {
						usePointStyle: true,
						padding: 20,
						font: {
							size: 12,
						},
					},
				},
				tooltip: {
					backgroundColor: 'rgba(0, 0, 0, 0.8)',
					titleColor: '#fff',
					bodyColor: '#fff',
					borderColor: 'rgba(255, 255, 255, 0.1)',
					borderWidth: 1,
					cornerRadius: 8,
					displayColors: true,
					callbacks: {
						label: (context: TooltipItem<any>) => {
							const label = context.dataset.label || '';
							const value = context.parsed?.y ?? context.parsed;
							const formattedValue = typeof value === 'number' 
								? new Intl.NumberFormat('en-US', {
									style: 'currency',
									currency: 'USD',
								}).format(value)
								: value;
							return `${label}: ${formattedValue}`;
						},
					},
				},
			},
			scales: type === 'doughnut' || type === 'pie' ? {} : {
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
		};

		chart = new Chart(ctx, {
			type,
			data,
			options: {
				...defaultOptions,
				...options,
			},
		});
	});

	onDestroy(() => {
		if (chart) {
			chart.destroy();
		}
	});

	// Update chart when data changes
	$effect(() => {
		if (chart) {
			chart.data = data;
			chart.update();
		}
	});
</script>

<div class={`relative ${className}`} style="height: {height}px;">
	<canvas bind:this={canvas}></canvas>
</div>