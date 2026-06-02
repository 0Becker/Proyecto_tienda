// ========================================
// SELECTORES DEL DOM
// ========================================
const productsContainer = document.getElementById("productsContainer");
const cartContainer = document.getElementById("cartContainer");
const cartTotal = document.getElementById("cartTotal");
const searchInput = document.getElementById("searchInput");
const categoryFilter = document.getElementById("categoryFilter");
const sortSelect = document.getElementById("sortSelect");
const loginModal = document.getElementById("loginModal");
const accountBtn = document.querySelector(".account-btn");
const closeLogin = document.getElementById("closeLogin");
const loginForm = document.getElementById("loginForm");

// ========================================
// VARIABLES GLOBALES
// ========================================
let products = [];          
let cart = [];              
let favorites = [];         
// ========================================
// FASE 1 - FETCH PRODUCTOS
// ========================================
function getProducts() {
  fetch("https://fakestoreapi.com/products")
    .then(res => res.json())
    .then(data => {
      products = data;
      // Una vez tenemos los productos, renderizamos las categorías y los productos
      renderCategories();
      displayProducts(products);
    })
    .catch(error => console.error("Error fetching products:", error));
}

// Función auxiliar para limpiar el contenedor y pintar la lista de productos
function displayProducts(productsArray) {
  if (!productsContainer) return;
  productsContainer.innerHTML = ""; // Limpiamos antes de pintar para no acumular
  productsArray.forEach(product => {
    renderProducts(product);
  });
}

// ========================================
// FASE 1 - RENDER PRODUCTOS MARCOS
// ========================================
function renderProducts(product) {
  // Crear los elementos
  const tarjeta = document.createElement("article");
  const contenedorImagen = document.createElement("div");
  const imageProduct = document.createElement("img");
  const info = document.createElement("div");
  const categoryProduct = document.createElement("p");
  const titleProduct = document.createElement("h3");
  const priceProduct = document.createElement("p");
  const buttons = document.createElement("div");
  const addBtn = document.createElement("button");
  const favBtn = document.createElement("button");

  tarjeta.classList.add("product-card");
  contenedorImagen.classList.add("product-image");
  imageProduct.setAttribute("src", product.image);
  imageProduct.setAttribute("alt", product.title);
  info.classList.add("product-info");
  categoryProduct.classList.add("product-category");
  titleProduct.classList.add("product-title");
  priceProduct.classList.add("product-price");
  buttons.classList.add("card-actions");
  addBtn.classList.add("add-btn");
  favBtn.classList.add("fav-btn");

  categoryProduct.textContent = product.category;
  titleProduct.textContent = product.title;
  priceProduct.textContent = `${product.price} €`;
  addBtn.textContent = "Añadir";

  const esFavorito = favorites.some(fav => fav.id === product.id);
  favBtn.textContent = esFavorito ? "❤️" : "🤍";

  favBtn.addEventListener('click', () => {
    toggleFavorite(product);
    const sigueSiendoFav = favorites.some(fav => fav.id === product.id);
    favBtn.textContent = sigueSiendoFav ? "❤️" : "🤍";
  });

  // --- EVENTO AÑADIR AL CARRITO ---
  addBtn.addEventListener('click', () => {
    addToCart(product.id);
  });

  contenedorImagen.append(imageProduct);
  buttons.append(addBtn, favBtn);
  info.append(categoryProduct, titleProduct, priceProduct, buttons);
  tarjeta.append(contenedorImagen, info);

  if (productsContainer) {
    productsContainer.appendChild(tarjeta);
  }
}

// ========================================
// FASE 2 - CATEGORÍAS BECKER
// ========================================
function renderCategories() {
  const categorias = [...new Set(products.map(producto => producto.category))];
  
  categoryFilter.innerHTML = '<option value="all">Todas las categorías</option>';

  categorias.forEach(categoria => {
    const opcion = document.createElement("option");
    opcion.value = categoria;
    opcion.textContent = categoria.charAt(0).toUpperCase() + categoria.slice(1);
    categoryFilter.appendChild(opcion);
  });
}

// ========================================
// FASE 2 - FILTROS 
// ========================================
function filterProducts() {
  let resultado = [...products];

  const busqueda = searchInput.value.toLowerCase().trim();
  if (busqueda) {
    resultado = resultado.filter(p => p.title.toLowerCase().includes(busqueda));
  }

  const categoriaSeleccionada = categoryFilter.value;
  if (categoriaSeleccionada !== "all") {
    resultado = resultado.filter(p => p.category === categoriaSeleccionada);
  }

  const orden = sortSelect.value;
  if (orden === "priceAsc") {
    resultado.sort((a, b) => a.price - b.price);
  } else if (orden === "priceDesc") {
    resultado.sort((a, b) => b.price - a.price);
  } else if (orden === "az") {
    resultado.sort((a, b) => a.title.localeCompare(b.title));
  } else if (orden === "za") {
    resultado.sort((a, b) => b.title.localeCompare(a.title));
  }

  displayProducts(resultado);
}

searchInput.addEventListener("input", filterProducts);
categoryFilter.addEventListener("change", filterProducts);
sortSelect.addEventListener("change", filterProducts);

// ========================================
// FASE 3 - CARRITO MGUTIERRES
// ========================================
function buscarProducto(id) {
  return products.find(product => product.id === id);
}

function addToCart(id) {
  const product = buscarProducto(id);
  if (product) {
    const cartItem = cart.find(item => item.id === id);
    if (cartItem) {
      cartItem.quantity++;
    } else {
      cart.push({ ...product, quantity: 1 });
    }
    saveCart();
    renderCart();
  }
}

function removeFromCart(id) {
  cart = cart.filter(item => item.id !== id);
  saveCart();
  renderCart();
}

function renderCart() {
  if (!cartContainer) return;
  cartContainer.innerHTML = "";
  let total = 0;

  cart.forEach(item => {
    total += item.price * item.quantity;
    cartContainer.innerHTML += `
      <div class="cart-item">
        <div class="cart-item-info">
          <p class="cart-item-title">${item.title}</p>
          <p class="cart-item-price">${item.quantity} x ${item.price}€</p>
        </div>
        <button class="remove-btn" onclick="removeFromCart(${item.id})">X</button>
      </div>
    `;
  });

  cartTotal.textContent = total.toFixed(2) + "€";
}

// ========================================
// FASE 4 Y 7 - PERSISTENCIA (LOCAL STORAGE)
// ========================================
function saveCart() {
  localStorage.setItem("cart", JSON.stringify(cart));
}

function loadCart() {
  let carritoGuardado = localStorage.getItem("cart");
  if (carritoGuardado) {
    cart = JSON.parse(carritoGuardado);
  }
  renderCart();
}

function toggleFavorite(product) {
  const index = favorites.findIndex(fav => fav.id === product.id);
  if (index === -1) {
    favorites.push(product);
    console.log('Agregado a favoritos:', product.title);
  } else {
    favorites.splice(index, 1);
    console.log('Eliminado de favoritos:', product.title);
  }
  localStorage.setItem('favorites', JSON.stringify(favorites));
}

function loadFavorites() {
  let favsGuardados = localStorage.getItem('favorites');
  if (favsGuardados) {
    favorites = JSON.parse(favsGuardados);
  }
}

// ========================================
// FASE 5, 6 Y MODAL - LOGIN & SESIÓN
// ========================================
function checkSession() {
  const token = sessionStorage.getItem("token");
  if (!token) {
    loginModal.classList.remove("hidden");
  } else {
    loginModal.classList.add("hidden");
  }
}

function logout() {
  sessionStorage.removeItem("token");
  checkSession();
}

loginForm.addEventListener("submit", (e) => {
  e.preventDefault();
  
  const usernameInput = document.getElementById("username")?.value || 'mor_2314';
  const passwordInput = document.getElementById("password")?.value || '83r5^_';

  const credentials = { username: usernameInput, password: passwordInput };

  fetch('https://fakestoreapi.com/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(credentials)
  })
  .then(response => {
    if (!response.ok) throw new Error("Credenciales incorrectas");
    return response.json();
  })
  .then(data => {
    console.log("Login exitoso. Token recibido:", data.token);
    sessionStorage.setItem('token', data.token);
    loginModal.classList.add("hidden");
    loginForm.reset();
  })
  .catch(error => alert("Error en el login: " + error.message));
});

// Controladores del Modal
accountBtn.addEventListener("click", () => {
  loginModal.classList.remove("hidden");
});

closeLogin.addEventListener("click", () => {
  loginModal.classList.add("hidden");
  loginForm.reset();
});

loginModal.addEventListener("click", (e) => {
  if (e.target === loginModal) {
    loginModal.classList.add("hidden");
  }
});

// ========================================
// INIT APP
// ========================================
function init() {
  loadFavorites(); 
  loadCart();
  getProducts();   
  checkSession();
}

init();