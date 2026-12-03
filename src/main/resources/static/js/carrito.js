// Recupera los productos guardados en el navegador
let carrito = JSON.parse(localStorage.getItem("carrito")) || [];

// Agrega productos al carrito respetando el stock disponible
function agregarAlCarrito(producto) {
    const existente = carrito.find(p => p.id === producto.id);

    if (existente) {
        if (existente.cantidad >= producto.stock) return;
        existente.cantidad++;
    } else {
        if (producto.stock <= 0) return;
        carrito.push({ ...producto, cantidad: 1 });
    }

    actualizarCarrito();
}

// Elimina un producto del carrito
function eliminarDelCarrito(id) {
    carrito = carrito.filter(p => p.id !== id);
    actualizarCarrito();
}

// Guarda el carrito y actualiza su contenido en pantalla
function actualizarCarrito() {
    localStorage.setItem("carrito", JSON.stringify(carrito));

    // Calcula la cantidad de productos y el precio total
    const cantidad = carrito.reduce((total, p) => total + p.cantidad, 0);
    const total = carrito.reduce((suma, p) => suma + p.precio * p.cantidad, 0);

    document.getElementById("btnCarrito").textContent = `🛒 Carrito (${cantidad})`;

    document.getElementById("listaCarrito").innerHTML = carrito.length
        ? carrito.map(p => `
            <div class="d-flex justify-content-between align-items-center mb-3">
                <div>
                    <strong>${p.nombre}</strong>
                    <p class="mb-0">${p.cantidad} x $${p.precio}</p>
                </div>
                <button class="btn btn-sm btn-danger" onclick="eliminarDelCarrito(${p.id})">Eliminar</button>
            </div>
        `).join("")
        : "<p>Tu carrito está vacío.</p>";

    document.getElementById("totalCarrito").textContent = `$${total.toFixed(2)}`;
}

document.addEventListener("DOMContentLoaded", actualizarCarrito);