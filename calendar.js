document.addEventListener('DOMContentLoaded', () => {
  const calendarGrid = document.getElementById('calendar-grid');
  const currentMonthYear = document.getElementById('current-month-year');
  const selectedDateDisplay = document.getElementById('selected-date-display');
//   const weatherDateDisplay = document.getElementById('weather-date-display');
  const farmLogModal = document.getElementById('farm-log-modal');
  const cancelLogBtn = document.getElementById('cancel-log-btn');
  const farmLogForm = document.getElementById('farm-log-form');
const remindersList = document.getElementById('log-list');
const noRemindersMsg = document.getElementById('no-log-msg');

//   const addReminderBtn = document.getElementById('add-reminder-btn');

  let currentDate = new Date();
  let selectedDate = null;
  let selectedCell = null;

  const email = localStorage.getItem('email');


  // 📅 Render Calendar
  async function renderCalendar(date) {

    calendarGrid.innerHTML = '';
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    currentMonthYear.textContent = `${date.toLocaleString('default', { month: 'long' })} ${year}`;

    for (let i = 0; i < firstDay; i++) {
      const emptyCell = document.createElement('div');
      calendarGrid.appendChild(emptyCell);
    }

    for (let day = 1; day <= daysInMonth; day++) {
      const dayCell = document.createElement('div');
      dayCell.classList.add('calendar-day');
      const fullDate = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      dayCell.setAttribute('data-date', fullDate);
       dayCell.innerHTML = `<span class="date-label">${day}</span>`;

     // ✅ Add this block to check if it's today:

        const today = new Date();
  const isToday =
    day === today.getDate() &&
    month === today.getMonth() &&
    year === today.getFullYear();

  if (isToday) {
    dayCell.classList.add('today');
  }

      // 🖱️ Single click to highlight
      dayCell.addEventListener('click', async () => {
  if (selectedCell) selectedCell.classList.remove('selected');
  dayCell.classList.add('selected');
  selectedCell = dayCell;

  selectedDate = fullDate;
  selectedDateDisplay.textContent = fullDate;

  await fetchFarmLog(fullDate); // Show log below button
});


      // 🖱️ Double click to open modal and fetch data
      dayCell.addEventListener('dblclick', async () => {
        selectedDate = fullDate;
        selectedDateDisplay.textContent = fullDate;
        // weatherDateDisplay.textContent = fullDate;

        await fetchFarmLog(fullDate);
        farmLogModal.classList.remove('hidden');
      });

    
try {
  const email = localStorage.getItem('email');
  const res = await fetch(`/farm-log/${fullDate}?email=${email}`);
  if (!res.ok) throw new Error(`Server error: ${res.status}`);
  const logs = await res.json();

  if (logs.length > 0 && logs[0].crop) {
    const seedIcon = document.createElement('img');
    seedIcon.src = 'image/seed_logo.png';
    seedIcon.alt = 'Seed';
    seedIcon.classList.add('seed-icon');
    dayCell.appendChild(seedIcon);
  }
} catch (err) {
  console.error('Error fetching seed data:', err);
}

      calendarGrid.appendChild(dayCell);
    }
  }

  // 🔄 Month Navigation
  document.getElementById('prev-month-btn').addEventListener('click', () => {
    currentDate.setMonth(currentDate.getMonth() - 1);
    renderCalendar(currentDate);
  });

  document.getElementById('next-month-btn').addEventListener('click', () => {
    currentDate.setMonth(currentDate.getMonth() + 1);
    renderCalendar(currentDate);
  });

  // ❌ Cancel Modal
cancelLogBtn.addEventListener('click', () => {
  farmLogModal.classList.remove('show');
  farmLogForm.reset();
});

// ✅ Add Log Button
document.getElementById('add-log-btn').addEventListener('click', async () => {
     console.log('✅ Add Data clicked');
  if (!selectedDate) {
    alert('Please select a date first.');
    return;
  }

  selectedDateDisplay.textContent = selectedDate;
//   weatherDateDisplay.textContent = selectedDate;

  await fetchFarmLog(selectedDate);
  farmLogModal.classList.add('show'); // ✅ This matches your CSS
});

// ✅ Step 2: Dynamic Livestock Entry Logic
  const livestockList = document.getElementById('livestock-list');
  const addLivestockBtn = document.getElementById('add-livestock-btn');

  addLivestockBtn.addEventListener('click', () => {
    const entry = document.createElement('div');
    entry.classList.add('livestock-entry');
    entry.innerHTML = `
      <input type="text" class="animal-type" placeholder="Animal Type" />
      <input type="number" class="animal-count" placeholder="Count" />
      <button class="remove-livestock-btn">✕</button>
    `;
    entry.querySelector('.remove-livestock-btn').addEventListener('click', () => {
      entry.remove();
    });
    livestockList.appendChild(entry);
  });

  // 📤 Submit Farm Log
  farmLogForm.addEventListener('submit', async (e) => {
  e.preventDefault();

  const livestockEntries = Array.from(document.querySelectorAll('.livestock-entry'));
  const livestock = livestockEntries.map(entry => ({
    type: entry.querySelector('.animal-type').value.trim(),
    count: parseInt(entry.querySelector('.animal-count').value) || 0
  })).filter(animal => animal.type);

  const logData = {
    email,
    date: selectedDate,
    crop: document.getElementById('crop-type').value,
    expenses: {
      water: parseFloat(document.getElementById('expense-water').value) || 0,
      fertilizer: parseFloat(document.getElementById('expense-fertilizer').value) || 0,
      seeds: parseFloat(document.getElementById('expense-seeds').value) || 0
    },
    livestock
  };

  try {
    const response = await fetch('/farm-log', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(logData)
    });

    if (response.ok) {
      alert('Farm log saved successfully!');
      farmLogModal.classList.remove('show');
      farmLogForm.reset();
      document.getElementById('livestock-list').innerHTML = ''; // ✅ Clear dynamic entries
      await fetchFarmLog(selectedDate);
    } else {
      alert('Error saving farm log.');
    }
  } catch (err) {
    console.error('Farm log error:', err);
    alert('Server error.');
  }
});


  // 📥 Fetch Farm Log for Selected Date
 async function fetchFarmLog(date) {
  try {
    const res = await fetch(`/farm-log/${date}?email=${email}`);
    const logs = [].concat(await res.json());

    console.log('📦 logs received:', logs);
    console.log('📦 logs.length:', logs.length);
    console.log('📌 noRemindersMsg:', noRemindersMsg);
    console.log('📌 remindersList:', remindersList);

    remindersList.innerHTML = '';

    if (logs.length === 0) {
      if (noRemindersMsg) noRemindersMsg.classList.remove('hidden');
    } else {
      if (noRemindersMsg) noRemindersMsg.classList.add('hidden');

      const log = logs[0];

      // ✅ Defensive livestock array check
      const livestockArray = Array.isArray(log.livestock) ? log.livestock : [];

      // ✅ Render log summary
      const li = document.createElement('li');
      li.innerHTML = `
        <strong>Crop Planted:</strong> ${log.crop || 'None'}<br>
        <strong>Expenses:</strong> Water ₹${log.expenses?.water || 0}, Fertilizer ₹${log.expenses?.fertilizer || 0}, Seeds ₹${log.expenses?.seeds || 0}<br>
        <strong>Livestock:</strong><br>
        ${livestockArray.length > 0
          ? livestockArray.map(animal => `• ${animal.type || 'None'} (${animal.count})`).join('<br>')
          : 'None'}
      `;
      remindersList.appendChild(li);

      // ✅ Pre-fill modal fields
      document.getElementById('crop-type').value = log.crop || '';
      document.getElementById('expense-water').value = log.expenses?.water || '';
      document.getElementById('expense-fertilizer').value = log.expenses?.fertilizer || '';
      document.getElementById('expense-seeds').value = log.expenses?.seeds || '';

      const livestockList = document.getElementById('livestock-list');
      livestockList.innerHTML = '';

      livestockArray.forEach(animal => {
        const entry = document.createElement('div');
        entry.classList.add('livestock-entry');
        entry.innerHTML = `
          <input type="text" class="animal-type" value="${animal.type}" placeholder="Animal Type" />
          <input type="number" class="animal-count" value="${animal.count}" placeholder="Count" />
          <button class="remove-livestock-btn">✕</button>
        `;
        entry.querySelector('.remove-livestock-btn').addEventListener('click', () => {
          entry.remove();
        });
        livestockList.appendChild(entry);
      });
    }
  } catch (err) {
    console.error('Fetch log error:', err);
  }
}


const monthGraphBtn = document.getElementById('month-graph-btn');
const rangeGraphBtn = document.getElementById('range-graph-btn');
const monthPicker = document.getElementById('month-picker');
const rangePicker = document.getElementById('range-picker');

monthGraphBtn.addEventListener('click', () => {
  monthPicker.classList.remove('hidden');
  rangePicker.classList.add('hidden');
});

rangeGraphBtn.addEventListener('click', () => {
  rangePicker.classList.remove('hidden');
  monthPicker.classList.add('hidden');
});

document.getElementById('view-month-graph').addEventListener('click', () => {
  const monthValue = document.getElementById('month-select').value; // format: YYYY-MM
  if (!monthValue) {
    alert('Please select a month.');
    return;
  }
  const [year, month] = monthValue.split('-');
  window.location.href = `/graph.html?email=${email}&year=${year}&month=${month}`;
});

document.getElementById('view-range-graph').addEventListener('click', () => {
  const startDate = document.getElementById('start-date').value;
  const endDate = document.getElementById('end-date').value;

  if (!startDate || !endDate) {
    alert('Please select both start and end dates.');
    return;
  }

  window.location.href = `/graph.html?email=${email}&startDate=${startDate}&endDate=${endDate}`;
});


  // 🚀 Initialize
  renderCalendar(currentDate);
});

function interpretWeatherCode(code) {
  if (code === 0) return 'Sunny';
  if ([1, 2, 3].includes(code)) return 'Partly Cloudy';
  if ([45, 48].includes(code)) return 'Foggy';
  if (code >= 51 && code <= 67) return 'Rainy';
  if (code >= 71 && code <= 77) return 'Snow';
  if (code >= 80 && code <= 82) return 'Showers';
  if (code >= 95 && code <= 99) return 'Thunderstorm';
  return 'Unknown';
}

async function fetchWeather() {
  const latitude = 12.97;  // Bengaluru
  const longitude = 77.59;

  try {
    const res = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true`);
    const data = await res.json();

    if (!data.current_weather) throw new Error('Missing current_weather');

    const weather = data.current_weather;
    const description = interpretWeatherCode(weather.weathercode);
    const weatherText = `🌡️ ${weather.temperature}°C, ${description}`;
    document.getElementById('weather-text').textContent = weatherText;
  } catch (err) {
    console.error('Weather fetch error:', err);
    document.getElementById('weather-text').textContent = 'Unable to load weather.';
  }
}

document.addEventListener('DOMContentLoaded', fetchWeather);
