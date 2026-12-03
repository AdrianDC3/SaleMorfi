document.addEventListener("DOMContentLoaded", () => {

    // Ventana del historial
    document.body.insertAdjacentHTML("beforeend", `
        <div class="modal fade" id="modalPedidos" tabindex="-1">
            <div class="modal-dialog modal-dialog-centered">
                <div class="modal-content bg-dark text-light p-3">
                    <h4>🍔 Mis pedidos</h4>
                    <p class="text-secondary small">Tu historial de compras</p>
                    <div id="historialPedidos"></div>

                    <div class="d-flex justify-content-between align-items-center my-3">
                        <button id="anterior" class="btn btn-outline-light btn-sm">
                            ‹ Anterior
                        </button>
                        <span id="paginaPedidos" class="small"></span>
                        <button id="siguiente" class="btn btn-outline-light btn-sm">
                            Siguiente ›
                        </button>
                    </div>

                    <button class="btn btn-warning" data-bs-dismiss="modal">
                        Cerrar
                    </button>
                </div>
            </div>
        </div>
    `);

    const $ = id => document.getElementById(id);
    let pedidos = [];
    let pagina = 0;
    const porPagina = 5;

    // Muestra cinco pedidos por página
    function mostrarPedidos() {
        const historial = $("historialPedidos");
        historial.replaceChildren();

        // Selecciona los pedidos correspondientes a la página actual
        const inicio = pagina * porPagina;
        const actuales = pedidos.slice(inicio, inicio + porPagina);

        actuales.forEach(p => {
            const bloque = document.createElement("div");
            bloque.className = "border rounded p-2 mb-2";

            const detalles = p.productos.map(item =>
                `${item.producto} x${item.cantidad} - $${item.precio}`
            ).join("\n");

            // Crea cada pedido con sus productos desplegables
            bloque.innerHTML = `
                <button class="btn text-light w-100 text-start"
                        data-bs-toggle="collapse"
                        data-bs-target="#pedido${p.id}">
                    <strong>Pedido #${p.id}</strong>
                    <span class="float-end text-warning">$${p.total} ⌄</span>
                    <div class="small text-secondary">
                        ${new Date(p.fecha).toLocaleDateString("es-AR")}
                    </div>
                </button>
                <div class="collapse p-2 border-top" id="pedido${p.id}">
                    <div style="white-space: pre-line"></div>
                </div>
            `;

            bloque.querySelector(".collapse div").textContent = detalles;
            historial.appendChild(bloque);
        });

        const totalPaginas = Math.ceil(pedidos.length / porPagina);
        $("paginaPedidos").textContent = `Página ${pagina + 1} de ${totalPaginas}`;
        $("anterior").disabled = pagina === 0;
        $("siguiente").disabled = pagina >= totalPaginas - 1;
    }

    // Navegación entre páginas
    $("anterior").onclick = () => {
        pagina--;
        mostrarPedidos();
    };

    $("siguiente").onclick = () => {
        pagina++;
        mostrarPedidos();
    };

    // Consulta las compras del cliente
    document.addEventListener("click", async e => {
        if (!e.target.closest(".misPedidos")) return;

        $("historialPedidos").textContent = "Cargando pedidos...";
        bootstrap.Modal.getOrCreateInstance($("modalPedidos")).show();

        try {
            const respuesta = await fetch("/api/pedidos");
            if (!respuesta.ok) throw new Error();

            pedidos = await respuesta.json();

            // Ordena los pedidos del más reciente al más antiguo
            pedidos.sort((a, b) => b.id - a.id);
            pagina = 0;

            if (pedidos.length === 0) {
                $("historialPedidos").textContent = "Todavía no realizaste pedidos.";
                $("paginaPedidos").textContent = "";
                $("anterior").disabled = true;
                $("siguiente").disabled = true;
                return;
            }

            mostrarPedidos();
        } catch {
            $("historialPedidos").textContent = "No se pudieron cargar los pedidos.";
        }
    });
});