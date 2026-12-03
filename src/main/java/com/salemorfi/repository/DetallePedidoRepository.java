package com.salemorfi.repository;

import com.salemorfi.model.DetallePedido;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface DetallePedidoRepository extends JpaRepository<DetallePedido, Long> {

    // Obtiene los productos de un pedido
    List<DetallePedido> findByPedidoId(Long pedidoId);
}
