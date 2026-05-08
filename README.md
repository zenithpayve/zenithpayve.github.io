# 🎮 ZenithPay — Sistema de Recargas Gaming (Venezuela)

**ZenithPay** es una plataforma web moderna y responsiva diseñada para facilitar la venta de recargas de videojuegos y tarjetas de regalo en el mercado venezolano. El sistema automatiza el cálculo de precios en Bolívares (VES), gestiona los datos de los jugadores y centraliza los pedidos a través de WhatsApp y Google Sheets.

---

## ✨ Características Principales

* **Interfaz Futurista:** Diseño inspirado en estéticas *gaming* y *cyberpunk* utilizando fuentes como Orbitron y efectos de desenfoque (Glassmorphism).
* **Cálculo Dinámico de Tasa:** Conversión automática de USD a VES basada en una tasa configurable en tiempo real.
* **Catálogo Extenso:** Soporte para múltiples juegos (Free Fire, Roblox, Blood Strike, etc.) y servicios como Steam o ExitLag.
* **Persistencia de Datos:** El sistema recuerda el ID y Nickname del usuario mediante `localStorage` para futuras compras.
* **Automatización de Pedidos:**
    * **WhatsApp:** Genera un mensaje pre-formateado con todos los detalles del pedido (Juego, ID, Nick, Monto en Bs y Ref).
    * **Google Sheets:** Registro automático de transacciones mediante Google Apps Script para llevar un control administrativo.
* **Optimizado para Venezuela:** Integración nativa con flujos de **Pago Móvil** y copiado rápido de datos bancarios al portapapeles.

---

## 🛠️ Tecnologías Utilizadas

* **Frontend:** HTML5, CSS3 (Variables, Grid, Flexbox) y JavaScript Vanilla (ES6+).
* **Tipografía:** Orbitron & Exo 2 (vía Google Fonts).
* **Integraciones:**
    * [WhatsApp API](https://wa.me/) para la comunicación directa.
    * [Google Apps Script](https://developers.google.com/apps-script) para la base de datos en la nube.

---

## 🚀 Instalación y Configuración

1.  **Clonar el repositorio:**
    ```bash
    git clone https://github.com/tu-usuario/zenithpay.git
    ```

2.  **Configurar datos maestros:**
    Abre el archivo `app.js` y localiza el objeto `CONFIG`. Aquí debes actualizar tus datos personales para que los pagos y mensajes lleguen a ti:
    ```javascript
    const CONFIG = {
      TASA: 499.86,           // Tasa de cambio del día
      BANCO: "0191",          // Tu código bancario (ej: 0191 para BNC)
      CEDULA: "35043125",     // Tu cédula para el Pago Móvil
      TEL: "04220178361",     // Tu teléfono de Pago Móvil
      WHATSAPP: "584220178361", // Tu número de WhatsApp con código de país
      GS_URL: "TU_URL_AQUI"   // URL de tu Web App de Google Sheets
    };
    ```

3.  **Despliegue:**
    Puedes subir los archivos directamente a servicios como **GitHub Pages**, **Netlify** o **Vercel** de forma gratuita.

---

## 📊 Integración con Google Sheets

Para habilitar el registro automático de pedidos en una hoja de Excel en la nube:
1.  Crea una hoja de cálculo en Google Sheets.
2.  Ve a `Extensiones > Apps Script`.
3.  Crea una función `doPost(e)` que reciba los parámetros enviados desde `app.js`.
4.  Despliega como "Aplicación Web", permite el acceso a "Cualquier persona" y copia la URL generada en la constante `GS_URL` de `app.js`.

---

## 📸 Vista Previa

* **Móvil:** Diseño adaptativo optimizado para smartphones venezolanos con navegación táctil fluida.
* **Estética:** Fondos animados con orbes de luz y tarjetas con bordes brillantes (*glow effects*).

---

## 📄 Licencia

Este proyecto es de uso libre para fines educativos o personales.

---
**Hecho para la comunidad gamer de Venezuela. 🎮**
