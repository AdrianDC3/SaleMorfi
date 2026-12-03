package com.salemorfi.repository;

import com.salemorfi.model.Pedido;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface PedidoRepository extends JpaRepository<Pedido, Long> {

    // Busca los pedidos realizados por un cliente
    List<Pedido> findByUsuarioId(Long usuarioId);
}

