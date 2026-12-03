package com.salemorfi.model;

import jakarta.persistence.*;
import java.math.BigDecimal;

// Representa cada producto incluido en una compra

@Entity
public class DetallePedido {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Varios detalles pueden pertenecer al mismo pedido

    @ManyToOne
    private Pedido pedido;

    // Un producto puede aparecer en distintos pedidos

    @ManyToOne
    private Producto producto;

    private Integer cantidad;
    private BigDecimal precioUnitario;

    public DetallePedido() {}

    public Pedido getPedido() {
        return pedido;
    }

    public void setPedido(Pedido pedido) {
        this.pedido = pedido;
    }

    public Producto getProducto() {
        return producto;
    }

    public void setProducto(Producto producto) {
        this.producto = producto;
    }

    public Integer getCantidad() {
        return cantidad;
    }

    public void setCantidad(Integer cantidad) {
        this.cantidad = cantidad;
    }

    public BigDecimal getPrecioUnitario() {
        return precioUnitario;
    }

    public void setPrecioUnitario(BigDecimal precioUnitario) {
        this.precioUnitario = precioUnitario;
    }
}
