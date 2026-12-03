package com.salemorfi.controller;

import com.salemorfi.model.Usuario;
import com.salemorfi.repository.UsuarioRepository;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpSession;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/usuarios")
public class UsuarioController {

    private final UsuarioRepository repository;
    private final BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();

    public UsuarioController(UsuarioRepository repository) {
        this.repository = repository;
    }

    // Registro de clientes
    @PostMapping("/registro")
    public ResponseEntity<String> registrar(@RequestBody Usuario usuario) {

        // Valida los datos ingresados por el cliente
        if (usuario.getNombre() == null || usuario.getNombre().isBlank())
            return ResponseEntity.badRequest().body("Nombre inválido");

        if (usuario.getEmail() == null ||
                !usuario.getEmail().matches("^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$"))
            return ResponseEntity.badRequest().body("Correo inválido");

        String password = usuario.getPassword();

        if (password == null ||
                !password.matches("^(?=.*[A-Z])(?=.*[0-9])(?=.*[^A-Za-z0-9\\s])\\S{8,}$"))
            return ResponseEntity.badRequest().body(
                    "La contraseña debe tener mínimo 8 caracteres, una mayúscula, un número y un carácter especial");

        String email = usuario.getEmail().trim().toLowerCase();

        if (repository.findByEmail(email).isPresent())
            return ResponseEntity.badRequest().body("El correo ya está registrado");

        // Cifra la contraseña antes de guardar el usuario en MySQL
        usuario.setId(null);
        usuario.setEmail(email);
        usuario.setPassword(encoder.encode(password));

        repository.save(usuario);

        return ResponseEntity.ok("Usuario registrado correctamente");
    }

    // Inicio de sesión
    @PostMapping("/login")
    public ResponseEntity<String> login(@RequestBody Usuario datos, HttpServletRequest request) {

        if (datos.getEmail() == null || datos.getPassword() == null)
            return ResponseEntity.status(401).body("Correo o contraseña incorrectos");

        // Comprueba que el usuario exista y que su contraseña coincida
        var usuario = repository.findByEmail(datos.getEmail().trim().toLowerCase());

        if (usuario.isEmpty() || !encoder.matches(datos.getPassword(), usuario.get().getPassword()))
            return ResponseEntity.status(401).body("Correo o contraseña incorrectos");

        // Invalida la sesión anterior y crea una nueva para el cliente
        HttpSession anterior = request.getSession(false);
        if (anterior != null) anterior.invalidate();

        request.getSession(true).setAttribute("usuarioId", usuario.get().getId());

        return ResponseEntity.ok("Sesión iniciada correctamente");
    }

    // Verifica si el cliente inició sesión
    @GetMapping("/sesion")
    public ResponseEntity<String> sesion(HttpServletRequest request) {

        HttpSession sesion = request.getSession(false);

        return sesion != null && sesion.getAttribute("usuarioId") != null
                ? ResponseEntity.ok("Sesión activa")
                : ResponseEntity.status(401).body("Debés iniciar sesión");
    }

    // Cierra la sesión del cliente
    @PostMapping("/logout")
    public ResponseEntity<String> logout(HttpServletRequest request) {

        HttpSession sesion = request.getSession(false);

        if (sesion != null) sesion.invalidate();

        return ResponseEntity.ok("Sesión cerrada");
    }
}
