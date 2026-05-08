// =============================================================
// app.js — ZenithPay
// Toda la lógica de la tienda: selección de juegos, cálculo
// de precios, manejo del formulario y envío por WhatsApp
// =============================================================


// =============================================================
// CONFIGURACIÓN CENTRAL
// Acá están los datos que tengo que cambiar seguido:
// la tasa del día, mis datos del banco y el número de WhatsApp.
// Los pongo todos juntos pa no tener que buscarlos por el archivo.
// =============================================================

const CONFIG = {

  // La tasa del día — la actualizo manualmente cuando cambia
  // 1 dólar = cuántos bolívares
  TASA: 499.86,

  // Mis datos de Pago Móvil
  // El banco es el código del banco (0191 = Banco Nacional de Crédito)
  BANCO:  "0191",
  CEDULA: "35043125",
  TEL:    "04220178361",

  // Mi número de WhatsApp con código de país (sin el +)
  // 58 = Venezuela, el resto es el número sin el primer 0
  WHATSAPP: "584220178361",

  // URL de mi Google Apps Script para registrar pedidos en Sheets
  // La tengo que reemplazar cuando la despliegue
  GS_URL: "https://script.google.com/macros/s/TU_ID_AQUI/exec",
};


// =============================================================
// CATÁLOGO DE JUEGOS CON SUS IMÁGENES
// Tengo el id (que uso en todo el JS), el nombre pa mostrar,
// la imagen pa la tarjeta seleccionada arriba del formulario,
// y los paquetes con su precio en USD
// =============================================================

const JUEGOS = {

  bloodstrike: {
    nombre: "Blood Strike",
    img: "img/bloodstrike.jpg",
    moneda: "BC",
    paquetes: [
      { cantidad: 60, usd: 1 },
      { cantidad: 300, usd: 5 },
      { cantidad: 610, usd: 10 },
      { cantidad: 1250, usd: 20 },
    ],
  },

  freefire: {
    nombre: "Free Fire",
    img: "img/freefire.jpg",
    moneda: "💎",
    paquetes: [
      { cantidad: 100, usd: 1 },
      { cantidad: 310, usd: 3 },
      { cantidad: 520, usd: 5 },
      { cantidad: 1060, usd: 10 },
      { cantidad: 2180, usd: 20 },
    ],
  },

  roblox: {
    nombre: "Roblox",
    img: "img/roblox.jpg",
    moneda: "R$",
    paquetes: [
      { cantidad: 80, usd: 1 },
      { cantidad: 400, usd: 5 },
      { cantidad: 800, usd: 10 },
      { cantidad: 1700, usd: 20 },
    ],
  },

  mobilelegends: {
    nombre: "Mobile Legends",
    img: "img/ml.jpg",
    moneda: "💎",
    paquetes: [
      { cantidad: 86, usd: 2 },
      { cantidad: 172, usd: 4 },
      { cantidad: 257, usd: 6 },
      { cantidad: 514, usd: 12 },
    ],
  },

  valorant: {
    nombre: "Valorant",
    img: "img/valorant.jpg",
    moneda: "VP",
    paquetes: [
      { cantidad: 475, usd: 5 },
      { cantidad: 1000, usd: 10 },
      { cantidad: 2050, usd: 20 },
      { cantidad: 5350, usd: 50 },
    ],
  },

  lol: {
    nombre: "League Of Legends",
    img: "img/lol.jpg",
    moneda: "RP",
    paquetes: [
      { cantidad: 575, usd: 5 },
      { cantidad: 1380, usd: 10 },
      { cantidad: 2800, usd: 20 },
    ],
  },

  steam: {
    nombre: "Steam Gift Card",
    img: "img/steam.jpg",
    moneda: "$",
    paquetes: [
      { cantidad: 5, usd: 5 },
      { cantidad: 10, usd: 10 },
      { cantidad: 20, usd: 20 },
      { cantidad: 50, usd: 50 },
    ],
  },

  playstation: {
    nombre: "PlayStation Gift Card",
    img: "img/psn.jpg",
    moneda: "$",
    paquetes: [
      { cantidad: 10, usd: 10 },
      { cantidad: 20, usd: 20 },
      { cantidad: 50, usd: 50 },
      { cantidad: 100, usd: 100 },
    ],
  },

  xbox: {
    nombre: "Xbox Gift Card",
    img: "img/xbox.jpg",
    moneda: "$",
    paquetes: [
      { cantidad: 10, usd: 10 },
      { cantidad: 25, usd: 25 },
      { cantidad: 50, usd: 50 },
    ],
  },

  nintendo: {
    nombre: "Nintendo Gift Card",
    img: "img/nintendo.jpg",
    moneda: "$",
    paquetes: [
      { cantidad: 10, usd: 10 },
      { cantidad: 20, usd: 20 },
      { cantidad: 50, usd: 50 },
    ],
  },

  exitlag: {
    nombre: "ExitLag",
    img: "img/exitlag.jpg",
    moneda: "Plan",
    paquetes: [
      { cantidad: 30, usd: 6 },
      { cantidad: 90, usd: 15 },
      { cantidad: 365, usd: 45 },
    ],
  },

};

function renderizarJuegos() {

  const grid = document.getElementById("games-grid");

  grid.innerHTML = "";

  Object.entries(JUEGOS).forEach(([id, juego]) => {

    const card = document.createElement("div");

    card.className = "game-card";
    card.dataset.juego = id;

    card.onclick = () => seleccionarJuego(id);

    card.innerHTML = `
      <span class="card-badge disponible">DISPONIBLE</span>

      <img
        src="${juego.img}"
        alt="${juego.nombre}"
        class="card-img"
      />

      <div class="card-overlay"></div>

      <div class="card-body">
        <h3 class="card-title">${juego.nombre.toUpperCase()}</h3>
      </div>
    `;

    grid.appendChild(card);

  });

}

// =============================================================
// ESTADO DE LA APP
// Estas dos variables guardan qué juego y qué paquete eligió
// el usuario en este momento
// =============================================================

let juegoActivo   = null;   // id del juego seleccionado, ej: "freefire"
let paqueteActivo = null;   // objeto del paquete seleccionado, ej: { cantidad: 100, usd: 1.00 }


// =============================================================
// INICIALIZACIÓN
// Esto corre cuando termina de cargar el DOM.
// Pongo los datos del banco, la tasa, y restauro
// el ID y nick que el usuario guardó la última vez
// =============================================================

document.addEventListener("DOMContentLoaded", () => {

  // Mostrar la tasa del día en el badge
  const tasaFormateada = CONFIG.TASA.toFixed(2).replace(".", ",");
  document.getElementById("tasa-display").textContent = tasaFormateada;

  // Rellenar los datos del Pago Móvil desde CONFIG
  // pa no tener que cambiarlos en el HTML también
  document.getElementById("pm-banco").textContent  = CONFIG.BANCO;
  document.getElementById("pm-cedula").textContent = CONFIG.CEDULA;
  document.getElementById("pm-tel").textContent    = CONFIG.TEL;
  

  // Restaurar datos del usuario desde localStorage
  // Si el usuario ya había metido su ID y nick antes, los recupero
  const savedId   = localStorage.getItem("zp_id");
  const savedNick = localStorage.getItem("zp_nick");

  if (savedId)   document.getElementById("inp-id").value   = savedId;
  if (savedNick) document.getElementById("inp-nick").value = savedNick;

  renderizarJuegos();
});


// =============================================================
// SELECCIONAR JUEGO
// Se llama cuando el usuario le da click a una tarjeta de juego.
// Muestra el área de paquetes y oculta el placeholder
// =============================================================

function seleccionarJuego(juegoId) {

  // Guardo cuál juego está activo
  juegoActivo   = juegoId;
  paqueteActivo = null; // reseteo el paquete porque cambió el juego

  const juego = JUEGOS[juegoId];
  if (!juego) return; // por si acaso llega un id que no existe

  // ------------------------------------
  // Actualizar visual de las cards
  // Quito "selected" de todas y se lo pongo solo a la elegida
  // ------------------------------------
  document.querySelectorAll(".game-card").forEach(card => {
    card.classList.remove("selected");
  });

  const cardActiva = document.querySelector(`.game-card[data-juego="${juegoId}"]`);
  if (cardActiva) cardActiva.classList.add("selected");

  // ------------------------------------
  // Mostrar el header con el juego seleccionado
  // ------------------------------------
  document.getElementById("selected-game-img").src  = juego.img;
  document.getElementById("selected-game-img").alt  = juego.nombre;
  document.getElementById("selected-game-name").textContent = juego.nombre;

  // ------------------------------------
  // Generar las tarjetas de paquetes
  // ------------------------------------
  renderizarPaquetes(juegoId);

  // ------------------------------------
  // Ocultar el resumen de pedido y resetear campos
  // (porque el usuario cambió de juego)
  // ------------------------------------
  document.getElementById("resumen-pedido").style.display = "none";

  // ------------------------------------
  // Mostrar el contenido de recarga y ocultar el placeholder
  // ------------------------------------
  document.getElementById("recharge-content").style.display     = "block";
  document.getElementById("recharge-placeholder").style.display  = "none";

  // Scroll suave a la sección de recarga
  // El setTimeout es pa que el browser tenga tiempo de mostrar
  // el contenido antes de intentar hacer scroll
  setTimeout(() => {
    document.getElementById("recargar").scrollIntoView({ behavior: "smooth", block: "start" });
  }, 100);

}


// =============================================================
// RENDERIZAR PAQUETES
// Genera dinámicamente las tarjetas de paquetes pa el juego activo.
// El diseño está inspirado en la imagen de referencia:
// hexágono + número grande + precio en Bs. abajo
// =============================================================

function renderizarPaquetes(juegoId) {

  const juego = JUEGOS[juegoId];
  const grid  = document.getElementById("paquetes-grid");

  // Limpio las tarjetas anteriores (del juego que estaba antes)
  grid.innerHTML = "";

  juego.paquetes.forEach((pkg, index) => {

    // Calculo el precio en bolívares
    const precioBS = (pkg.usd * CONFIG.TASA).toFixed(0);
    const bsFormateado = Number(precioBS).toLocaleString("es-VE").replace(".", ",");

    // Creo la tarjeta
    const card = document.createElement("div");
    card.className   = "pkg-card";
    card.dataset.idx = index; // guardo el índice pa saber cuál eligieron

    card.innerHTML = `
      <div class="pkg-icon-wrap">
        <span class="pkg-hex">⬡</span>
        <span class="pkg-amount">${Number(pkg.cantidad).toLocaleString("es-VE")}</span>
      </div>
      <p class="pkg-bs">${bsFormateado} Bs.</p>
      <p class="pkg-usd">$${pkg.usd.toFixed(2)}</p>
    `;

    // Cuando el usuario toca una tarjeta de paquete
    card.addEventListener("click", () => seleccionarPaquete(index, card));

    grid.appendChild(card);

  });

}


// =============================================================
// SELECCIONAR PAQUETE
// Cuando el usuario elige un paquete, actualizo el estado
// y muestro el resumen del pedido en el formulario
// =============================================================

function seleccionarPaquete(index, cardElement) {

  const juego = JUEGOS[juegoActivo];
  paqueteActivo = juego.paquetes[index];

  // Quito "selected" de todas las cards de paquetes
  document.querySelectorAll(".pkg-card").forEach(c => c.classList.remove("selected"));

  // Le pongo "selected" solo a la elegida
  cardElement.classList.add("selected");

  // ------------------------------------
  // Actualizar el resumen del pedido
  // ------------------------------------
  const precioBS     = (paqueteActivo.usd * CONFIG.TASA).toFixed(2).replace(".", ",");
  const cantFormato  = Number(paqueteActivo.cantidad).toLocaleString("es-VE");

  document.getElementById("resumen-paquete").textContent = `${cantFormato} ${juego.moneda}`;
  document.getElementById("resumen-usd").textContent     = `$${paqueteActivo.usd.toFixed(2)}`;
  document.getElementById("resumen-bs").textContent      = `Bs. ${precioBS}`;

  // Mostrar el resumen (estaba oculto)
  document.getElementById("resumen-pedido").style.display = "block";

}


// =============================================================
// VOLVER A ELEGIR JUEGO
// El botón "← Cambiar juego" llama esta función
// Oculto el contenido de recarga y muestro el placeholder de nuevo
// =============================================================

function volverAJuegos() {

  juegoActivo   = null;
  paqueteActivo = null;

  // Quitar selección de todas las cards de juego
  document.querySelectorAll(".game-card").forEach(c => c.classList.remove("selected"));

  // Mostrar placeholder y ocultar el contenido
  document.getElementById("recharge-content").style.display     = "none";
  document.getElementById("recharge-placeholder").style.display  = "block";

  // Limpiar el resumen
  document.getElementById("resumen-pedido").style.display = "none";

  // Scroll de vuelta a los productos
  document.getElementById("productos").scrollIntoView({ behavior: "smooth" });

}


// =============================================================
// COPIAR AL PORTAPAPELES
// Se llama desde los botones de "Copiar" en el panel de Pago Móvil
// El parámetro "btn" es el elemento botón pa cambiarle el texto
// =============================================================

function copiar(texto, btn) {

  navigator.clipboard.writeText(texto).then(() => {

    // Cambio el texto del botón temporalmente
    const textoOriginal = btn.textContent;
    btn.textContent = "✓ Copiado";
    btn.classList.add("copied");

    // Muestro el toast de confirmación
    mostrarToast("¡Copiado: " + texto);

    // A los 2 segundos restauro el botón
    setTimeout(() => {
      btn.textContent = textoOriginal;
      btn.classList.remove("copied");
    }, 2000);

  }).catch(() => {
    // Si el navegador no soporta clipboard API (raro pero puede pasar)
    mostrarToast("No se pudo copiar, inténtalo manualmente");
  });

}


// =============================================================
// MOSTRAR TOAST
// El toast es ese mensaje verde que aparece abajo cuando se copia.
// Lo muestro y desaparece solo después de 2.8 segundos
// =============================================================

function mostrarToast(mensaje) {

  const toast = document.getElementById("toast");
  toast.textContent = "✓  " + mensaje;
  toast.classList.add("show");

  // Lo oculto después de un rato
  setTimeout(() => {
    toast.classList.remove("show");
  }, 2800);

}


// =============================================================
// VALIDAR FORMULARIO
// Antes de enviar el pedido reviso que los campos obligatorios
// estén llenos. Devuelvo true si todo está bien, false si no.
// =============================================================

function validarFormulario() {

  const id   = document.getElementById("inp-id").value.trim();
  const nick = document.getElementById("inp-nick").value.trim();

  if (!juegoActivo) {
    mostrarToast("⚠️ Selecciona un juego primero");
    return false;
  }

  if (!paqueteActivo) {
    mostrarToast("⚠️ Selecciona un paquete");
    return false;
  }

  if (!id) {
    mostrarToast("⚠️ Ingresa tu ID de jugador");
    document.getElementById("inp-id").focus();
    return false;
  }

  if (!nick) {
    mostrarToast("⚠️ Ingresa tu nickname");
    document.getElementById("inp-nick").focus();
    return false;
  }

  return true;

}


// =============================================================
// CONFIRMAR PEDIDO
// El botón gordo verde llama esta función.
// Valida, manda a Google Sheets y abre WhatsApp
// =============================================================

async function confirmarPedido() {

  // Si algo falta, mostrarToast ya avisa y corto aquí
  if (!validarFormulario()) return;

  const juego = JUEGOS[juegoActivo];
  const id    = document.getElementById("inp-id").value.trim();
  const nick  = document.getElementById("inp-nick").value.trim();
  const ref   = document.getElementById("inp-ref").value.trim();

  const precioBS  = (paqueteActivo.usd * CONFIG.TASA).toFixed(2).replace(".", ",");
  const cantFmt   = Number(paqueteActivo.cantidad).toLocaleString("es-VE");
  const fecha     = new Date().toLocaleString("es-VE", { timeZone: "America/Caracas" });

  // ------------------------------------
  // Mandar los datos a Google Sheets
  // Uso no-cors porque Apps Script no devuelve headers CORS.
  // Aunque no puedo leer la respuesta, el script SÍ la recibe.
  // Si falla no paro el flujo, el pedido igual llega por WhatsApp
  // ------------------------------------
  const datosOrden = {
    fecha,
    juego:      juego.nombre,
    paquete:    `${cantFmt} ${juego.moneda}`,
    jugadorId:  id,
    nickname:   nick,
    montoUSD:   paqueteActivo.usd,
    montoBs:    `Bs. ${precioBS}`,
    referencia: ref || "Sin referencia",
    metodoPago: "Pago Móvil",
  };

  try {
    await fetch(CONFIG.GS_URL, {
      method:  "POST",
      mode:    "no-cors",
      headers: { "Content-Type": "application/json" },
      body:    JSON.stringify(datosOrden),
    });
  } catch (err) {
    // Solo log, no bloqueo nada
    console.warn("No se pudo sincronizar con Google Sheets:", err);
  }

  // ------------------------------------
  // Construir el mensaje de WhatsApp
  // Cada línea es la info del pedido formateada con emojis
  // ------------------------------------
  const lineaRef = ref ? `🔖 Ref: ${ref}\n` : "";

  const mensaje = encodeURIComponent(
    `¡Hola ZenithPay! Quiero realizar una recarga.\n\n` +
    `🎮 Juego: ${juego.nombre}\n` +
    `🎁 Paquete: ${cantFmt} ${juego.moneda}\n` +
    `🆔 ID: ${id}\n` +
    `👤 Nick: ${nick}\n` +
    `💰 Monto: Bs. ${precioBS} ($${paqueteActivo.usd.toFixed(2)})\n` +
    `📱 Pago realizado por Pago Móvil.\n` +
    lineaRef +
    `\nAdjunto el comprobante. 📎`
  );

  // Muestro el toast y espero un momento antes de abrir WhatsApp
  // pa que el usuario vea la confirmación antes de que cambie la pantalla
  mostrarToast("¡Redirigiendo a WhatsApp! 🚀");

  setTimeout(() => {

    const url = `https://wa.me/${CONFIG.WHATSAPP}?text=${mensaje}`;

    // móvil
    if (/Android|iPhone|iPad|iPod/i.test(navigator.userAgent)) {
        window.location.href = url;
    }

    // pc
    else {
        window.open(url, "_blank");
    }

  }, 700);
}


// =============================================================
// UTILIDADES VARIAS
// =============================================================

// Formatear número con coma pa los Bs. (convención venezolana)
// No la uso mucho pero la dejo por si la necesito
function formatBS(numero) {
  return "Bs. " + numero.toFixed(2).replace(".", ",");
}