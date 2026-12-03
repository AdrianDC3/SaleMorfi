
# 🍔 SaleMorfi

SaleMorfi es una aplicación web de pedidos de comida desarrollada como proyecto universitario.

Permite consultar un catálogo de productos, registrarse, iniciar sesión, agregar productos al carrito y realizar compras.

Los pedidos se almacenan en una base de datos MySQL.

## Tecnologías utilizadas

- Java 25
- Spring Boot
- Spring Data JPA
- Maven
- MySQL 8.4
- Docker Compose
- HTML, CSS y JavaScript
- Bootstrap 5

## Funcionalidades

- Registro de clientes.
- Inicio y cierre de sesión.
- Contraseñas protegidas con BCrypt.
- Catálogo de 12 productos.
- Filtros por categoría.
- Carrito de compras.
- Confirmación de pedidos.
- Control y actualización de stock.
- Historial de compras por cliente.
- Paginación del historial de pedidos.

## Requisitos

Para ejecutar el proyecto se necesita:

- Java 25.
- Docker Desktop.
- Un IDE compatible con Java, como IntelliJ IDEA.

## Instalación y ejecución

### 1. Descargar el proyecto

Clonar el repositorio:

```bash
git clone https://github.com/AdrianDC3/SaleMorfi.git
```

Abrir la carpeta SaleMorfi en IntelliJ IDEA.

### 2. Configurar las contraseñas de MySQL

Crear un archivo `.env` en la raíz del proyecto, junto a `compose.yaml`.

Agregar las siguientes variables con las contraseñas elegidas:

```env
MYSQL_ROOT_PASSWORD=TU_PASSWORD_ROOT
DB_PASSWORD=TU_PASSWORD_MYSQL
```

Estas variables son utilizadas por Docker Compose al crear la base de datos.

### 3. Iniciar MySQL con Docker

Abrir Docker Desktop y ejecutar desde la terminal del proyecto:

```bash
docker compose up -d
```

Esto inicia un contenedor con MySQL y crea la base de datos `salemorfi`.

### 4. Configurar Spring Boot

En IntelliJ IDEA, abrir:

Run → Edit Configurations → SalemorfiApplication

En Environment variables, agregar:

```text
DB_PASSWORD=TU_PASSWORD_MYSQL
```

La contraseña debe coincidir con la configurada en el archivo `.env`.

### 5. Ejecutar la aplicación

Ejecutar la clase:

`SalemorfiApplication.java`

Spring Boot se inicia en el puerto 8080 y Hibernate crea las tablas necesarias en MySQL.

### 6. Cargar los productos iniciales

El proyecto incluye el archivo `productos.sql` con los 12 productos del catálogo.

Después de iniciar Spring Boot por primera vez, copiar el archivo al contenedor:

```bash
docker cp productos.sql salemorfi-mysql:/tmp/productos.sql
```

Ingresar al cliente MySQL:

```bash
docker exec -it salemorfi-mysql mysql -u salemorfi -p salemorfi
```

Ingresar la contraseña configurada en `.env` y ejecutar:

```sql
SOURCE /tmp/productos.sql;
```

Este paso debe realizarse solamente una vez sobre una base de datos nueva para evitar duplicar productos.

### 7. Abrir SaleMorfi

Página principal:

http://localhost:8080/

Catálogo de productos:

http://localhost:8080/productos.html

## Organización del proyecto

- `model`: entidades que representan los datos.
- `repository`: acceso a la base de datos mediante JPA.
- `controller`: endpoints REST y lógica de la aplicación.
- `static`: páginas HTML, estilos CSS, JavaScript e imágenes.
- `compose.yaml`: configuración del contenedor MySQL.
- `productos.sql`: productos iniciales del catálogo.

## Base de datos

La aplicación utiliza MySQL para almacenar clientes, productos, pedidos y detalles de cada compra.

Los datos se conservan mediante un volumen persistente de Docker.

## Autor

Adrian Diaz Casas

Proyecto universitario desarrollado con Java y Spring Boot.
