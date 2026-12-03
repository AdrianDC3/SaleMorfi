document.addEventListener("DOMContentLoaded", () => {

    // Crea la ventana modal para iniciar sesión o registrarse
    document.body.insertAdjacentHTML("beforeend", `
        <div class="modal fade" id="modalAcceso" tabindex="-1">
            <div class="modal-dialog modal-dialog-centered">
                <div class="modal-content bg-dark text-light p-4">
                    <h4>🍔 SaleMorfi</h4>
                    <form id="formAcceso">
                        <input id="nombreAcceso" class="form-control my-2 d-none" placeholder="Nombre">
                        <input id="emailAcceso" type="email" class="form-control my-2" placeholder="Correo" required>
                        <input id="passwordAcceso" type="password" minlength="8" class="form-control my-2" placeholder="Contraseña" required>
                        <small id="requisitosPassword" class="text-secondary d-none">
                            Mínimo 8 caracteres, una mayúscula, un número y un símbolo.
                        </small>
                        <p id="mensajeAcceso" class="text-warning"></p>
                        <button id="btnAcceso" class="btn btn-warning w-100">Ingresar</button>
                    </form>
                    <a href="#" id="cambiarAcceso" class="text-warning mt-3">Crear cuenta</a>
                    <button class="btn btn-outline-light mt-2" data-bs-dismiss="modal">Cerrar</button>
                </div>
            </div>
        </div>`);

    const $ = id => document.getElementById(id);
    const modal = new bootstrap.Modal($("modalAcceso"));
    let registro = false;

    // Alterna entre el formulario de login y el de registro
    function cambiarModo() {
        registro = !registro;
        $("nombreAcceso").classList.toggle("d-none", !registro);
        $("nombreAcceso").required = registro;
        $("requisitosPassword").classList.toggle("d-none", !registro);
        $("btnAcceso").textContent = registro ? "Registrarme" : "Ingresar";
        $("cambiarAcceso").textContent = registro ? "Ya tengo cuenta" : "Crear cuenta";
        $("mensajeAcceso").textContent = "";
    }

    // Abre el login sin abandonar la página actual
    window.abrirLogin = () => {
        if (registro) cambiarModo();
        modal.show();
    };

    $("cambiarAcceso").onclick = e => {
        e.preventDefault();
        cambiarModo();
    };

    document.querySelectorAll(".abrirLogin").forEach(a => {
        a.onclick = e => { e.preventDefault(); abrirLogin(); };
    });

    // Muestra "Mi cuenta" si el cliente inició sesión
    fetch("/api/usuarios/sesion").then(respuesta => {
        if (!respuesta.ok) return;

        document.querySelectorAll(".abrirLogin").forEach(a => {
            a.outerHTML = `
                <div class="dropdown">
                    <button class="btn btn-outline-warning dropdown-toggle"
                            data-bs-toggle="dropdown">Mi cuenta</button>
                    <ul class="dropdown-menu dropdown-menu-dark">
                        <li><button class="dropdown-item misPedidos">Mis pedidos</button></li>
                        <li><button class="dropdown-item cerrarSesion">Cerrar sesión</button></li>
                    </ul>
                </div>`;
        });

        // Cierra la sesión del cliente desde el menú
        document.querySelectorAll(".cerrarSesion").forEach(boton => {
            boton.onclick = async () => {
                const respuesta = await fetch("/api/usuarios/logout", { method: "POST" });
                if (respuesta.ok) location.reload();
            };
        });
    }).catch(() => {});

    // Envía los datos de registro o inicio de sesión al backend
    $("formAcceso").onsubmit = async e => {
        e.preventDefault();
        const datos = {
            nombre: $("nombreAcceso").value,
            email: $("emailAcceso").value,
            password: $("passwordAcceso").value
        };

        // Valida la contraseña solamente durante el registro
        if (registro && !/^(?=.*[A-Z])(?=.*[0-9])(?=.*[^A-Za-z0-9\s])\S{8,}$/.test(datos.password)) {
            $("mensajeAcceso").textContent =
                "La contraseña debe tener 8 caracteres, una mayúscula, un número y un símbolo.";
            return;
        }

        try {
            const respuesta = await fetch(registro ? "/api/usuarios/registro" : "/api/usuarios/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(datos)
            });
            $("mensajeAcceso").textContent = await respuesta.text();

            if (respuesta.ok) {
                if (registro) {
                    $("formAcceso").reset();
                    cambiarModo();
                    $("mensajeAcceso").textContent = "Cuenta creada. Ahora iniciá sesión.";
                } else location.reload();
            }
        } catch {
            $("mensajeAcceso").textContent = "Error de conexión.";
        }
    };

    // Exige iniciar sesión antes de confirmar un pedido
    $("confirmarPedido")?.addEventListener("click", async () => {
        if (carrito.length === 0) return alert("El carrito está vacío");

        // Envía solamente el ID y la cantidad de cada producto
        const items = carrito.map(p => ({ id: p.id, cantidad: p.cantidad }));

        try {
            const respuesta = await fetch("/api/pedidos", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(items)
            });

            if (respuesta.status === 401) return abrirLogin();

            const mensaje = await respuesta.text();
            alert(mensaje);

            // Vacía el carrito si la compra fue confirmada
            if (respuesta.ok) {
                carrito = [];
                actualizarCarrito();
                location.reload();
            }
        } catch {
            alert("Error al confirmar el pedido");
        }
    });
});