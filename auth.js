// auth.js - LocalStorage Edition (No Backend Required)

// --- Global Theme Init ---
(function() {
    const savedTheme = localStorage.getItem('maliniar-theme') || 'dark';
    document.documentElement.setAttribute('data-theme', savedTheme);
})();

// --- Local Storage Database Helpers ---
const DB = {
    getUsers: () => JSON.parse(localStorage.getItem('maliniar_users') || '[]'),
    saveUser: (user) => {
        const users = DB.getUsers();
        users.push(user);
        localStorage.setItem('maliniar_users', JSON.stringify(users));
    },
    initDefault: () => {
        const users = DB.getUsers();
        if (users.length === 0) {
            const admin = { username: 'admin', email: 'admin@maliniar.com', password: 'admin', avatar: 'images/luffy.png', banner_color: '#FF7B00', profile_font: 'Nunito', bio: 'Default Admin Account' };
            DB.saveUser(admin);
            console.log("Default admin account created (admin/admin)");
        }
    },
    getCurrentUser: () => {
        const token = localStorage.getItem('token');
        if (!token) return null;
        return DB.getUsers().find(u => u.username === token) || null;
    },
    updateProfile: (profileData) => {
        const token = localStorage.getItem('token');
        const users = DB.getUsers();
        const index = users.findIndex(u => u.username === token);
        if (index !== -1) {
            users[index] = { ...users[index], ...profileData };
            localStorage.setItem('maliniar_users', JSON.stringify(users));
            return true;
        }
        return false;
    }
};

// --- Custom Toast System ---
function showToast(message, type = 'error') {
    let container = document.getElementById('toast-container');
    if (!container) {
        container = document.createElement('div');
        container.id = 'toast-container';
        document.body.appendChild(container);
    }
    const toast = document.createElement('div');
    toast.className = `maliniar-toast ${type}`;
    const icon = type === 'error' 
        ? `<svg width="24" height="24" viewBox="0 0 24 24" fill="#FF3B30"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/></svg>`
        : `<svg width="24" height="24" viewBox="0 0 24 24" fill="#23a559"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/></svg>`;
    toast.innerHTML = `${icon} <span>${message}</span>`;
    container.appendChild(toast);
    setTimeout(() => {
        toast.classList.add('hide');
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// --- Global Loading System ---
function showLoader() {
    let loader = document.getElementById('global-loader');
    if (!loader) {
        loader = document.createElement('div');
        loader.id = 'global-loader';
        loader.className = 'global-loader-overlay';
        loader.innerHTML = `<div class="loader-ring"></div>`; // Simplified for performance
        document.body.appendChild(loader);
    }
    setTimeout(() => loader.classList.add('active'), 10);
}
function hideLoader() {
    const loader = document.getElementById('global-loader');
    if (loader) {
        loader.classList.remove('active');
        setTimeout(() => loader.remove(), 300);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    DB.initDefault();
    updateAuthUI();

    // Register Form Handler
    const registerForm = document.getElementById('register-form');
    if (registerForm) {
        registerForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const username = document.getElementById('username').value;
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;
            const confirmPassword = document.getElementById('confirm-password').value;

            if (password !== confirmPassword) {
                showToast('Passwords do not match!', 'error');
                return;
            }

            const users = DB.getUsers();
            if (users.find(u => u.email === email || u.username === username)) {
                showToast('User already exists!', 'error');
                return;
            }

            const newUser = { username, email, password, avatar: 'images/luffy.png', banner_color: '#FF7B00', profile_font: 'Nunito', bio: '' };
            DB.saveUser(newUser);
            localStorage.setItem('token', username);
            window.location.href = 'profile.html';
        });
    }

    // Login Form Handler
    const loginForm = document.getElementById('login-form');
    if (loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;

            // Hardcoded fallback for immediate access
            if ((email === 'admin' || email === 'admin@maliniar.com') && password === 'admin') {
                const users = DB.getUsers();
                if (!users.find(u => u.username === 'admin')) {
                    DB.initDefault(); 
                }
                localStorage.setItem('token', 'admin');
                window.location.href = 'index.html';
                return;
            }

            const users = DB.getUsers();
            const user = users.find(u => (u.email === email || u.username === email) && u.password === password);

            if (user) {
                localStorage.setItem('token', user.username);
                window.location.href = 'index.html';
            } else {
                showToast('Invalid credentials!', 'error');
            }
        });
    }

    // Profile Page Logic
    const profileForm = document.getElementById('profile-form');
    if (profileForm) {
        loadProfileData();
    }
});

function updateAuthUI() {
    const user = DB.getCurrentUser();
    const headerActions = document.querySelector('.header-actions');
    const authContainer = document.querySelector('.auth-buttons-container');

    if (user && headerActions) {
        if (authContainer) authContainer.style.display = 'none';

        if (!document.getElementById('profile-btn')) {
            const profileLink = document.createElement('a');
            profileLink.href = 'profile.html';
            profileLink.id = 'profile-btn';
            profileLink.className = 'nav-item profile-nav-item';
            profileLink.style.cssText = 'cursor: pointer; text-decoration: none; background: var(--surface-color); color: var(--text-primary); box-shadow: 0 4px 0 var(--border-color); padding: 5px 15px 5px 5px; display: flex; align-items: center; gap: 12px; border-radius: 40px; font-weight: 900; border: 2px solid var(--border-color); transition: all 0.2s; height: 44px;';
            profileLink.innerHTML = `
                <img id="header-avatar" src="${user.avatar || 'images/luffy.png'}" style="width: 32px; height: 32px; border-radius: 50%; object-fit: cover; border: 2px solid var(--accent-color);">
                <span id="header-username" style="font-size: 14px;">${user.full_name || user.username}</span>
            `;
            
            const logoutBtn = document.createElement('button');
            logoutBtn.id = 'logout-btn';
            logoutBtn.className = 'nav-item-btn';
            logoutBtn.style.cssText = 'border: none; cursor: pointer; text-decoration: none; background: linear-gradient(145deg, #FF3B30, #C0392B); color: #fff; box-shadow: 0 4px 0 #922B21; padding: 0; display: flex; align-items: center; justify-content: center; border-radius: 14px; width: 44px; height: 44px; transition: all 0.2s;';
            logoutBtn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M17 7l-1.41 1.41L18.17 11H8v2h10.17l-2.58 2.58L17 17l5-5zM4 5h8V3H4c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h8v-2H4V5z"/></svg>`;
            logoutBtn.onclick = () => { localStorage.removeItem('token'); window.location.href = 'index.html'; };

            const themeSwitch = document.getElementById('theme-switch');
            headerActions.insertBefore(profileLink, themeSwitch);
            headerActions.insertBefore(logoutBtn, themeSwitch);
            
            setupProfileDropdown(profileLink, user);
        }
    }
}

function loadProfileData() {
    const user = DB.getCurrentUser();
    if (!user) {
        if (window.location.pathname.includes('profile.html')) window.location.href = 'login.html';
        return;
    }

    const safeSet = (id, val, isSrc = false) => {
        const el = document.getElementById(id);
        if (el) isSrc ? el.src = val : (el.value !== undefined ? el.value = val : el.innerText = val);
    };

    safeSet('preview-username', `@${user.username}`);
    safeSet('full_name', user.full_name || '');
    safeSet('preview-name', user.full_name || user.username);
    safeSet('bio', user.bio || '');
    safeSet('preview-bio', user.bio || 'No bio provided yet.');
    safeSet('preview-avatar', user.avatar, true);
    
    if (user.profile_font) {
        const previewName = document.getElementById('preview-name');
        if (previewName) previewName.style.fontFamily = `"${user.profile_font}", sans-serif`;
    }
    
    const previewBanner = document.getElementById('preview-banner');
    if (previewBanner) previewBanner.style.background = user.banner_color || '#FF7B00';
}

// Override the global finalizeForge function to use LocalStorage
async function finalizeForge(e) {
    if(e) e.preventDefault();
    const user = DB.getCurrentUser();
    if (!user) return;

    const data = {
        full_name: document.getElementById('full_name').value || user.username,
        bio: document.getElementById('bio').value || '',
        avatar: document.getElementById('preview-avatar').src,
        profile_font: state.font || 'Nunito',
        profile_fx: typeof activeFontFX !== 'undefined' ? activeFontFX : 'none',
        banner_color: document.getElementById('banner-color-input').value
    };

    if (DB.updateProfile(data)) {
        showToast('Profile saved locally!', 'success');
        setTimeout(() => window.location.href = 'index.html', 1000);
    }
}

function setupProfileDropdown(parentElement, user) {
    // Basic dropdown implementation (same as before but using local user data)
    parentElement.style.position = 'relative';
    let dropdown = document.getElementById('discord-profile-dropdown');
    if (!dropdown) {
        dropdown = document.createElement('div');
        dropdown.id = 'discord-profile-dropdown';
        dropdown.innerHTML = `
            <div class="d-popup-card" style="background: var(--card-bg); width: 320px; border-radius: 16px; overflow: hidden; box-shadow: 0 25px 50px var(--shadow-color); position: relative; border: 1px solid var(--card-border);">
                <div style="height: 100px; background: ${user.banner_color || '#FF7B00'};"></div>
                <div style="padding: 16px; margin-top: -30px;">
                    <img src="${user.avatar || 'images/luffy.png'}" style="width: 60px; height: 60px; border-radius: 50%; border: 5px solid var(--card-bg);">
                    <h2 style="font-size: 18px; color: var(--text-primary); margin-top: 10px;">${user.full_name || user.username}</h2>
                    <p style="color: var(--text-secondary); font-size: 12px;">@${user.username}</p>
                </div>
            </div>
        `;
        dropdown.style.cssText = `position: absolute; top: 100%; right: 0; z-index: 100; opacity: 0; visibility: hidden; transition: 0.3s; pointer-events: none;`;
        parentElement.appendChild(dropdown);
    }
    parentElement.onmouseenter = () => { dropdown.style.opacity = '1'; dropdown.style.visibility = 'visible'; };
    parentElement.onmouseleave = () => { dropdown.style.opacity = '0'; dropdown.style.visibility = 'hidden'; };
}
