



function getCurrentUser() {
    try {
        const raw = localStorage.getItem('currentUser');
        return raw ? JSON.parse(raw) : null;
    } catch (err) {
        return null;
    }
}

export function isLoggedIn() {
    return getCurrentUser() !== null;
}

export function greetUser() {
    const greetingEl = document.getElementById('userGreeting');
    const logoutBtn = document.getElementById('logoutBtn');
    const loginRegisterContainer = document.getElementById('loginRegisterContainer');
    const user = getCurrentUser();
    
    if (greetingEl) {
        greetingEl.textContent = user ? `Hi, ${user.name}` : 'Hi, Guest';
        greetingEl.style.display = user ? 'inline-block' : 'none';
    }
    if (logoutBtn) {
        logoutBtn.style.display = user ? 'inline-block' : 'none';
    }
    if (loginRegisterContainer) {
        loginRegisterContainer.style.display = user ? 'none' : 'inline-flex';
    }
}

export function setupLogout() {
    const logoutBtn = document.getElementById('logoutBtn');
    if (!logoutBtn) return;
    logoutBtn.addEventListener('click', () => {
        try { localStorage.removeItem('currentUser'); } catch (err) { }
        window.location.href = 'login.html';
    });
}

export default { getCurrentUser, isLoggedIn, greetUser, setupLogout };
