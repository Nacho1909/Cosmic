/**
 * COSMIC CORE PROTOCOL
 * Version: 2.0.0
 * Status: STABLE
 */

// CONFIGURATION
const WEBHOOK_URL = "https://discord.com/api/webhooks/1463630552232890521/O1x970tvDfYEbucAPlZG5UqS9yHitO7Yv4ZgZGptqgi4EkSjm6PJBTNCuqpJpBxVUvCj";
// WARNING: Webhook URL exposed in frontend. Ideally this should be server-side.

const VARIANTS = {
    "Robux": [
        "22.500 Robux → USD 92.99 | $96.000 ARS", "10.000 Robux → USD 47.99 | $52.000 ARS", 
        "4.500 Robux → USD 26.49 | $27.000 ARS", "1.700 Robux → USD 9.99 | $10.400 ARS", 
        "800 Robux → USD 6.95 | $7.600 ARS"
    ],
    "Pavos": [
        "13.500 Pavos → USD 26.99 | $43.000 ARS", "5.000 Pavos → USD 11.10 | $17.000 ARS", 
        "2.800 Pavos → USD 6.90 | $12.000 ARS", "1.000 Pavos → USD 2.70 | $5.000 ARS"
    ]
};

let selectedProduct = "";
let orderID = "";

// INITIALIZATION
document.addEventListener('DOMContentLoaded', () => {
    checkAuth();
    createToastContainer();
});

function checkAuth() {
    const isAuth = localStorage.getItem('cosmic_auth');
    if (isAuth === 'true') {
        // Skip auth wall and loader
        document.getElementById('auth-wall').style.display = 'none';
        document.getElementById('loader').style.display = 'none';
        document.getElementById('main-app').style.display = 'block';
        
        // Restore email if available
        const savedEmail = localStorage.getItem('cosmic_email');
        if (savedEmail) {
            const emailInput = document.getElementById('buy-email');
            if(emailInput) emailInput.value = savedEmail;
        }
    }
}

// UI HELPERS
function createToastContainer() {
    const container = document.createElement('div');
    container.id = 'toast-container';
    document.body.appendChild(container);
}

function showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    // Icon mapping
    let icon = ">";
    if (type === 'success') icon = "✓";
    if (type === 'error') icon = "!";
    
    toast.innerHTML = `<span><b>[${icon}]</b> ${message}</span>`;
    container.appendChild(toast);

    // Auto remove
    setTimeout(() => {
        toast.style.animation = 'toastFadeOut 0.3s forwards';
        setTimeout(() => toast.remove(), 300);
    }, 4000);
}

// CORE FUNCTIONS
function accessApp() {
    const email = document.getElementById('reg-email').value;
    if(!email) {
        showToast("Please enter a valid email.", "error");
        return;
    }

    // Save auth state
    localStorage.setItem('cosmic_auth', 'true');
    localStorage.setItem('cosmic_email', email);

    document.getElementById('auth-wall').style.display = 'none';
    document.getElementById('loader').style.display = 'flex';
    
    const logs = ["> INITIALIZING...", "> BYPASSING...", "> ACCESS GRANTED."];
    let i = 0;
    
    const interval = setInterval(() => {
        document.getElementById('console-output').innerHTML += logs[i] + "<br>";
        i++;
        if(i >= logs.length) {
            clearInterval(interval);
            setTimeout(() => {
                document.getElementById('loader').style.display = 'none';
                document.getElementById('main-app').style.display = 'block';
                document.getElementById('buy-email').value = email;
            }, 800);
        }
    }, 500);
}

function copyAlias() {
    navigator.clipboard.writeText("Cosmic1919");
    const btn = document.querySelector('.btn-copy-alias');
    const originalText = btn.innerText;
    
    btn.innerText = "COPIADO!";
    showToast("Alias copied to clipboard.", "success");
    
    setTimeout(() => btn.innerText = originalText, 2000);
}

function openCheckout(name, price) {
    selectedProduct = name;
    orderID = Math.floor(100000 + Math.random() * 900000);
    
    document.getElementById('m-product').innerText = name.toUpperCase();
    document.getElementById('m-order-num').innerText = `ORDEN: #CMS-${orderID}`;
    
    const sel = document.getElementById('variant-select');
    const selDiv = document.getElementById('pack-selector-div');
    
    if(VARIANTS[name]) {
        selDiv.style.display = 'block';
        sel.innerHTML = VARIANTS[name].map(v => `<option value="${v}">${v}</option>`).join('');
    } else { 
        selDiv.style.display = 'none'; 
    }
    
    document.getElementById('modal-overlay').style.display = 'flex';
}

function closeModal() { 
    document.getElementById('modal-overlay').style.display = 'none'; 
}

async function finishOrder() {
    const alias = document.getElementById('buy-alias').value;
    const email = document.getElementById('buy-email').value;
    const discord = document.getElementById('buy-discord').value;
    const btn = document.getElementById('btn-confirm');
    let pack = VARIANTS[selectedProduct] ? " | Pack: " + document.getElementById('variant-select').value : "";

    if(!alias || !discord || !email) {
        showToast("All fields are required.", "error");
        return;
    }

    btn.innerText = "PROCESANDO...";
    btn.disabled = true;

    const payload = {
        username: "COSMIC SALES SYSTEM",
        embeds: [{
            title: "🚀 NUEVA ORDEN DE VENTA",
            color: 39423,
            fields: [
                { name: "📦 Producto", value: `\`${selectedProduct}${pack}\``, inline: false },
                { name: "🆔 Orden", value: `\`#CMS-${orderID}\``, inline: true },
                { name: "👤 Cliente", value: `\`${alias}\``, inline: true },
                { name: "📧 Email", value: `\`${email}\``, inline: false },
                { name: "🎮 Discord", value: `\`${discord}\``, inline: true }
            ],
            footer: { text: "Cosmic Security Archive // Ignacio Rossi" },
            timestamp: new Date()
        }]
    };

    try {
        await fetch(WEBHOOK_URL, { 
            method: 'POST', 
            headers: {'Content-Type': 'application/json'}, 
            body: JSON.stringify(payload) 
        });
        
        showToast("Order sent successfully! Redirecting...", "success");
        setTimeout(() => {
            window.location.href = "https://discord.gg/X4EURSyxPp";
        }, 1500);
        
    } catch (e) {
        showToast("Error sending order. Try again.", "error");
        console.error(e);
        btn.innerText = "CONFIRMAR PAGO Y ABRIR TICKET";
        btn.disabled = false;
    }
}

