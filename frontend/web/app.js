const API = (path) => (window.API_BASE || 'http://localhost:5000') + path;

async function fetchJSON(url, options = {}) {
  const res = await fetch(url, { headers: { 'Content-Type': 'application/json' }, ...options });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

async function loadData() {
  const [properties, tenants] = await Promise.all([
    fetchJSON(API('/api/properties')),
    fetchJSON(API('/api/tenants')),
  ]);
  renderStats(properties, tenants);
  renderProperties(properties);
  renderTenants(tenants, properties);
}

function renderStats(properties, tenants) {
  document.getElementById('propCount').textContent = String(properties.length);
  const active = tenants.filter(t => t.status === 'active').length;
  document.getElementById('tenantCount').textContent = String(active);
}

function renderProperties(properties) {
  const grid = document.getElementById('propertiesGrid');
  grid.innerHTML = '';
  properties.forEach(p => {
    const el = document.createElement('div');
    el.className = 'property-card';
    el.innerHTML = `
      <div class="property-title">${p.name}</div>
      <div><strong>Type:</strong> ${p.type}</div>
      <div><strong>Rent:</strong> $${Number(p.rent).toLocaleString()}</div>
      <div><strong>Status:</strong> ${p.status}</div>
    `;
    grid.appendChild(el);
  });
}

function renderTenants(tenants, properties) {
  const grid = document.getElementById('tenantsList');
  grid.innerHTML = '';
  tenants.forEach(t => {
    const prop = properties.find(p => p._id === t.propertyId);
    const el = document.createElement('div');
    el.className = 'tenant-card';
    el.innerHTML = `
      <div class="property-title">${t.firstName} ${t.lastName}</div>
      <div><strong>Email:</strong> ${t.email}</div>
      <div><strong>Phone:</strong> ${t.phone}</div>
      <div><strong>Property:</strong> ${prop ? prop.name : 'N/A'}</div>
      <div><strong>Status:</strong> ${t.status}</div>
    `;
    grid.appendChild(el);
  });
}

document.addEventListener('DOMContentLoaded', loadData);


