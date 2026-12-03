// Registro de nuevos clientes
document.getElementById("formRegistro").addEventListener("submit", async function(event) {
    event.preventDefault();

    const usuario = {
        nombre: document.getElementById("nombre").value,
        email: document.getElementById("email").value,
        password: document.getElementById("password").value
    };

    try {
        const respuesta = await fetch("/api/usuarios/registro", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(usuario)
        });

        const mensaje = await respuesta.text();
        alert(mensaje);

        if (respuesta.ok) {
            window.location.href = "login.html";
        }
    } catch (error) {
        alert("No se pudo conectar con el servidor.");
    }
});