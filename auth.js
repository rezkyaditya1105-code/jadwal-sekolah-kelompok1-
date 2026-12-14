const sessionKey = 'kikProjectAuthenticated';

function redirectToLogin() {
  window.location.replace('index.html');
}

try {
  const role = sessionStorage.getItem(sessionKey);
  if (role !== 'user' && role !== 'admin') {
    redirectToLogin();
  } else {
    document.documentElement.dataset.userRole = role;
    document.documentElement.classList.remove('auth-pending');
    document.querySelectorAll('[data-auth-logout]').forEach(button => {
      button.addEventListener('click', () => {
        button.disabled = true;
        try {
          sessionStorage.removeItem(sessionKey);
          redirectToLogin();
        } catch {
          button.disabled = false;
          window.alert('Sesi tidak dapat dihapus. Coba buka situs melalui Live Server.');
        }
      });
    });
  }
} catch {
  window.alert('Sesi browser tidak tersedia. Coba buka situs melalui Live Server.');
  redirectToLogin();
}
