// Pie chart of the Collection Overview (Blade: updatePieChartOfPaymentCollection). Chart is the global of assets/vendor/js/chartjs.min.js (Chart.js 3.7.1, same file as the Laravel layout).
const CANVAS_ID = 'payment-collection-pie-chart';
const CHART_TYPE = 'pie';
const CHART_LABELS = ['Collection', 'Renewal'];
const DATASET_LABEL = 'Payment Types';
const SLICE_COLORS = ['#55A6F8', '#EA4E3D'];
const RUPEE_SYMBOL = '₹';

let pieChart = null;

// Blade tooltip: "label: ₹N" (rounded, toLocaleString)
function tooltipLabel(context) {
  const label = context.label || '';
  const value = context.raw || 0;
  return `${label}: ${RUPEE_SYMBOL}${Math.round(value).toLocaleString()}`;
}

// Created on the first call, updated afterwards.
export function updatePaymentPieChart(collectionAmount, renewalAmount) {
  const chartData = [collectionAmount, renewalAmount];
  if (pieChart) {
    pieChart.data.datasets[0].data = chartData;
    pieChart.update();
    return;
  }
  const canvas = document.getElementById(CANVAS_ID);
  if (!canvas || !window.Chart) return;
  pieChart = new window.Chart(canvas.getContext('2d'), {
    type: CHART_TYPE,
    data: { labels: CHART_LABELS, datasets: [{ label: DATASET_LABEL, data: chartData, backgroundColor: SLICE_COLORS }] },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: true },
        tooltip: { callbacks: { label: tooltipLabel } },
      },
    },
  });
}

// A new dashboard (the page is mounted again) starts without a chart.
export function resetPaymentPieChart() {
  pieChart = null;
}
