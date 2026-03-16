const params = new URLSearchParams(window.location.search);
const email = params.get('email');
const year = params.get('year');
const month = params.get('month');
const startDate = params.get('startDate');
const endDate = params.get('endDate');

const graphTitle = document.getElementById('graph-title');
const expensesCtx = document.getElementById('expenses-chart').getContext('2d');
const livestockCtx = document.getElementById('livestock-chart').getContext('2d');

async function fetchData() {
  let url = '';
  if (year && month) {
    url = `/farm-log/${year}/${month}?email=${email}`;
    graphTitle.textContent = `Showing data for ${year}-${month}`;
  } else if (startDate && endDate) {
    url = `/farm-log/range?email=${email}&startDate=${startDate}&endDate=${endDate}`;
    graphTitle.textContent = `Showing data from ${startDate} to ${endDate}`;
  } else {
    graphTitle.textContent = 'Missing query parameters.';
    return [];
  }

  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Server error: ${res.status}`);
    return await res.json();
  } catch (err) {
    console.error('Fetch error:', err);
    graphTitle.textContent = 'Error loading data.';
    return [];
  }
}

function renderCharts(logs) {
  calculateTotalExpenses(logs);

  const dates = logs.map(log => log.date);
  const water = logs.map(log => log.expenses?.water || 0);
  const fertilizer = logs.map(log => log.expenses?.fertilizer || 0);
  const seeds = logs.map(log => log.expenses?.seeds || 0);

  new Chart(expensesCtx, {
    type: 'line',
    data: {
      labels: dates,
      datasets: [
        { label: 'Water ₹', data: water, borderColor: '#3498db', backgroundColor: '#ecf0f1', fill: false },
        { label: 'Fertilizer ₹', data: fertilizer, borderColor: '#2ecc71', backgroundColor: '#ecf0f1', fill: false },
        { label: 'Seeds ₹', data: seeds, borderColor: '#e67e22', backgroundColor: '#ecf0f1', fill: false }
      ]
    },
    options: {
      responsive: true,
      plugins: { title: { display: true, text: 'Expenses vs Date' } }
    }
  });

  const livestockCounts = {};
  logs.forEach(log => {
    const animals = Array.isArray(log.livestock) ? log.livestock : [];
    animals.forEach(({ type, count }) => {
      if (!type) return;
      livestockCounts[type] = (livestockCounts[type] || 0) + count;
    });
  });

  const animalTypes = Object.keys(livestockCounts);
  const animalCounts = Object.values(livestockCounts);

  new Chart(livestockCtx, {
    type: 'pie',
    data: {
      labels: animalTypes,
      datasets: [{
        data: animalCounts,
        backgroundColor: ['#f6b93b', '#60a3bc', '#78e08f', '#e55039', '#4a69bd']
      }]
    },
    options: {
      responsive: true,
      plugins: { title: { display: true, text: 'Livestock Distribution' } }
    }
  });
}

fetchData().then(renderCharts);

let totalExpenses = 0;

function calculateTotalExpenses(logs) {
  totalExpenses = logs.reduce((sum, log) => {
    const water = log.expenses?.water || 0;
    const fertilizer = log.expenses?.fertilizer || 0;
    const seeds = log.expenses?.seeds || 0;
    return sum + water + fertilizer + seeds;
  }, 0);
}

document.getElementById('calculate-profit-btn').addEventListener('click', () => {
  const revenue = parseFloat(document.getElementById('revenue-input').value);
  const profitDisplay = document.getElementById('profit-display');

  if (isNaN(revenue)) {
    profitDisplay.textContent = 'Please enter a valid revenue amount.';
    profitDisplay.style.color = '#333';
    return;
  }

  const profit = revenue - totalExpenses;
  profitDisplay.textContent = `Profit: ₹${profit}`;

  profitDisplay.style.color = profit >= 0 ? 'green' : 'red';
});


