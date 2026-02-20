

class FormValidator {
    constructor(formId) {
        this.form = document.getElementById(formId);
        this.fields = {
            name: { element: document.getElementById('name'), error: document.getElementById('nameError') },
            email: { element: document.getElementById('email'), error: document.getElementById('emailError') },
            password: { element: document.getElementById('password'), error: document.getElementById('passwordError') },
            confirmPassword: { element: document.getElementById('confirmPassword'), error: document.getElementById('confirmPasswordError') }
        };
        this.successMessage = document.getElementById('successMessage');
        this.initializeEventListeners();
    }


    initializeEventListeners() {
        this.form.addEventListener('submit', (e) => this.handleSubmit(e));
        
      
        Object.entries(this.fields).forEach(([key, field]) => {
            field.element.addEventListener('blur', () => this.validateField(key));
            field.element.addEventListener('input', () => this.clearError(key));
        });
    }

    validateName(name) {
        const trimmedName = name.trim();
        
        if (!trimmedName) {
            return { valid: false, message: 'Name is required' };
        }
        
        if (trimmedName.length < 3) {
            return { valid: false, message: 'Name must be at least 3 characters' };
        }
        
        if (trimmedName.length > 50) {
            return { valid: false, message: 'Name must not exceed 50 characters' };
        }
        
     
        if (!/^[a-zA-Z\s\-']+$/.test(trimmedName)) {
            return { valid: false, message: 'Name can only contain letters, spaces, hyphens, and apostrophes' };
        }
        
        return { valid: true, message: '' };
    }

  
    validateEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        const trimmedEmail = email.trim();
        
        if (!trimmedEmail) {
            return { valid: false, message: 'Email is required' };
        }
        
        if (!emailRegex.test(trimmedEmail)) {
            return { valid: false, message: 'Please enter a valid email address' };
        }
        
        if (trimmedEmail.length > 100) {
            return { valid: false, message: 'Email must not exceed 100 characters' };
        }
        
        return { valid: true, message: '' };
    }

    validatePassword(password) {
        const passwordMinLength = 8;
        
        if (!password) {
            return { valid: false, message: 'Password is required' };
        }
        
        if (password.length < passwordMinLength) {
            return { valid: false, message: `Password must be at least ${passwordMinLength} characters` };
        }
        
        if (password.length > 100) {
            return { valid: false, message: 'Password must not exceed 100 characters' };
        }
        
      
        const hasUpperCase = /[A-Z]/.test(password);
        const hasLowerCase = /[a-z]/.test(password);
        const hasNumber = /[0-9]/.test(password);
        
        if (!hasUpperCase) {
            return { valid: false, message: 'Password must contain at least one uppercase letter' };
        }
        
        if (!hasLowerCase) {
            return { valid: false, message: 'Password must contain at least one lowercase letter' };
        }
        
        if (!hasNumber) {
            return { valid: false, message: 'Password must contain at least one number' };
        }
        
        return { valid: true, message: '' };
    }

    validateConfirmPassword(confirmPassword, password) {
        if (!confirmPassword) {
            return { valid: false, message: 'Please confirm your password' };
        }
        
        if (confirmPassword !== password) {
            return { valid: false, message: 'Passwords do not match' };
        }
        
        return { valid: true, message: '' };
    }

   
    validateField(fieldName) {
        const field = this.fields[fieldName];
        const value = field.element.value;
        let result;

        switch (fieldName) {
            case 'name':
                result = this.validateName(value);
                break;
            case 'email':
                result = this.validateEmail(value);
                break;
            case 'password':
                result = this.validatePassword(value);
                break;
            case 'confirmPassword':
                result = this.validateConfirmPassword(value, this.fields.password.element.value);
                break;
            default:
                return;
        }

        if (result.valid) {
            this.setFieldSuccess(fieldName);
        } else {
            this.setFieldError(fieldName, result.message);
        }
    }

    
    validateAllFields() {
        let isValid = true;
        
        Object.keys(this.fields).forEach(fieldName => {
            this.validateField(fieldName);
            
            const field = this.fields[fieldName];
            if (field.element.classList.contains('error-input')) {
                isValid = false;
            }
        });
        
        return isValid;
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

    
    showSuccessMessage() {
        this.successMessage.textContent = 'Registration successful! You can now login.';
        this.successMessage.classList.add('show');
        
        setTimeout(() => {
            this.successMessage.classList.remove('show');
        }, 3000);
    }

   
    handleSubmit(e) {
        e.preventDefault();
        
      
        this.successMessage.classList.remove('show');
        

        if (this.validateAllFields()) {
            const formData = {
                name: this.fields.name.element.value.trim(),
                email: this.fields.email.element.value.trim(),
                password: this.fields.password.element.value
            };

          
            const users = this.getStoredUsers();
            if (users.some(u => u.email.toLowerCase() === formData.email.toLowerCase())) {
                this.setFieldError('email', 'An account with this email already exists');
                return;
            }

            
            this.saveUser({ name: formData.name, email: formData.email, password: formData.password });

            this.showSuccessMessage();
            console.log('Form submitted successfully:', formData);

            setTimeout(() => {
                this.form.reset();
                Object.entries(this.fields).forEach(([key, field]) => {
                    field.element.classList.remove('success-input', 'error-input');
                    field.error.textContent = '';
                });
                   window.location.href = 'login.html';
            }, 1500);
        } else {
            console.log('Form validation failed');
        }
    }


    getStoredUsers() {
        try {
            const raw = localStorage.getItem('users');
            return raw ? JSON.parse(raw) : [];
        } catch (err) {
            return [];
        }
    }

    saveUser(user) {
        const users = this.getStoredUsers();
        users.push(user);
        localStorage.setItem('users', JSON.stringify(users));
    }
}


document.addEventListener('DOMContentLoaded', () => {
    new FormValidator('registerForm');
});
