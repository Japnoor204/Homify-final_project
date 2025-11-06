// Optional: Add smooth entrance transitions or interactive effects
// For now, just a simple fade-in for the body if JS is enabled

document.addEventListener('DOMContentLoaded', () => {
  document.body.style.opacity = 0;
  setTimeout(() => {
    document.body.style.transition = 'opacity 0.8s cubic-bezier(.77,0,.18,1)';
    document.body.style.opacity = 1;
  }, 100);
});

// Modal logic
const createAccountBtn = document.querySelector('.create-account');
const registerModal = document.getElementById('register-modal');
const closeRegister = document.getElementById('close-register');
const registerForm = document.getElementById('register-form');
const registerMessage = document.getElementById('register-message');
const loginForm = document.querySelector('.login-form');
const loginMessage = document.getElementById('login-message');

if (createAccountBtn && registerModal && closeRegister) {
  createAccountBtn.onclick = (e) => {
    e.preventDefault();
    registerModal.style.display = 'flex';
    registerMessage.textContent = '';
  };
  closeRegister.onclick = () => {
    registerModal.style.display = 'none';
  };
  window.onclick = (event) => {
    if (event.target === registerModal) {
      registerModal.style.display = 'none';
    }
  };
}

const API_BASE = 'http://localhost:5000';

// Registration API
if (registerForm) {
  registerForm.onsubmit = async (e) => {
    e.preventDefault();
    registerMessage.textContent = 'Registering...';
    const email = document.getElementById('reg-email').value;
    const password = document.getElementById('reg-password').value;
    try {
      const res = await fetch(`${API_BASE}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      if (data.success) {
        registerMessage.textContent = 'Registration successful! Redirecting to Plathomify...';
        setTimeout(() => { window.location.href = 'plathomify.html'; }, 1200);
      } else {
        if (data.error && data.error.includes('exists')) {
          registerMessage.textContent = 'Email already registered. Please log in or use another email.';
        } else {
          registerMessage.textContent = data.error || 'Registration failed.';
        }
      }
    } catch (err) {
      registerMessage.textContent = 'Registration failed. Try again.';
    }
  };
}

// Login API
if (loginForm) {
  loginForm.onsubmit = async (e) => {
    e.preventDefault();
    loginMessage.textContent = 'Logging in...';
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    try {
      const res = await fetch(`${API_BASE}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      if (data.success) {
        loginMessage.textContent = 'Login successful! Redirecting to Plathomify...';
        setTimeout(() => { window.location.href = 'plathomify.html'; }, 1200);
      } else {
        loginMessage.textContent = data.error || 'Login failed.';
      }
    } catch (err) {
      loginMessage.textContent = 'Login failed. Try again.';
    }
  };
} 