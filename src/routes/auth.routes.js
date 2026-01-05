const express = require('express');
const router = express.Router();
const authController = require('../controllers/auth.controller');

/* ===========================
   MODERN AUTH PAGE ROUTE
   =========================== */
router.get('/', (req, res) => {
    res.send(`
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>Dagi Store| Sign In</title>
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;600;700&display=swap" rel="stylesheet">
    <style>
        :root {
            --primary: #6366f1;
            --primary-hover: #4f46e5;
            --bg-gradient: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%);
            --glass: rgba(255, 255, 255, 0.95);
            --text-main: #1e293b;
            --text-muted: #64748b;
        }

        * { margin:0; padding:0; box-sizing:border-box; font-family: 'Inter', sans-serif; }

        body {
            display: flex; justify-content: center; align-items: center;
            min-height: 100vh; background: var(--bg-gradient);
            padding: 20px;
        }

        .auth-card {
            background: var(--glass);
            width: 1000px; max-width: 100%; height: 620px;
            border-radius: 24px; display: flex;
            box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.1);
            overflow: hidden; position: relative;
        }

        /* Side Panel */
        /* Side Panel */
        /* Side Panel */
        .side-panel {
            flex: 1.2;
            background-color: #1e293b; /* Dark fallback color */
            background-image: url('/assets/dagistore.png');
            
            /* ADJUST SIZE HERE: 
               'cover' makes it full. 
               'contain' makes it fit perfectly. 
               '80%' makes it smaller and repeatable.
            */
            background-size: cover; 
            background-position: center;
            background-repeat: no-repeat;
            
            position: relative;
            transition: 0.6s ease-in-out;
            display: flex;
            flex-direction: column;
            justify-content: flex-end;
            padding: 40px;
            color: #fff;
        }

        /* This creates a "Dimmer" effect so the image isn't too bright/bold */
        .side-panel::before {
            content: '';
            position: absolute;
            inset: 0;
            /* Increase the 0.6 to 0.8 if you want the image even darker */
            background: linear-gradient(to top, rgba(0,0,0,0.7) 0%, rgba(0,0,0,0.3) 100%);
            z-index: 1;
        }

        /* Ensure your text stays on top of the dark overlay */
        .side-content { 
            position: relative; 
            z-index: 2; 
        }

        .side-content { position: relative; z-index: 2; }
        .side-content h1 { font-size: 32px; font-weight: 700; margin-bottom: 10px; }
        .side-content p { font-size: 16px; opacity: 0.9; line-height: 1.5; }

        /* Form Side */
        .form-side {
            flex: 1; padding: 40px 60px; display: flex; flex-direction: column;
            justify-content: center; background: #fff; transition: 0.6s ease-in-out;
        }

        .form-header { margin-bottom: 30px; }
        .form-header h2 { font-size: 28px; color: var(--text-main); font-weight: 700; }
        .form-header p { color: var(--text-muted); margin-top: 8px; }

        .input-group { margin-bottom: 15px; position: relative; }
        .input-group label { 
            display: block; font-size: 12px; font-weight: 600; 
            color: var(--text-main); margin-bottom: 6px; text-transform: uppercase;
            letter-spacing: 0.5px;
        }

        input {
            width: 100%; padding: 12px 16px; border-radius: 12px;
            border: 1px solid #e2e8f0; background: #f8fafc;
            font-size: 14px; transition: all 0.3s ease;
        }

        input:focus {
            border-color: var(--primary); outline: none;
            background: #fff; box-shadow: 0 0 0 4px rgba(99, 102, 241, 0.1);
        }

        .btn-primary {
            width: 100%; padding: 14px; border: none; border-radius: 12px;
            background: var(--primary); color: #fff; font-size: 16px;
            font-weight: 600; cursor: pointer; transition: 0.3s;
            margin-top: 10px;
        }

        .btn-primary:hover { background: var(--primary-hover); transform: translateY(-1px); }

        .toggle-text {
            text-align: center; margin-top: 20px; font-size: 14px; color: var(--text-muted);
        }

        .toggle-link {
            color: var(--primary); font-weight: 600; cursor: pointer; text-decoration: none;
        }

        .pass-hint { font-size: 11px; color: var(--text-muted); margin-top: 5px; line-height: 1.3; }

        .hidden { display: none; }
        .message { margin-top: 15px; padding: 12px; border-radius: 8px; font-size: 13px; text-align: center; font-weight: 500;}
        .error { background: #fef2f2; color: #b91c1c; border: 1px solid #fee2e2; }
        .success { background: #f0fdf4; color: #15803d; border: 1px solid #dcfce7; }

        @media (max-width: 900px) {
            .side-panel { display: none; }
            .auth-card { width: 450px; height: auto; }
            .form-side { padding: 40px 30px; }
        }
    </style>
</head>
<body>

<div class="auth-card">
    <div class="side-panel">
        <div class="side-content">
            <h1 id="sideTitle">The Future of Shopping.</h1>
            <p id="sideDesc">Join thousands of users and get access to exclusive deals and personalized recommendations.</p>
        </div>
    </div>

    <div class="form-side" id="loginSection">
        <div class="form-header">
            <h2>Welcome Back</h2>
            <p>Please enter your details to sign in.</p>
        </div>
        <form id="loginForm" onsubmit="event.preventDefault(); submitLogin();">
            <div class="input-group">
                <label>Email Address</label>
                <input type="email" id="loginEmail" placeholder="name@company.com" required>
            </div>
            <div class="input-group">
                <label>Password</label>
                <input type="password" id="loginPassword" placeholder="••••••••" required>
            </div>
            <button type="submit" class="btn-primary">Sign In</button>
            <div id="loginMessage" class="message hidden"></div>
            <p class="toggle-text">
                New here? <span class="toggle-link" onclick="toggleView('register')">Create an account</span>
            </p>
        </form>
    </div>

    <div class="form-side hidden" id="registerSection">
        <div class="form-header">
            <h2>Create Account</h2>
            <p>Start your journey with us today.</p>
        </div>
        <form id="registerForm" onsubmit="event.preventDefault(); submitRegister();">
            <div class="input-group">
                <label>Username</label>
                <input type="text" id="registerUsername" placeholder="Alphanumeric only" required>
            </div>
            <div class="input-group">
                <label>Email Address</label>
                <input type="email" id="registerEmail" placeholder="name@company.com" required>
            </div>
            <div class="input-group">
                <label>Password</label>
                <input type="password" id="registerPassword" placeholder="••••••••" required>
                <p class="pass-hint">Min 8 chars, must include A-Z, a-z, 0-9, and special char (@$!%*?&).</p>
            </div>
            <button type="submit" class="btn-primary">Sign Up</button>
            <div id="registerMessage" class="message hidden"></div>
            <p class="toggle-text">
                Already have an account? <span class="toggle-link" onclick="toggleView('login')">Sign in</span>
            </p>
        </form>
    </div>
</div>

<script>
    function toggleView(mode) {
        const loginSec = document.getElementById('loginSection');
        const regSec = document.getElementById('registerSection');
        const sideTitle = document.getElementById('sideTitle');
        const sideDesc = document.getElementById('sideDesc');

        document.getElementById('loginMessage').classList.add('hidden');
        document.getElementById('registerMessage').classList.add('hidden');

        if (mode === 'register') {
            loginSec.classList.add('hidden');
            regSec.classList.remove('hidden');
            sideTitle.innerText = "Start Your Journey.";
            sideDesc.innerText = "Sign up today and experience the best e-commerce platform curated just for you.";
        } else {
            regSec.classList.add('hidden');
            loginSec.classList.remove('hidden');
            sideTitle.innerText = "The Future of Shopping.";
            sideDesc.innerText = "Join thousands of users and get access to exclusive deals and personalized recommendations.";
        }
    }

    function showMsg(id, text, type) {
        const el = document.getElementById(id);
        el.innerText = text;
        el.className = 'message ' + type;
        el.classList.remove('hidden');
    }

    async function submitLogin() {
        const email = document.getElementById('loginEmail').value;
        const password = document.getElementById('loginPassword').value;
        showMsg('loginMessage', 'Authenticating...', 'success');

        try {
            const res = await fetch('/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });
            
            const data = await res.json();
            
            if (!res.ok) {
                return showMsg('loginMessage', data.message || 'Invalid credentials', 'error');
            }
            
            showMsg('loginMessage', 'Login successful! Redirecting...', 'success');
            
            const token = data.object ? data.object.token : data.token;
            if (token) { localStorage.setItem('token', token); }

            setTimeout(() => { window.location.href = '/products'; }, 1000);

        } catch (err) {
            showMsg('loginMessage', 'Server connection failed', 'error');
        }
    }

    async function submitRegister() {
        const username = document.getElementById('registerUsername').value;
        const email = document.getElementById('registerEmail').value;
        const password = document.getElementById('registerPassword').value;
        showMsg('registerMessage', 'Validating and creating account...', 'success');

        try {
            const res = await fetch('/auth/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, email, password })
            });
            
            const data = await res.json();
            
            if (!res.ok) {
                return showMsg('registerMessage', data.message || 'Registration failed', 'error');
            }
            
            showMsg('registerMessage', 'Success! You can now log in.', 'success');
            
            setTimeout(() => { toggleView('login'); }, 2000);

        } catch (err) {
            showMsg('registerMessage', 'Server connection failed', 'error');
        }
    }
</script>

</body>
</html>
    `);
});

router.post('/register', authController.register);
router.post('/login', authController.login);

module.exports = router;