const { ipcRenderer } = require('electron');

// Application State
let properties = [];
let tenants = [];
let payments = [];
let maintenanceRequests = [];
let currentSection = 'dashboard';

// DOM Elements
const navLinks = document.querySelectorAll('.nav-link');
const contentSections = document.querySelectorAll('.content-section');
const propertyModal = document.getElementById('propertyModal');
const tenantModal = document.getElementById('tenantModal');
const collectRentModal = document.getElementById('collectRentModal');
const maintenanceModal = document.getElementById('maintenanceModal');
const propertyForm = document.getElementById('propertyForm');
const tenantForm = document.getElementById('tenantForm');
const collectRentForm = document.getElementById('collectRentForm');
const maintenanceForm = document.getElementById('maintenanceForm');
const propertiesGrid = document.getElementById('propertiesGrid');
const tenantsList = document.getElementById('tenantsList');
const paymentsList = document.getElementById('paymentsList');
const maintenanceList = document.getElementById('maintenanceList');
const toast = document.getElementById('toast');
const themeToggleBtn = document.getElementById('themeToggleBtn');
const tenantLedgerModal = document.getElementById('tenantLedgerModal');
const tenantLedgerContent = document.getElementById('tenantLedgerContent');

// Initialize Application
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
    setupEventListeners();
    updateDashboardStats();
    seedReportDates();
    initializeTheme();
    loadPersistedData();
});

function initializeApp() {
    // Set current date for forms
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('moveInDate').value = today;
    
    // Set lease end date to 1 year from today
    const oneYearFromNow = new Date();
    oneYearFromNow.setFullYear(oneYearFromNow.getFullYear() + 1);
    document.getElementById('leaseEnd').value = oneYearFromNow.toISOString().split('T')[0];
}

function loadSampleData() {
    // Sample properties
    properties = [
        {
            id: 1,
            name: "Sunset Apartments",
            type: "apartment",
            size: 1200,
            bedrooms: 2,
            bathrooms: 2,
            address: "123 Sunset Blvd, Los Angeles, CA",
            rent: 2500,
            deposit: 2500,
            description: "Beautiful apartment with city views",
            status: "occupied"
        },
        {
            id: 2,
            name: "Garden Villa",
            type: "house",
            size: 1800,
            bedrooms: 3,
            bathrooms: 2.5,
            address: "456 Garden St, San Francisco, CA",
            rent: 3500,
            deposit: 3500,
            description: "Spacious house with garden",
            status: "available"
        },
        {
            id: 3,
            name: "Downtown Loft",
            type: "condo",
            size: 900,
            bedrooms: 1,
            bathrooms: 1,
            address: "789 Downtown Ave, New York, NY",
            rent: 2000,
            deposit: 2000,
            description: "Modern loft in downtown area",
            status: "occupied"
        }
    ];

    // Sample tenants
    tenants = [
        {
            id: 1,
            firstName: "Sarah",
            lastName: "Johnson",
            email: "sarah.johnson@email.com",
            phone: "(555) 123-4567",
            propertyId: 1,
            moveInDate: "2023-01-15",
            leaseEnd: "2024-01-15",
            status: "active"
        },
        {
            id: 2,
            firstName: "Michael",
            lastName: "Brown",
            email: "michael.brown@email.com",
            phone: "(555) 234-5678",
            propertyId: 3,
            moveInDate: "2023-03-01",
            leaseEnd: "2024-03-01",
            status: "active"
        }
    ];

    renderProperties();
    renderTenants();
    updatePropertySelect();
    updateTenantSelect();
    updateMaintenancePropertySelect();
    updateDashboardStats();
}

async function loadPersistedData() {
    try {
        const data = await ipcRenderer.invoke('data:load');
        if (data && (data.properties?.length || data.tenants?.length || data.payments?.length || data.maintenanceRequests?.length)) {
            properties = data.properties || [];
            tenants = data.tenants || [];
            payments = data.payments || [];
            maintenanceRequests = data.maintenanceRequests || [];
            renderProperties();
            renderTenants();
            updatePropertySelect();
            updateTenantSelect();
            updateMaintenancePropertySelect();
            renderPayments();
            renderMaintenance();
            updateDashboardStats();
            return;
        }
        // Fallback to sample data on first run
        loadSampleData();
    } catch (e) {
        console.error('Failed to load persisted data', e);
        loadSampleData();
    }
}

const saveDataDebounced = debounce(saveAllData, 500);

async function saveAllData() {
    try {
        await ipcRenderer.invoke('data:save', {
            properties,
            tenants,
            payments,
            maintenanceRequests
        });
    } catch (e) {
        console.error('Failed to save data', e);
    }
}

function debounce(fn, delay) {
    let t;
    return function(...args) {
        clearTimeout(t);
        t = setTimeout(() => fn.apply(this, args), delay);
    };
}

function setupEventListeners() {
    // Navigation
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const section = this.getAttribute('data-section');
            showSection(section);
        });
    });

    // Quick Actions
    document.querySelectorAll('.action-card').forEach(card => {
        card.addEventListener('click', function() {
            const action = this.getAttribute('data-action');
            handleQuickAction(action);
        });
    });

    // Import/Export buttons
    const importBtn = document.getElementById('importDataBtn');
    const exportBtn = document.getElementById('exportDataBtn');
    if (importBtn) importBtn.addEventListener('click', importData);
    if (exportBtn) exportBtn.addEventListener('click', exportData);
    if (themeToggleBtn) themeToggleBtn.addEventListener('click', toggleTheme);

    // Property Modal
    document.getElementById('addPropertyBtn').addEventListener('click', () => {
        showModal('propertyModal');
    });

    document.getElementById('addNewPropertyBtn').addEventListener('click', () => {
        showModal('propertyModal');
    });

    document.getElementById('cancelPropertyBtn').addEventListener('click', () => {
        hideModal('propertyModal');
    });

    // Tenant Modal
    document.getElementById('addNewTenantBtn').addEventListener('click', () => {
        showModal('tenantModal');
    });

    document.getElementById('cancelTenantBtn').addEventListener('click', () => {
        hideModal('tenantModal');
    });

    // Collect rent modal control
    if (document.getElementById('cancelCollectRentBtn')) {
        document.getElementById('cancelCollectRentBtn').addEventListener('click', () => hideModal('collectRentModal'));
    }

    // Maintenance modal control
    if (document.getElementById('cancelMaintenanceBtn')) {
        document.getElementById('cancelMaintenanceBtn').addEventListener('click', () => hideModal('maintenanceModal'));
    }

    // Form Submissions
    propertyForm.addEventListener('submit', handlePropertySubmit);
    tenantForm.addEventListener('submit', handleTenantSubmit);
    if (collectRentForm) collectRentForm.addEventListener('submit', handleCollectRentSubmit);
    if (maintenanceForm) maintenanceForm.addEventListener('submit', handleMaintenanceSubmit);

    // Modal Close
    document.querySelectorAll('.close').forEach(closeBtn => {
        closeBtn.addEventListener('click', function() {
            const modal = this.closest('.modal');
            hideModal(modal.id);
        });
    });

    // Click outside modal to close
    window.addEventListener('click', function(e) {
        if (e.target.classList.contains('modal')) {
            hideModal(e.target.id);
        }
    });

    // Allow Escape key to close any open modal
    window.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            document.querySelectorAll('.modal').forEach(m => m.style.display = 'none');
            document.body.style.overflow = 'auto';
        }
    });

    // Report Generation
    document.getElementById('generateReportBtn').addEventListener('click', generateReport);

    // IPC Listeners for menu actions
    ipcRenderer.on('menu-new-property', () => {
        showModal('propertyModal');
    });

    ipcRenderer.on('menu-open-file', (event, filePath) => {
        showToast('File opened: ' + filePath, 'success');
    });
}

function showSection(sectionName) {
    // Update navigation
    navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('data-section') === sectionName) {
            link.classList.add('active');
        }
    });

    // Update content sections
    contentSections.forEach(section => {
        section.classList.remove('active');
        if (section.id === sectionName) {
            section.classList.add('active');
        }
    });

    // Always close any open modals on section change
    document.querySelectorAll('.modal').forEach(m => {
        m.style.display = 'none';
    });
    document.body.style.overflow = 'auto';

    currentSection = sectionName;
}

function showModal(modalId) {
    const modal = document.getElementById(modalId);
    modal.style.display = 'flex';
    document.body.style.overflow = 'hidden';
}

function hideModal(modalId) {
    const modal = document.getElementById(modalId);
    modal.style.display = 'none';
    document.body.style.overflow = 'auto';
    
    // Reset forms
    if (modalId === 'propertyModal') {
        propertyForm.reset();
    } else if (modalId === 'tenantModal') {
        tenantForm.reset();
        initializeApp(); // Reset dates
    }
}

function handleQuickAction(action) {
    switch (action) {
        case 'add-property':
            showSection('properties');
            showModal('propertyModal');
            break;
        case 'add-tenant':
            showSection('tenants');
            showModal('tenantModal');
            break;
        case 'collect-rent':
            updateTenantSelect();
            showSection('reports');
            showModal('collectRentModal');
            break;
        case 'maintenance':
            updateMaintenancePropertySelect();
            showSection('reports');
            showModal('maintenanceModal');
            break;
    }
}

function handlePropertySubmit(e) {
    e.preventDefault();
    
    const formData = new FormData(propertyForm);
    const property = {
        id: Date.now(),
        name: formData.get('propertyName'),
        type: formData.get('propertyType'),
        size: parseInt(formData.get('propertySize')),
        bedrooms: parseInt(formData.get('bedrooms')),
        bathrooms: parseFloat(formData.get('bathrooms')),
        address: formData.get('address'),
        rent: parseFloat(formData.get('rentAmount')),
        deposit: parseFloat(formData.get('deposit')),
        description: formData.get('description'),
        status: 'available'
    };

    properties.push(property);
    renderProperties();
    updatePropertySelect();
    updateMaintenancePropertySelect();
    updateDashboardStats();
    saveDataDebounced();
    hideModal('propertyModal');
    showToast('Property added successfully!', 'success');
}

function handleTenantSubmit(e) {
    e.preventDefault();
    
    const formData = new FormData(tenantForm);
    const tenant = {
        id: Date.now(),
        firstName: formData.get('firstName'),
        lastName: formData.get('lastName'),
        email: formData.get('email'),
        phone: formData.get('phone'),
        propertyId: parseInt(formData.get('propertySelect')),
        moveInDate: formData.get('moveInDate'),
        leaseEnd: formData.get('leaseEnd'),
        status: 'active'
    };

    tenants.push(tenant);
    
    // Update property status to occupied
    const property = properties.find(p => p.id === tenant.propertyId);
    if (property) {
        property.status = 'occupied';
    }

    renderTenants();
    renderProperties();
    updateTenantSelect();
    updateDashboardStats();
    saveDataDebounced();
    hideModal('tenantModal');
    showToast('Tenant added successfully!', 'success');
}

function handleCollectRentSubmit(e) {
    e.preventDefault();
    const formData = new FormData(collectRentForm);
    const payment = {
        id: Date.now(),
        tenantId: parseInt(formData.get('tenantId')),
        amount: parseFloat(formData.get('amount')),
        date: formData.get('date'),
        notes: formData.get('notes') || ''
    };
    payments.unshift(payment);
    renderPayments();
    saveDataDebounced();
    hideModal('collectRentModal');
    showToast('Rent payment recorded', 'success');
}

function handleMaintenanceSubmit(e) {
    e.preventDefault();
    const formData = new FormData(maintenanceForm);
    const request = {
        id: Date.now(),
        propertyId: parseInt(formData.get('propertyId')),
        title: formData.get('title'),
        description: formData.get('description'),
        priority: formData.get('priority'),
        date: formData.get('date'),
        status: 'open'
    };
    maintenanceRequests.unshift(request);
    renderMaintenance();
    saveDataDebounced();
    hideModal('maintenanceModal');
    showToast('Maintenance request created', 'success');
}

function renderProperties() {
    propertiesGrid.innerHTML = '';
    
    properties.forEach(property => {
        const propertyCard = createPropertyCard(property);
        propertiesGrid.appendChild(propertyCard);
    });
}

function createPropertyCard(property) {
    const card = document.createElement('div');
    card.className = 'property-card';
    
    const statusClass = property.status === 'occupied' ? 'occupied' : 'available';
    const statusText = property.status === 'occupied' ? 'Occupied' : 'Available';
    
    card.innerHTML = `
        <div class="property-image">
            <i class="fas fa-home"></i>
        </div>
        <div class="property-content">
            <h3 class="property-title">${property.name}</h3>
            <div class="property-details">
                <p><strong>Type:</strong> ${property.type.charAt(0).toUpperCase() + property.type.slice(1)}</p>
                <p><strong>Size:</strong> ${property.size} sq ft</p>
                <p><strong>Bedrooms:</strong> ${property.bedrooms}</p>
                <p><strong>Bathrooms:</strong> ${property.bathrooms}</p>
                <p><strong>Address:</strong> ${property.address}</p>
                <p><strong>Status:</strong> <span class="status-${statusClass}">${statusText}</span></p>
            </div>
            <div class="property-price">$${property.rent.toLocaleString()}/month</div>
            <div class="property-actions">
                <button class="btn btn-primary btn-sm" onclick="editProperty(${property.id})">
                    <i class="fas fa-edit"></i> Edit
                </button>
                <button class="btn btn-secondary btn-sm" onclick="viewProperty(${property.id})">
                    <i class="fas fa-eye"></i> View
                </button>
                <button class="btn btn-secondary btn-sm" onclick="deleteProperty(${property.id})">
                    <i class="fas fa-trash"></i> Delete
                </button>
            </div>
        </div>
    `;
    
    return card;
}

function renderTenants() {
    tenantsList.innerHTML = '';
    
    tenants.forEach(tenant => {
        const tenantCard = createTenantCard(tenant);
        tenantsList.appendChild(tenantCard);
    });
}

function createTenantCard(tenant) {
    const property = properties.find(p => p.id === tenant.propertyId);
    const propertyName = property ? property.name : 'Unknown Property';
    
    const card = document.createElement('div');
    card.className = 'tenant-card';
    
    const initials = tenant.firstName.charAt(0) + tenant.lastName.charAt(0);
    
    const balanceInfo = getTenantMonthlyBalance(tenant.id);
    card.innerHTML = `
        <div class="tenant-header">
            <div class="tenant-avatar">${initials}</div>
            <div class="tenant-info">
                <h3>${tenant.firstName} ${tenant.lastName}</h3>
                <p>${propertyName}</p>
                <p><strong>Balance this month:</strong> ${formatCurrency(balanceInfo.balance)}</p>
            </div>
        </div>
        <div class="tenant-details">
            <p><strong>Email:</strong> ${tenant.email}</p>
            <p><strong>Phone:</strong> ${tenant.phone}</p>
            <p><strong>Move-in Date:</strong> ${new Date(tenant.moveInDate).toLocaleDateString()}</p>
            <p><strong>Lease End:</strong> ${new Date(tenant.leaseEnd).toLocaleDateString()}</p>
            <p><strong>Status:</strong> <span class="status-${tenant.status}">${tenant.status.charAt(0).toUpperCase() + tenant.status.slice(1)}</span></p>
        </div>
        <div class="property-actions" style="margin-top: 1rem;">
            <button class="btn btn-primary btn-sm" onclick="editTenant(${tenant.id})">
                <i class="fas fa-edit"></i> Edit
            </button>
            <button class="btn btn-secondary btn-sm" onclick="viewTenant(${tenant.id})">
                <i class="fas fa-eye"></i> View
            </button>
            <button class="btn btn-secondary btn-sm" onclick="deleteTenant(${tenant.id})">
                <i class="fas fa-trash"></i> Delete
            </button>
            <button class="btn btn-secondary btn-sm" onclick="viewTenantLedger(${tenant.id})">
                <i class="fas fa-receipt"></i> Ledger
            </button>
        </div>
    `;
    
    return card;
}

// Theme handling
function initializeTheme() {
    const saved = localStorage.getItem('homify-theme');
    if (saved === 'dark') {
        document.body.classList.add('dark');
    }
}

function toggleTheme() {
    document.body.classList.toggle('dark');
    localStorage.setItem('homify-theme', document.body.classList.contains('dark') ? 'dark' : 'light');
}

// Tenant ledger helpers
function getTenantMonthlyBalance(tenantId) {
    const tenant = tenants.find(t => t.id === tenantId);
    const property = tenant ? properties.find(p => p.id === tenant.propertyId) : null;
    const monthlyRent = property ? Number(property.rent) : 0;
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();
    const paidThisMonth = payments
        .filter(p => p.tenantId === tenantId)
        .filter(p => {
            const d = new Date(p.date);
            return d.getFullYear() === year && d.getMonth() === month;
        })
        .reduce((sum, p) => sum + Number(p.amount), 0);
    return { rent: monthlyRent, paid: paidThisMonth, balance: Math.max(monthlyRent - paidThisMonth, 0) };
}

function viewTenantLedger(tenantId) {
    const tenant = tenants.find(t => t.id === tenantId);
    if (!tenant) return;
    const property = properties.find(p => p.id === tenant.propertyId);
    const ledgerPayments = payments.filter(p => p.tenantId === tenantId).sort((a,b) => new Date(b.date) - new Date(a.date));
    const { rent, paid, balance } = getTenantMonthlyBalance(tenantId);

    tenantLedgerContent.innerHTML = `
        <div style="margin-bottom:1rem;">
            <p><strong>Tenant:</strong> ${tenant.firstName} ${tenant.lastName}</p>
            <p><strong>Property:</strong> ${property ? property.name : 'N/A'}</p>
            <p><strong>Monthly Rent:</strong> ${formatCurrency(rent)} | <strong>Paid This Month:</strong> ${formatCurrency(paid)} | <strong>Balance:</strong> ${formatCurrency(balance)}</p>
        </div>
        <div>
            <h3 style="margin: 1rem 0;">Payments</h3>
            ${ledgerPayments.length === 0 ? '<p style="color:#666;">No payments found.</p>' : ''}
        </div>
    `;

    if (ledgerPayments.length > 0) {
        ledgerPayments.forEach(p => {
            const row = document.createElement('div');
            row.className = 'summary-item';
            row.innerHTML = `
                <span class="label">${new Date(p.date).toLocaleDateString()}${p.notes ? ' - ' + p.notes : ''}</span>
                <span class="value">${formatCurrency(Number(p.amount))}</span>
            `;
            tenantLedgerContent.appendChild(row);
        });
    }

    showModal('tenantLedgerModal');
}

function updatePropertySelect() {
    const propertySelect = document.getElementById('propertySelect');
    propertySelect.innerHTML = '<option value="">Select Property</option>';
    
    properties.forEach(property => {
        if (property.status === 'available') {
            const option = document.createElement('option');
            option.value = property.id;
            option.textContent = property.name;
            propertySelect.appendChild(option);
        }
    });
}

function updateTenantSelect() {
    const tenantSelect = document.getElementById('rentTenantSelect');
    if (!tenantSelect) return;
    tenantSelect.innerHTML = '<option value="">Select Tenant</option>';
    tenants
        .filter(t => t.status === 'active')
        .forEach(t => {
            const option = document.createElement('option');
            option.value = t.id;
            const property = properties.find(p => p.id === t.propertyId);
            option.textContent = `${t.firstName} ${t.lastName}${property ? ' - ' + property.name : ''}`;
            tenantSelect.appendChild(option);
        });
}

function updateMaintenancePropertySelect() {
    const sel = document.getElementById('maintenancePropertySelect');
    if (!sel) return;
    sel.innerHTML = '<option value="">Select Property</option>';
    properties.forEach(p => {
        const option = document.createElement('option');
        option.value = p.id;
        option.textContent = p.name;
        sel.appendChild(option);
    });
}

function editProperty(id) {
    const property = properties.find(p => p.id === id);
    if (property) {
        // Populate form with property data
        document.getElementById('propertyName').value = property.name;
        document.getElementById('propertyType').value = property.type;
        document.getElementById('propertySize').value = property.size;
        document.getElementById('bedrooms').value = property.bedrooms;
        document.getElementById('bathrooms').value = property.bathrooms;
        document.getElementById('address').value = property.address;
        document.getElementById('rentAmount').value = property.rent;
        document.getElementById('deposit').value = property.deposit;
        document.getElementById('description').value = property.description;
        
        showModal('propertyModal');
        showToast('Property loaded for editing', 'info');
    }
}

function viewProperty(id) {
    const property = properties.find(p => p.id === id);
    if (property) {
        showToast(`Viewing ${property.name}`, 'info');
    }
}

function deleteProperty(id) {
    if (confirm('Are you sure you want to delete this property?')) {
        properties = properties.filter(p => p.id !== id);
        renderProperties();
        updatePropertySelect();
        updateDashboardStats();
        saveDataDebounced();
        showToast('Property deleted successfully', 'success');
    }
}

function editTenant(id) {
    const tenant = tenants.find(t => t.id === id);
    if (tenant) {
        // Populate form with tenant data
        document.getElementById('firstName').value = tenant.firstName;
        document.getElementById('lastName').value = tenant.lastName;
        document.getElementById('email').value = tenant.email;
        document.getElementById('phone').value = tenant.phone;
        document.getElementById('propertySelect').value = tenant.propertyId;
        document.getElementById('moveInDate').value = tenant.moveInDate;
        document.getElementById('leaseEnd').value = tenant.leaseEnd;
        
        showModal('tenantModal');
        showToast('Tenant loaded for editing', 'info');
    }
}

function viewTenant(id) {
    const tenant = tenants.find(t => t.id === id);
    if (tenant) {
        showToast(`Viewing ${tenant.firstName} ${tenant.lastName}`, 'info');
    }
}

function deleteTenant(id) {
    if (confirm('Are you sure you want to delete this tenant?')) {
        const tenant = tenants.find(t => t.id === id);
        if (tenant) {
            // Update property status to available
            const property = properties.find(p => p.id === tenant.propertyId);
            if (property) {
                property.status = 'available';
            }
        }
        
        tenants = tenants.filter(t => t.id !== id);
        renderTenants();
        renderProperties();
        updatePropertySelect();
        updateDashboardStats();
        saveDataDebounced();
        showToast('Tenant deleted successfully', 'success');
    }
}

function generateReport() {
    const reportType = document.getElementById('reportType').value;
    showToast(`Generating ${reportType} report...`, 'info');
    
    // Simulate report generation
    setTimeout(() => {
        showToast('Report generated successfully!', 'success');
    }, 2000);
}

function showToast(message, type = 'info') {
    toast.textContent = message;
    toast.className = `toast ${type}`;
    toast.classList.add('show');
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

// Utility Functions
function formatCurrency(amount) {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD'
    }).format(amount);
}

function formatDate(dateString) {
    return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
}

// Export data functionality
function exportData() {
    const data = {
        properties: properties,
        tenants: tenants,
        payments: payments,
        maintenanceRequests: maintenanceRequests,
        exportDate: new Date().toISOString()
    };
    
    const dataStr = JSON.stringify(data, null, 2);
    const dataBlob = new Blob([dataStr], {type: 'application/json'});
    
    const link = document.createElement('a');
    link.href = URL.createObjectURL(dataBlob);
    link.download = `flatsyns-data-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
}

// Import data functionality
function importData() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    
    input.onchange = function(e) {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = function(e) {
                try {
                    const data = JSON.parse(e.target.result);
                    if (data.properties && data.tenants) {
                        properties = data.properties;
                        tenants = data.tenants;
                        payments = data.payments || [];
                        maintenanceRequests = data.maintenanceRequests || [];
                        renderProperties();
                        renderTenants();
                        updatePropertySelect();
                        updateDashboardStats();
                        renderPayments();
                        renderMaintenance();
                        showToast('Data imported successfully!', 'success');
                    } else {
                        showToast('Invalid data format', 'error');
                    }
                } catch (error) {
                    showToast('Error importing data', 'error');
                }
            };
            reader.readAsText(file);
        }
    };
    
    input.click();
}

// Dashboard stats updater
function updateDashboardStats() {
    const totalPropertiesEl = document.getElementById('totalPropertiesCount');
    const activeTenantsEl = document.getElementById('activeTenantsCount');
    const occupancyRateEl = document.getElementById('occupancyRateValue');

    if (!totalPropertiesEl || !activeTenantsEl || !occupancyRateEl) return;

    const totalProps = properties.length;
    const activeTenants = tenants.filter(t => t.status === 'active').length;
    const occupiedProps = properties.filter(p => p.status === 'occupied').length;
    const occupancyRate = totalProps > 0 ? Math.round((occupiedProps / totalProps) * 100) : 0;

    totalPropertiesEl.textContent = String(totalProps);
    activeTenantsEl.textContent = String(activeTenants);
    occupancyRateEl.textContent = `${occupancyRate}%`;
}

// Render payments list
function renderPayments() {
    if (!paymentsList) return;
    if (payments.length === 0) {
        paymentsList.innerHTML = '<p style="color:#666;">No payments yet.</p>';
        return;
    }
    paymentsList.innerHTML = '';
    payments.forEach(p => {
        const tenant = tenants.find(t => t.id === p.tenantId);
        const name = tenant ? `${tenant.firstName} ${tenant.lastName}` : 'Unknown Tenant';
        const el = document.createElement('div');
        el.className = 'summary-item';
        el.innerHTML = `
            <span class="label">${new Date(p.date).toLocaleDateString()} - ${name}</span>
            <span class="value">$${Number(p.amount).toLocaleString()}</span>
        `;
        paymentsList.appendChild(el);
    });
}

// Render maintenance list
function renderMaintenance() {
    if (!maintenanceList) return;
    if (maintenanceRequests.length === 0) {
        maintenanceList.innerHTML = '<p style="color:#666;">No maintenance requests.</p>';
        return;
    }
    maintenanceList.innerHTML = '';
    maintenanceRequests.forEach(r => {
        const property = properties.find(p => p.id === r.propertyId);
        const el = document.createElement('div');
        el.className = 'summary-item';
        el.innerHTML = `
            <span class="label">${new Date(r.date).toLocaleDateString()} - ${property ? property.name : 'Unknown Property'} - ${r.title} (${r.priority})</span>
            <span class="value">${r.status}</span>
        `;
        maintenanceList.appendChild(el);
    });
}

function seedReportDates() {
    const today = new Date().toISOString().split('T')[0];
    const rentDate = document.getElementById('rentDate');
    const maintDate = document.getElementById('maintenanceDate');
    if (rentDate) rentDate.value = today;
    if (maintDate) maintDate.value = today;
}


