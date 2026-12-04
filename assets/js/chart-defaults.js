/* Chart.js global defaults: program look matching the platform (Cairo font, soft grid, clear points). */
(function(){
  if (typeof Chart === 'undefined') return;
  Chart.defaults.font.family = "'Cairo','Segoe UI',Tahoma,Arial,sans-serif";
  Chart.defaults.font.size = 12;
  Chart.defaults.color = '#33415c';
  Chart.defaults.borderColor = 'rgba(51,65,92,.12)';
  Chart.defaults.animation = false;
  Chart.defaults.plugins.legend.labels.boxWidth = 14;
  Chart.defaults.plugins.legend.labels.boxHeight = 3;
  Chart.defaults.plugins.legend.labels.usePointStyle = true;
  Chart.defaults.plugins.tooltip.backgroundColor = 'rgba(20,28,45,.92)';
  Chart.defaults.plugins.tooltip.padding = 10;
  Chart.defaults.plugins.tooltip.cornerRadius = 6;
  Chart.defaults.elements.point.radius = 3;
  Chart.defaults.elements.point.hoverRadius = 5;
  Chart.defaults.elements.point.backgroundColor = '#2f4b75';
  Chart.defaults.elements.line.borderWidth = 2.5;
  Chart.defaults.elements.line.tension = 0.25;
  Chart.defaults.scale.grid.color = 'rgba(51,65,92,.08)';
  Chart.defaults.scale.grid.tickColor = 'transparent';
  Chart.defaults.scale.ticks.padding = 6;
})();
