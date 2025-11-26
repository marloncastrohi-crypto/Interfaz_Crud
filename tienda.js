// Variables globales
let cart = [];
let products = [];
let categories = [];
let currentTab = 0;

// URL base de la API
const API_URL = 'http://localhost:8080';

// Cargar productos y categorías al iniciar
document.addEventListener('DOMContentLoaded', async () => {
  await loadCategories();
  await loadProducts();
  initializeCart();
  initializeMenu();
});

// Función para cargar categorías desde el API
async function loadCategories() {
  try {
    const response = await fetch(`${API_URL}/categorias`);
    if (!response.ok) {
      throw new Error('Error al cargar categorías');
    }
    categories = await response.json();
    renderCategoryTabs();
  } catch (error) {
    console.error('Error al cargar categorías:', error);
    showError('No se pudieron cargar las categorías. Por favor, intenta más tarde.');
    // Usar categorías por defecto si falla
    categories = [
      { id: 1, nombre: 'Lácteos' },
      { id: 2, nombre: 'Carnes Frías' },
      { id: 3, nombre: 'Congelados' },
      { id: 4, nombre: 'Salsas' }
    ];
    renderCategoryTabs();
  }
}

// Función para renderizar las pestañas de categorías
function renderCategoryTabs() {
  const tabsContainer = document.querySelector('.tabs');
  if (!tabsContainer) return;
  
  tabsContainer.innerHTML = '';
  
  categories.forEach((category, index) => {
    const tab = document.createElement('div');
    tab.className = `tab ${index === 0 ? 'active' : ''}`;
    tab.textContent = category.nombre;
    tab.onclick = () => showTab(index);
    tabsContainer.appendChild(tab);
  });
}

// Función para cargar productos desde el API
async function loadProducts() {
  try {
    const response = await fetch(`${API_URL}/productos`);
    if (!response.ok) {
      throw new Error('Error al cargar productos');
    }
    products = await response.json();
    renderProducts();
  } catch (error) {
    console.error('Error:', error);
    showError('No se pudieron cargar los productos. Por favor, intenta más tarde.');
  }
}

// Función para mostrar errores
function showError(message) {
  const errorDiv = document.createElement('div');
  errorDiv.className = 'error-message';
  errorDiv.textContent = message;
  errorDiv.style.cssText = 'position: fixed; top: 20px; right: 20px; background: #f44336; color: white; padding: 15px; border-radius: 5px; z-index: 1000;';
  document.body.appendChild(errorDiv);
  setTimeout(() => errorDiv.remove(), 5000);
}

// Función para renderizar productos por categoría
function renderProducts() {
  // Buscar o crear contenedores de productos
  let productsSection = document.querySelector('.products-section');
  
  if (!productsSection) {
    // Crear sección si no existe
    const tabsElement = document.querySelector('.tabs');
    productsSection = document.createElement('div');
    productsSection.className = 'products-section';
    tabsElement.parentNode.insertBefore(productsSection, tabsElement.nextSibling);
  }
  
  productsSection.innerHTML = '';
  
  // Crear un contenedor de productos por cada categoría
  categories.forEach((category, index) => {
    const container = document.createElement('div');
    container.className = `products ${index === 0 ? 'active' : ''}`;
    container.dataset.categoryId = category.id;
    
    // Filtrar productos por categoría
    const categoryProducts = products.filter(product => {
      // Verificar si el producto tiene esta categoría
      return product.categorias && product.categorias.some(cat => cat.id === category.id);
    });
    
    if (categoryProducts.length === 0) {
      container.innerHTML = '<p style="text-align: center; padding: 20px; color: #666;">No hay productos disponibles en esta categoría</p>';
    } else {
      categoryProducts.forEach(product => {
        const productCard = createProductCard(product);
        container.appendChild(productCard);
      });
    }
    
    productsSection.appendChild(container);
  });
}

// Función para crear una tarjeta de producto
function createProductCard(product) {
  const card = document.createElement('div');
  card.className = 'product-card';
  card.dataset.productId = product.id;
  
  // Construir URL de la imagen
  const imageUrl = product.imagen ? `${API_URL}${product.imagen}` : 'imagenes productos/default.png';
  
  card.innerHTML = `
    <div class="new-label"></div>
    <img src="${imageUrl}" alt="${product.nombre}" onerror="this.src='imagenes productos/default.png'" />
    <div class="product-name">${product.nombre}</div>
    <div class="product-desc">${product.descripcion || ''}</div>
    <div class="product-price">$${formatPrice(product.precio_compra)}</div>
    ${product.proveedor ? `<div class="product-supplier" style="font-size: 0.85em; color: #666; margin: 5px 0;">Proveedor: ${product.proveedor.nombre}</div>` : ''}
    <button onclick="addToCart(event, ${product.id})">Agregar al carrito</button>
  `;
  
  return card;
}

// Función para formatear precio
function formatPrice(price) {
  return new Intl.NumberFormat('es-CO', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2
  }).format(price || 0);
}

// Función para agregar al carrito
function addToCart(event, productId) {
  event.stopPropagation();
  
  const product = products.find(p => p.id === productId);
  if (!product) {
    showError('Producto no encontrado');
    return;
  }
  
  const existingItem = cart.find(item => item.id === productId);
  
  if (existingItem) {
    existingItem.quantity++;
  } else {
    cart.push({
      id: product.id,
      nombre: product.nombre,
      precio: product.precio_compra,
      quantity: 1
    });
  }
  
  updateCart();
  saveCart();
  
  // Animación visual
  const button = event.target;
  const originalText = button.textContent;
  button.textContent = '¡Agregado!';
  button.style.background = '#4CAF50';
  setTimeout(() => {
    button.textContent = originalText;
    button.style.background = '';
  }, 1000);
}

// Función para actualizar el carrito
function updateCart() {
  const cartCount = document.getElementById('cart-count');
  const cartItems = document.getElementById('cart-items');
  const cartTotal = document.getElementById('cart-total');
  
  if (!cartCount || !cartItems || !cartTotal) return;
  
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = cart.reduce((sum, item) => sum + (item.precio * item.quantity), 0);
  
  cartCount.textContent = totalItems;
  
  cartItems.innerHTML = '';
  cart.forEach(item => {
    const li = document.createElement('li');
    li.innerHTML = `
      ${item.nombre} - $${formatPrice(item.precio)} x ${item.quantity}
      <button onclick="removeFromCart(${item.id})" style="margin-left: 10px; background: #f44336; color: white; border: none; padding: 2px 8px; border-radius: 3px; cursor: pointer;">X</button>
    `;
    cartItems.appendChild(li);
  });
  
  cartTotal.textContent = formatPrice(totalPrice);
}

// Función para eliminar del carrito
function removeFromCart(productId) {
  const index = cart.findIndex(item => item.id === productId);
  if (index !== -1) {
    if (cart[index].quantity > 1) {
      cart[index].quantity--;
    } else {
      cart.splice(index, 1);
    }
    updateCart();
    saveCart();
  }
}

// Guardar carrito en localStorage
function saveCart() {
  localStorage.setItem('cart', JSON.stringify(cart));
}

// Inicializar carrito desde localStorage
function initializeCart() {
  const savedCart = localStorage.getItem('cart');
  if (savedCart) {
    try {
      cart = JSON.parse(savedCart);
      updateCart();
    } catch (error) {
      console.error('Error al cargar carrito guardado:', error);
      cart = [];
    }
  }
}

// Mostrar/ocultar carrito
document.querySelector('.cart')?.addEventListener('click', () => {
  const popup = document.getElementById('cart-popup');
  if (popup) {
    popup.style.display = 'flex';
  }
});

function closeCart() {
  const popup = document.getElementById('cart-popup');
  if (popup) {
    popup.style.display = 'none';
  }
}

// Función para cambiar de tab
function showTab(index) {
  currentTab = index;
  const tabs = document.querySelectorAll('.tab');
  const productContainers = document.querySelectorAll('.products');
  
  tabs.forEach((tab, i) => {
    if (i === index) {
      tab.classList.add('active');
    } else {
      tab.classList.remove('active');
    }
  });
  
  productContainers.forEach((container, i) => {
    if (i === index) {
      container.classList.add('active');
    } else {
      container.classList.remove('active');
    }
  });
}

// Menú hamburguesa
function initializeMenu() {
  const hamburguer = document.getElementById('hamburguer');
  const navLinks = document.getElementById('nav-links');
  
  hamburguer?.addEventListener('click', () => {
    navLinks.classList.toggle('active');
    hamburguer.classList.toggle('active');
  });
}