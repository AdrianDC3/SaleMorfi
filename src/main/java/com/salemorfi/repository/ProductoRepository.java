package com.salemorfi.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.salemorfi.model.Producto;

// Repositorio para consultar los productos almacenados en MySQL.

public interface ProductoRepository extends JpaRepository<Producto, Long> {

}