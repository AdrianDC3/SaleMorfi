// Productos del catálogo
const lista = document.getElementById("listaProductos");
const categoria = document.getElementById("categoria");

let productos = [];

// Imágenes de cada producto
const imagenes = {
    "Hamburguesa clasica": "hamburguesa-clasica.png",
    "Hamburguesa doble": "hamburguesa-doble.png",
    "Papas clasicas": "papas-clasicas.png",
    "Papas con cheddar": "papas-cheddar.png",
    "Coca-Cola 500 ml": "coca-cola.png",
    "Sprite 500 ml": "sprite.png",
    "Pizza muzzarella": "pizza-muzzarella.png",
    "Pizza napolitana": "pizza-napolitana.png",
    "Pizza especial": "pizza-especial.png",
    "Empanada de carne": "empanada-carne.png",
    "Empanada de pollo": "empanada-pollo.png",
    "Empanada de jamon y queso": "empanada-jamon-queso.png"
};

// Consultar productos al backend
async function cargarProductos() {
    try {
        const respuesta = await fetch("/api/productos");
        if (!respuesta.ok) throw new Error("Error al consultar productos");
        productos = await respuesta.json();
        mostrarProductos();
    } catch (error) {
        lista.textContent = "No se pudieron cargar los productos.";
    }
}

// Mostrar y filtrar productos
function mostrarProductos() {
    const filtro = categoria.value;
    const filtrados = productos.filter(p =>
        filtro === "Todas" || p.categoria === filtro
    );

    lista.innerHTML = filtrados.map(p => `
        <div class="col-md-4">
            <div class="producto">
                <h3>${p.nombre}</h3>
                <p>${p.descripcion}</p>
                <p class="precio">$${p.precio}</p>
                <p class="stock">Stock: ${p.stock}</p>
                <button class="btn btn-warning"
                    onclick="agregarProducto(${p.id})">
                    Agregar al carrito
                </button>
                <img src="img/${imagenes[p.nombre]}"
                     class="imagen-producto"
                     alt="${p.nombre}">
            </div>
        </div>
    `).join("");
}

if (lista && categoria) {
    categoria.addEventListener("change", mostrarProductos);
    cargarProductos();
}

// Busca el producto seleccionado y lo agrega al carrito

function agregarProducto(id) {
    const producto = productos.find(p => p.id === id);
    agregarAlCarrito(producto);
}