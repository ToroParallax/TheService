# Sistema de Pedidos para Restaurante (MVP)

Sistema web funcional para toma de pedidos (Menú Digital) y gestión en cocina (Display en Tiempo Real).

## Características
- **Cliente:** Menú digital, carrito, notas personalizadas, envío de pedido.
- **Cocina:** Tablero Kanban en tiempo real, gestión de estados (Pendiente -> Preparación -> Listo).
- **Tech:** React + Vite + Tailwind CSS + Firebase.

## Instalación y Ejecución

1.  **Instalar dependencias:**
    ```bash
    npm install
    ```

2.  **Configurar Firebase (Opcional pero recomendado):**
    - Crea un proyecto en [Firebase Console](https://console.firebase.google.com/).
    - Crea una base de datos **Firestore**.
    - Copia tu configuración web (apiKey, projectId, etc.).
    - Abre `src/lib/firebase.js` y reemplaza el objeto `firebaseConfig` con tus credenciales.
    - **IMPORTANTE:** Si no configuras Firebase, la aplicación funcionará en **"Modo Mock"** (datos locales temporales) para demostración.

3.  **Ejecutar:**
    ```bash
    npm run dev
    ```
    La aplicación se abrirá en `http://localhost:5173`.

## Estructura de Base de Datos (Firestore)

Si usas Firebase, la aplicación espera estas colecciones:

### `products`
Catálogo de productos.
```json
{
  "name": "Hamburguesa",
  "price": 12.50,
  "category": "Principales",
  "description": "Texto descripción"
}
```
*Tip: Para cargar datos iniciales, importa `seedDatabase` de `src/lib/seed.js` y ejecútalo una vez desde la consola del navegador.*

### `orders`
Pedidos generados.
```json
{
  "tableNumber": "5",
  "status": "pending", // pending, preparing, ready, delivered
  "timestamp": Timestamp,
  "total": 25.00,
  "items": [
    { "name": "Hamburguesa", "quantity": 2, "note": "Sin tomate" }
  ]
}
```

## Uso
1.  **Cliente:** Navega a la raíz `/`. Agrega productos y envía el pedido.
2.  **Cocina:** Navega a `/kitchen`. Verás los pedidos aparecer instantáneamente.
