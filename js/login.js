
class LoginHandler {
    constructor(formId) {
        this.form = document.getElementById(formId);
        this.fields = {
            email: { element: document.getElementById('loginEmail'), error: document.getElementById('loginEmailError') },
            password: { element: document.getElementById('loginPassword'), error: document.getElementById('loginPasswordError') }
        };
        this.successMessage = document.getElementById('loginSuccess');
        this.initialize();
    }

    initialize() {
        this.form.addEventListener('submit', e => this.handleSubmit(e));
        Object.entries(this.fields).forEach(([key, field]) => {
            field.element.addEventListener('input', () => this.clearError(key));
        });
    }

    getStoredUsers() {
        try {
            const raw = localStorage.getItem('users');
            return raw ? JSON.parse(raw) : [];
        } catch (err) {
            return [];
        }
    }

    setFieldError(fieldName, message) {
        const field = this.fields[fieldName];
        field.element.classList.remove('success-input');
        field.element.classList.add('error-input');
        field.error.textContent = message;
    }

    setFieldSuccess(fieldName) {
        const field = this.fields[fieldName];
        field.element.classList.remove('error-input');
        field.element.classList.add('success-input');
        field.error.textContent = '';
    }

    clearError(fieldName) {
        const field = this.fields[fieldName];
        field.element.classList.remove('error-input');
        field.error.textContent = '';
    }

    showSuccess(message) {
        this.successMessage.textContent = message;
        this.successMessage.classList.add('show');
        setTimeout(() => this.successMessage.classList.remove('show'), 3000);
    }

    handleSubmit(e) {
        e.preventDefault();
        this.successMessage.classList.remove('show');

        const email = this.fields.email.element.value.trim();
        const password = this.fields.password.element.value;

        if (!email) {
            this.setFieldError('email', 'Email is required');
            return;
        }

        if (!password) {
            this.setFieldError('password', 'Password is required');
            return;
        }

        const users = this.getStoredUsers();
        const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());

        if (!user) {
            this.setFieldError('email', 'No account found with this email');
            return;
        }

        if (user.password !== password) {
            this.setFieldError('password', 'Incorrect password');
            return;
        }

        this.setFieldSuccess('email');
        this.setFieldSuccess('password');
        this.showSuccess('Login successful! Redirecting...');


        console.log('User logged in:', { name: user.name, email: user.email });
  
        try {
            localStorage.setItem('currentUser', JSON.stringify({ name: user.name, email: user.email }));
        } catch (err) {
            console.warn('Could not save current user to localStorage', err);
        }
      
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 700);
        setTimeout(() => {
            this.form.reset();
            Object.entries(this.fields).forEach(([key, field]) => {
                field.element.classList.remove('success-input', 'error-input');
                field.error.textContent = '';
            });
        }, 1200);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new LoginHandler('loginForm');
});
