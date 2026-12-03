package com.salemorfi.controller;

import com.salemorfi.model.*;
import com.salemorfi.repository.*;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpSession;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import java.math.BigDecimal;
import java.util.*;

@RestController
@RequestMapping("/api/pedidos")
public class PedidoController {

    private final PedidoRepository pedidos;
    private final DetallePedidoRepository detalles;
    private final ProductoRepository productos;

    public PedidoController(PedidoRepository pedidos,
                            DetallePedidoRepository detalles,
                            ProductoRepository productos) {
        this.pedidos = pedidos;
        this.detalles = detalles;
        this.productos = productos;
    }

    // Recibe solamente el ID y la cantidad de cada producto
    public record Item(Long id, Integer cantidad) {}

    // Confirma una compra y actualiza el stock
    @PostMapping
    @Transactional
    public ResponseEntity<String> confirmar(@RequestBody List<Item> carrito,
                                            HttpServletRequest request) {

        // Verifica que el cliente haya iniciado sesión
        HttpSession sesion = request.getSession(false);
        if (sesion == null || sesion.getAttribute("usuarioId") == null)
            return ResponseEntity.status(401).body("Debés iniciar sesión");

        if (carrito == null || carrito.isEmpty())
            return ResponseEntity.badRequest().body("El carrito está vacío");

        Map<Producto, Integer> compra = new LinkedHashMap<>();
        BigDecimal total = BigDecimal.ZERO;

        // Verifica productos y cantidades antes de guardar
        for (Item item : carrito) {
            if (item == null || item.id() == null || item.cantidad() == null ||
                    item.cantidad() <= 0)
                return ResponseEntity.badRequest().body("Cantidad inválida");

            Producto producto = productos.findById(item.id()).orElse(null);

            if (producto == null || producto.getStock() < item.cantidad() ||
                    compra.containsKey(producto))
                return ResponseEntity.badRequest().body("Producto sin stock o inválido");

            // Calcula el total utilizando los precios de MySQL
            compra.put(producto, item.cantidad());
            total = total.add(producto.getPrecio().multiply(
                    BigDecimal.valueOf(item.cantidad())));
        }

        // Crea y guarda el pedido general
        Pedido pedido = new Pedido();
        pedido.setUsuarioId((Long) sesion.getAttribute("usuarioId"));
        pedido.setTotal(total);
        pedidos.save(pedido);

        // Guarda el detalle y descuenta las unidades compradas
        for (var entrada : compra.entrySet()) {
            Producto producto = entrada.getKey();
            int cantidad = entrada.getValue();

            DetallePedido detalle = new DetallePedido();
            detalle.setPedido(pedido);
            detalle.setProducto(producto);
            detalle.setCantidad(cantidad);
            detalle.setPrecioUnitario(producto.getPrecio());
            detalles.save(detalle);

            producto.setStock(producto.getStock() - cantidad);
            productos.save(producto);
        }

        return ResponseEntity.ok("Pedido #" + pedido.getId() + " confirmado");
    }

    // Devuelve los pedidos del cliente que inició sesión
    @GetMapping
    public ResponseEntity<?> misPedidos(HttpServletRequest request) {
        HttpSession sesion = request.getSession(false);

        if (sesion == null || sesion.getAttribute("usuarioId") == null)
            return ResponseEntity.status(401).body("Debés iniciar sesión");

        Long usuarioId = (Long) sesion.getAttribute("usuarioId");

        // Obtiene los pedidos y sus productos para mostrar el historial
        var historial = pedidos.findByUsuarioId(usuarioId).stream().map(pedido -> {
            var productosComprados = detalles.findByPedidoId(pedido.getId()).stream()
                    .map(d -> Map.of(
                            "producto", d.getProducto().getNombre(),
                            "cantidad", d.getCantidad(),
                            "precio", d.getPrecioUnitario()
                    )).toList();

            return Map.of(
                    "id", pedido.getId(),
                    "fecha", pedido.getFecha().toString(),
                    "total", pedido.getTotal(),
                    "productos", productosComprados
            );
        }).toList();

        return ResponseEntity.ok(historial);
    }
}