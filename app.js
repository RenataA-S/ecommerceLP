// IMPORTAÇÕES DO FIREBASE (v9+ ESM)
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { getFirestore, collection, addDoc } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

// CONFIGURAÇÃO DO FIREBASE COM A SUA CHAVE
const firebaseConfig = {
    apiKey: "AIzaSyBe0QGo3DvnxIRNbb9aJpC3cVlS9TkxDuI",
    authDomain: "projetoecommercelp.firebaseapp.com",
    projectId: "projetoecommercelp",
    storageBucket: "projetoecommercelp.firebasestorage.app",
    messagingSenderId: "472321943478",
    appId: "1:472321943478:web:755fed19994bf4e7678317"
};

// INICIALIZAÇÃO DO FIREBASE
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// BANCO DE DADOS DE PRODUTOS
const products = [
    { id: 1, name: "Camiseta Oversized Minimal Black", category: "camisetas", price: 119.90, img: "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=600" },
    { id: 2, name: "Tênis Streetwear Low Silver/White", category: "tenis", price: 349.90, img: "https://images.unsplash.com/photo-1552346154-21d32810aba3?w=600" },
    { id: 3, name: "Boné Aba Reta LS Monogram Minimal", category: "bones", price: 89.90, img: "https://images.unsplash.com/photo-1588850561407-ed78c282e89b?w=600" },
    { id: 4, name: "Jaqueta Puffer Black Matte", category: "jaquetas", price: 299.90, img: "https://images.unsplash.com/photo-1548883354-7622d03aca27?w=600" },
    { id: 5, name: "Calça Jogger Street Tactical", category: "calcas", price: 159.90, img: "https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?w=600" },
    { id: 6, name: "Camiseta Essential Off-White (Promo)", category: "outlet", price: 49.90, img: "https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?w=600" }
];

let cart = [];

// CRIA O CARD HTML
function createCard(product) {
    return `
        <div class="product-card">
            <div class="product-image-container">
                <img src="${product.img}" alt="${product.name}" class="product-image">
            </div>
            <div class="product-info">
                <h4 class="product-title">${product.name}</h4>
                <div class="product-price">R$ ${product.price.toFixed(2)}</div>
                <button class="btn-buy" data-id="${product.id}">
                    <i class="fas fa-shopping-cart"></i> Comprar
                </button>
            </div>
        </div>
    `;
}

// RENDERIZA OS PRODUTOS
function renderStore() {
    const featuredGrid = document.getElementById("featured-grid");
    if (featuredGrid) {
        featuredGrid.innerHTML = products.map(p => createCard(p)).join('');
    }

    const categories = ["camisetas", "tenis", "bones", "jaquetas", "calcas", "outlet"];
    categories.forEach(cat => {
        const grid = document.getElementById(`grid-${cat}`);
        if (grid) {
            const filtered = products.filter(p => p.category === cat);
            grid.innerHTML = filtered.map(p => createCard(p)).join('');
        }
    });

    // Event listener dinâmico para os botões de compra
    document.querySelectorAll('.btn-buy').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const id = parseInt(e.currentTarget.getAttribute('data-id'));
            addToCart(id);
        });
    });
}

// NAVEGAÇÃO ENTRE AS PÁGINAS
window.showPage = function(pageId) {
    const pages = document.querySelectorAll('.page-view');
    pages.forEach(p => p.classList.remove('active-page'));

    const navLinks = document.querySelectorAll('.nav-links a');
    navLinks.forEach(link => link.classList.remove('active'));

    const selectedPage = document.getElementById(`page-${pageId}`);
    if (selectedPage) {
        selectedPage.classList.add('active-page');
    }

    const activeNav = document.getElementById(`nav-${pageId}`);
    if (activeNav) {
        activeNav.classList.add('active');
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
};

// ADICIONAR AO CARRINHO
function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    if (product) {
        cart.push(product);
        updateCart();
    }
}

// ATUALIZAR INTERFACE DO CARRINHO
function updateCart() {
    const cartCount = document.getElementById("cart-count");
    const cartList = document.getElementById("cart-items-list");
    const cartTotal = document.getElementById("cart-total");

    if (cartCount) cartCount.innerText = cart.length;

    if (cartList) {
        if (cart.length === 0) {
            cartList.innerHTML = '<p style="color:var(--text-secondary);">Seu carrinho está vazio.</p>';
        } else {
            cartList.innerHTML = cart.map(item => `
                <div style="display:flex; justify-content:space-between; padding:10px 0; border-bottom:1px solid var(--border-color);">
                    <span>${item.name}</span>
                    <strong>R$ ${item.price.toFixed(2)}</strong>
                </div>
            `).join('');
        }
    }

    if (cartTotal) {
        const total = cart.reduce((sum, item) => sum + item.price, 0);
        cartTotal.innerText = total.toFixed(2);
    }
}

// ENVIAR PEDIDO AO FIREBASE FIRESTORE
async function processCheckout(event) {
    event.preventDefault();

    if (cart.length === 0) {
        alert("Seu carrinho está vazio!");
        return;
    }

    const name = document.getElementById("customer-name").value;
    const address = document.getElementById("customer-address").value;
    const total = cart.reduce((sum, item) => sum + item.price, 0);

    const orderData = {
        customerName: name,
        address: address,
        items: cart,
        totalAmount: total,
        createdAt: new Date().toISOString()
    };

    try {
        const docRef = await addDoc(collection(db, "orders"), orderData);
        alert(`Pedido realizado com sucesso! ID do Pedido: ${docRef.id}`);
        
        // Limpa o carrinho e reseta a tela
        cart = [];
        updateCart();
        document.getElementById("checkout-form").reset();
        window.showPage('home');
    } catch (error) {
        console.error("Erro ao registrar pedido no Firebase: ", error);
        alert("Ocorreu um erro ao processar seu pedido. Tente novamente.");
    }
}

// INICIALIZAÇÃO DA APLICAÇÃO
document.addEventListener("DOMContentLoaded", () => {
    renderStore();
    
    const checkoutForm = document.getElementById("checkout-form");
    if (checkoutForm) {
        checkoutForm.addEventListener("submit", processCheckout);
    }
});