// Simple front-end only logic (no backend)
// Demo credentials
var DEMO_USER = 'admin';
var DEMO_PASS = '1234';

var vehicles = [];
var bookings = [];

function $(id) {
  return document.getElementById(id);
}

function showLogin() {
  $('login-screen').classList.remove('hidden');
  $('main-screen').classList.add('hidden');
}

function showMain(username) {
  $('login-screen').classList.add('hidden');
  $('main-screen').classList.remove('hidden');
  $('user-name').textContent = username;
  $('profile-username').textContent = username;
  updateUI();
}

function handleLogin(event) {
  event.preventDefault();
  var u = $('username').value.trim();
  var p = $('password').value.trim();
  if (u === DEMO_USER && p === DEMO_PASS) {
    localStorage.setItem('vehapp-user', u);
    showMain(u);
  } else {
    alert('Invalid credentials. Use admin / 1234');
  }
}

function handleLogout() {
  localStorage.removeItem('vehapp-user');
  showLogin();
}

// Tabs
function initTabs() {
  var buttons = document.querySelectorAll('.tab-btn');
  buttons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      buttons.forEach(function (b) { b.classList.remove('active'); });
      btn.classList.add('active');
      var tab = btn.getAttribute('data-tab');
      var sections = document.querySelectorAll('.tab-content');
      sections.forEach(function (sec) {
        if (sec.id === 'tab-' + tab) sec.classList.remove('hidden');
        else sec.classList.add('hidden');
      });
    });
  });
}

// Vehicles
function handleAddVehicle(event) {
  event.preventDefault();
  var owner = $('v-owner').value.trim();
  var model = $('v-model').value.trim();
  var year = $('v-year').value.trim();
  var reg = $('v-reg').value.trim();
  if (!owner || !model || !year || !reg) return;
  vehicles.push({ owner: owner, model: model, year: year, reg: reg });
  saveData();
  $('v-owner').value = '';
  $('v-model').value = '';
  $('v-year').value = '';
  $('v-reg').value = '';
  renderVehicles();
  renderVehicleOptions();
  updateStats();
}

function renderVehicles() {
  var body = $('vehicle-table-body');
  body.innerHTML = '';
  vehicles.forEach(function (v, index) {
    var tr = document.createElement('tr');
    tr.innerHTML =
      '<td>' + v.owner + '</td>' +
      '<td>' + v.model + '</td>' +
      '<td>' + v.year + '</td>' +
      '<td>' + v.reg + '</td>' +
      '<td><button class="btn-ghost" data-index="' + index + '">Remove</button></td>';
    body.appendChild(tr);
  });
  body.querySelectorAll('button').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var i = parseInt(btn.getAttribute('data-index'), 10);
      vehicles.splice(i, 1);
      saveData();
      renderVehicles();
      renderVehicleOptions();
      updateStats();
    });
  });
}

// Vehicle options in booking form
function renderVehicleOptions() {
  var select = $('b-vehicle');
  var current = select.value;
  select.innerHTML = '<option value="">Select vehicle</option>';
  vehicles.forEach(function (v, index) {
    var opt = document.createElement('option');
    opt.value = String(index);
    opt.textContent = v.reg + ' - ' + v.model;
    select.appendChild(opt);
  });
  if (current) select.value = current;
}

// Bookings
function handleAddBooking(event) {
  event.preventDefault();
  var vehicleIndex = $('b-vehicle').value;
  var date = $('b-date').value;
  var type = $('b-type').value.trim();
  var status = $('b-status').value;
  if (vehicleIndex === '' || !date || !type) return;
  var v = vehicles[parseInt(vehicleIndex, 10)];
  bookings.push({
    owner: v.owner,
    model: v.model,
    reg: v.reg,
    date: date,
    type: type,
    status: status
  });
  saveData();
  $('b-date').value = '';
  $('b-type').value = '';
  renderBookings();
  renderUpcoming();
  updateStats();
}

function renderBookings() {
  var body = $('booking-table-body');
  body.innerHTML = '';
  bookings.forEach(function (b) {
    var tr = document.createElement('tr');
    tr.innerHTML =
      '<td>' + b.model + '</td>' +
      '<td>' + b.reg + '</td>' +
      '<td>' + b.date + '</td>' +
      '<td>' + b.type + '</td>' +
      '<td>' + b.status + '</td>';
    body.appendChild(tr);
  });
}

function renderUpcoming() {
  var body = $('upcoming-table-body');
  body.innerHTML = '';
  bookings.filter(function (b) {
    return b.status === 'Upcoming';
  }).forEach(function (b) {
    var tr = document.createElement('tr');
    tr.innerHTML =
      '<td>' + b.model + '</td>' +
      '<td>' + b.reg + '</td>' +
      '<td>' + b.date + '</td>' +
      '<td>' + b.type + '</td>' +
      '<td>' + b.status + '</td>';
    body.appendChild(tr);
  });
}

// Stats
function updateStats() {
  $('stat-total-vehicles').textContent = vehicles.length;
  var upcomingCount = bookings.filter(function (b) { return b.status === 'Upcoming'; }).length;
  var completedCount = bookings.filter(function (b) { return b.status === 'Completed'; }).length;
  $('stat-upcoming').textContent = upcomingCount;
  $('stat-completed').textContent = completedCount;
}

// Persistence using localStorage
function saveData() {
  localStorage.setItem('vehapp-vehicles', JSON.stringify(vehicles));
  localStorage.setItem('vehapp-bookings', JSON.stringify(bookings));
}

function loadData() {
  try {
    var v = localStorage.getItem('vehapp-vehicles');
    var b = localStorage.getItem('vehapp-bookings');
    vehicles = v ? JSON.parse(v) : [];
    bookings = b ? JSON.parse(b) : [];
  } catch (e) {
    vehicles = [];
    bookings = [];
  }
}

// Init
function updateUI() {
  renderVehicles();
  renderVehicleOptions();
  renderBookings();
  renderUpcoming();
  updateStats();
}

window.addEventListener('DOMContentLoaded', function () {
  $('login-form').addEventListener('submit', handleLogin);
  $('logout-btn').addEventListener('click', handleLogout);
  $('vehicle-form').addEventListener('submit', handleAddVehicle);
  $('booking-form').addEventListener('submit', handleAddBooking);
  initTabs();
  loadData();
  var user = localStorage.getItem('vehapp-user');
  if (user) showMain(user);
  else showLogin();
});
