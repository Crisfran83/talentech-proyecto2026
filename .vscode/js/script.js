// ==========================================
// 1. SELECTORES DEL DOM Y ESTADO DEL CARRITO
// ==========================================
const contenedorProductos = document.getElementById('contenedor-productos');
const listaCarrito = document.getElementById('lista-carrito');
const contadorCarrito = document.getElementById('contador-carrito');
const totalCarrito = document.getElementById('total-carrito');
const panelCarrito = document.getElementById('panel-carrito');

// Recuperar carrito guardado en localStorage (Punto 8)
let carrito = JSON.parse(localStorage.getItem('carrito_tienda')) || [];

// ==========================================
// 2. FETCH API Y RENDERIZADO DE PRODUCTOS (Punto 7)
// ==========================================
async function cargarProductosDesdeAPI() {
    try {
        contenedorProductos.innerHTML = '<p style="text-align:center;">Cargando catálogo...</p>';
        
        // Consultamos productos de indumentaria de Fake Store API
        const respuesta = await fetch('https://fakestoreapi.com');
        if (!respuesta.ok) throw new Error('No se pudieron obtener los productos');
        
        const todosLosProductos = await respuesta.json();
        
        // Filtramos solo ropa para que coincida con el rubro de tu tienda
        const prendas = todosLosProductos.filter(item => 
            item.category === "men's clothing" || item.category === "women's clothing"
        );

        renderizarTarjetas(prendas);
    } catch (error) {
        console.error('Error al cargar API:', error);
        contenedorProductos.innerHTML = '<p style="text-align:center;">Error al cargar los productos. Intenta más tarde.</p>';
    }
}

function renderizarTarjetas(productos) {
    contenedorProductos.innerHTML = '';

    productos.forEach(producto => {
        // Convertimos el precio a pesos aproximados para mantener coherencia con tus valores ($15000 - $90000)
        const precioEnPesos = Math.round(producto.price * 1000);

        // Creamos la tarjeta usando tu clase original ".producto-card"
        const article = document.createElement('article');
        article.classList.add('producto-card');

        article.innerHTML = `
            <img src="${producto.image}" alt="${producto.title}">
            <h3>${producto.title}</h3>
            <p class="precio">$${precioEnPesos.toLocaleString('es-AR')}</p>
            <button type="button" class="btn-agregar">Agregar al Carrito</button>
        `;

        // Evento para agregar producto al hacer clic
        const botonAgregar = article.querySelector('.btn-agregar');
        botonAgregar.addEventListener('click', () => {
            agregarAlCarrito({
                id: producto.id,
                nombre: producto.title,
                precio: precioEnPesos
            });
        });

        contenedorProductos.appendChild(article);
    });
}

// ==========================================
// 3. CARRITO DE COMPRAS DINÁMICO (Punto 8)
// ==========================================
function agregarAlCarrito(producto) {
    const existe = carrito.find(item => item.id === producto.id);

    if (existe) {
        existe.cantidad++;
    } else {
        carrito.push({
            id: producto.id,
            nombre: producto.nombre,
            precio: producto.precio,
            cantidad: 1
        });
    }

    guardarYActualizarCarrito();
}

function modificarCantidad(id, cambio) {
    const producto = carrito.find(item => item.id === id);
    if (!producto) return;

    producto.cantidad += cambio;

    if (producto.cantidad <= 0) {
        eliminarProducto(id);
    } else {
        guardarYActualizarCarrito();
    }
}

function eliminarProducto(id) {
    carrito = carrito.filter(item => item.id !== id);
    guardarYActualizarCarrito();
}

function guardarYActualizarCarrito() {
    // Guardar persistencia en localStorage
    localStorage.setItem('carrito_tienda', JSON.stringify(carrito));
    renderizarCarrito();
}

function renderizarCarrito() {
    listaCarrito.innerHTML = '';
    let totalAcumulado = 0;
    let cantidadItems = 0;

    if (carrito.length === 0) {
        listaCarrito.innerHTML = '<li>Tu carrito está vacío.</li>';
    } else {
        carrito.forEach(item => {
            const subtotal = item.precio * item.cantidad;
            totalAcumulado += subtotal;
            cantidadItems += item.cantidad;

            const li = document.createElement('li');
            li.classList.add('item-carrito');
            li.innerHTML = `
                <strong>${item.nombre}</strong>
                <span>$${item.precio.toLocaleString('es-AR')} x ${item.cantidad} = <strong>$${subtotal.toLocaleString('es-AR')}</strong></span>
                <div class="controles-carrito">
                    <button type="button" class="btn-restar">-</button>
                    <span>${item.cantidad}</span>
                    <button type="button" class="btn-sumar">+</button>
                    <button type="button" class="btn-eliminar">Eliminar</button>
                </div>
            `;

            // Eventos de edición y eliminación
            li.querySelector('.btn-restar').addEventListener('click', () => modificarCantidad(item.id, -1));
            li.querySelector('.btn-sumar').addEventListener('click', () => modificarCantidad(item.id, 1));
            li.querySelector('.btn-eliminar').addEventListener('click', () => eliminarProducto(item.id));

            listaCarrito.appendChild(li);
        });
    }

    // Actualizar contador en el menú y total en el panel
    contadorCarrito.textContent = cantidadItems;
    totalCarrito.textContent = totalAcumulado.toLocaleString('es-AR');
}

// Eventos de interacción del panel del carrito (Manipulación del DOM)
document.getElementById('btn-abrir-carrito').addEventListener('click', (e) => {
    e.preventDefault();
    panelCarrito.classList.remove('oculto');
});

document.getElementById('btn-cerrar-carrito').addEventListener('click', () => {
    panelCarrito.classList.add('oculto');
});

document.getElementById('btn-vaciar-carrito').addEventListener('click', () => {
    carrito = [];
    guardarYActualizarCarrito();
});

document.getElementById('btn-finalizar-compra').addEventListener('click', () => {
    if (carrito.length === 0) {
        alert('Agrega al menos un producto antes de finalizar la compra.');
        return;
    }
    alert('¡Gracias por tu compra! Tu pedido ha sido procesado.');
    carrito = [];
    guardarYActualizarCarrito();
    panelCarrito.classList.add('oculto');
});

// ==========================================
// 4. VALIDACIÓN DE FORMULARIO Y ENVÍO (Punto 7)
// ==========================================
const contactoForm = document.getElementById('contacto-form');

contactoForm.addEventListener('submit', async function(e) {
    e.preventDefault();

    const nombre = document.getElementById('nombre').value.trim();
    const email = document.getElementById('email').value.trim();
    const mensaje = document.getElementById('mensaje').value.trim();

    const errorNombre = document.getElementById('error-nombre');
    const errorEmail = document.getElementById('error-email');
    const errorMensaje = document.getElementById('error-mensaje');
    const estadoFormulario = document.getElementById('estado-formulario');

    // Limpiar errores anteriores
    errorNombre.textContent = '';
    errorEmail.textContent = '';
    errorMensaje.textContent = '';
    estadoFormulario.textContent = '';

    let esValido = true;

    // Validar nombre requerido
    if (nombre === '') {
        errorNombre.textContent = 'Por favor, ingresa tu nombre.';
        esValido = false;
    }

    // Validar email requerido y formato válido
    const regexEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (email === '') {
        errorEmail.textContent = 'Por favor, ingresa tu correo electrónico.';
        esValido = false;
    } else if (!regexEmail.test(email)) {
        errorEmail.textContent = 'El formato del correo electrónico no es válido.';
        esValido = false;
    }

    // Validar mensaje requerido
    if (mensaje === '') {
        errorMensaje.textContent = 'Por favor, escribe un mensaje.';
        esValido = false;
    }

    if (!esValido) return;

    // Si la validación pasa, enviamos los datos a tu endpoint de Formspree con Fetch
    try {
        estadoFormulario.style.color = '#333';
        estadoFormulario.textContent = 'Enviando mensaje...';

        const respuesta = await fetch(contactoForm.action, {
            method: 'POST',
            body: new FormData(contactoForm),
            headers: { 'Accept': 'application/json' }
        });

        if (respuesta.ok) {
            estadoFormulario.style.color = '#27ae60';
            estadoFormulario.textContent = '¡Mensaje enviado correctamente! Nos pondremos en contacto pronto.';
            contactoForm.reset();
        } else {
            throw new Error('Error en el envío');
        }
    } catch (error) {
        estadoFormulario.style.color = '#d9534f';
        estadoFormulario.textContent = 'Hubo un problema al enviar el formulario. Intenta nuevamente.';
    }
});

// ==========================================
// 5. INICIALIZACIÓN
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
    cargarProductosDesdeAPI();
    renderizarCarrito();
});
