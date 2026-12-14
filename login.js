const form = document.getElementById('loginForm');
const usernameInput = document.getElementById('username');
const passwordInput = document.getElementById('password');
const loginButton = document.getElementById('loginButton');
const authMessage = document.getElementById('authMessage');
const sessionKey = 'kikProjectAuthenticated';
const accounts = {
  saranjana: { password: 'a1rpl1', role: 'user' },
  highschool: { password: 'a2rpl1', role: 'admin' }
};

function showMessage(message) {
  authMessage.textContent = message;
  authMessage.hidden = !message;
  if (message) {
    authMessage.dataset.type = 'error';
  } else {
    delete authMessage.dataset.type;
  }
}

[usernameInput, passwordInput].forEach(input => {
  input.addEventListener('input', () => {
    input.removeAttribute('aria-invalid');
    showMessage('');
  });
});

try {
  const activeRole = sessionStorage.getItem(sessionKey);
  if (activeRole === 'user' || activeRole === 'admin') {
    window.location.replace('dashboard.html');
  }
} catch {
  showMessage('Sesi browser tidak tersedia. Coba buka situs melalui Live Server.');
}

form.addEventListener('submit', event => {
  event.preventDefault();
  showMessage('');

  const username = usernameInput.value.trim().toLowerCase();
  const password = passwordInput.value;

  if (!username) {
    usernameInput.setAttribute('aria-invalid', 'true');
    showMessage('Username wajib diisi.');
    usernameInput.focus();
    return;
  }

  if (!password.trim()) {
    passwordInput.setAttribute('aria-invalid', 'true');
    showMessage('Sandi wajib diisi.');
    passwordInput.focus();
    return;
  }

  const account = accounts[username];

  if (!account || password !== account.password) {
    usernameInput.setAttribute('aria-invalid', 'true');
    passwordInput.setAttribute('aria-invalid', 'true');
    showMessage('Username atau sandi salah.');
    usernameInput.focus();
    return;
  }

  loginButton.disabled = true;
  try {
    sessionStorage.setItem(sessionKey, account.role);
    window.location.replace('dashboard.html');
  } catch {
    showMessage('Sesi browser tidak dapat disimpan. Coba buka situs melalui Live Server.');
    loginButton.disabled = false;
  }
});
