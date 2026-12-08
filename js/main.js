class Rutina {
    constructor(nombre, duracionMinutos, caloriasPorMinuto, nivelDificultad, cantidadEjercicios, esBase = false) {
        this.nombre = nombre;
        this.duracionMinutos = duracionMinutos;
        this.caloriasPorMinuto = caloriasPorMinuto;
        this.nivelDificultad = nivelDificultad;
        this.cantidadEjercicios = cantidadEjercicios;
        this.esBase = esBase;
    }

    calcularCalorias() {
        return this.duracionMinutos * this.caloriasPorMinuto;
    }

    ajustarDuracion(minutosExtra) {
        this.duracionMinutos += minutosExtra;
    }

    obtenerPlan() {
        if (this.cantidadEjercicios <= 4) {
            return "Básico";
        } else if (this.cantidadEjercicios <= 8) {
            return "Intermedio";
        }
        return "Avanzado";
    }

    calcularPrecio() {
        switch (this.obtenerPlan()) {
            case "Básico":
                return 8000;
            case "Intermedio":
                return 12000;
            default:
                return 16000;
        }
    }
}

const nombresBase = ["Fuerza y Pesas", "Cardio HIIT", "Yoga y Movilidad", "Natación", "Aquagym", "Pilates", "Hyrox", "Ciclismo indoor"];
const inputBusqueda = document.getElementById("busqueda");
const selectNivel = document.getElementById("filtro-nivel");
const contenedorCatalogo = document.getElementById("contenedor-rutinas");
const contenedorPlan = document.getElementById("contenedor-plan");
const mensaje = document.getElementById("mensaje");
const resumen = document.getElementById("resumen");
const totalActividades = document.getElementById("total-actividades");
const totalMinutos = document.getElementById("total-minutos");
const totalCalorias = document.getElementById("total-calorias");
const totalSubtotal = document.getElementById("subtotal-precio");
const totalDescuento = document.getElementById("descuento-precio");
const totalPrecio = document.getElementById("total-precio");
const estadoFull = document.getElementById("estado-full");
const botonFull = document.getElementById("boton-full");

const formatoPrecio = precio => "$" + precio.toLocaleString("es-AR");
const copiarRutina = rutina => new Rutina(rutina.nombre, rutina.duracionMinutos,
    rutina.caloriasPorMinuto, rutina.nivelDificultad, rutina.cantidadEjercicios, rutina.esBase);

const catalogoRutinas = [];
const miPlan = [];
let catalogoCargado = false;
let cargandoCatalogo = false;
const estadoCarga = document.getElementById("estado-carga");
const botonRecargar = document.getElementById("boton-recargar");
const botonError = document.getElementById("boton-error");
const consejo = document.getElementById("consejo");

function guardarDatos() {
    localStorage.setItem("tp8MiPlan", JSON.stringify(miPlan));
}

function mostrarMensaje(texto, esError) {
    mensaje.textContent = texto;
    mensaje.className = esError ? "mensaje mensaje-error" : "mensaje mensaje-exito";
    if (typeof Toastify === "function") {
        Toastify({
            text: texto,
            duration: 3200,
            gravity: "top",
            position: "right",
            style: { background: esError ? "#a3313b" : "#177e72" }
        }).showToast();
    }
}

function mostrarRutinas() {
    contenedorCatalogo.innerHTML = "";
    const rutinasFiltradas = catalogoRutinas.filter(rutina =>
        rutina.nombre.toLowerCase().includes(inputBusqueda.value.toLowerCase()) &&
        (selectNivel.value === "Todos" || rutina.nivelDificultad === selectNivel.value)
    );
    resumen.textContent = rutinasFiltradas.length + " de " + catalogoRutinas.length + " rutinas visibles";

    if (rutinasFiltradas.length === 0) {
        contenedorCatalogo.innerHTML = `<p class="sin-resultados">No hay rutinas para esta búsqueda.</p>`;
    }

    rutinasFiltradas.forEach(rutina => {
        const tarjeta = document.createElement("article");
        tarjeta.className = "tarjeta-rutina";
        tarjeta.innerHTML = `
            <div class="info-rutina">
                <span class="nivel">${rutina.nivelDificultad}</span>
                <h3 class="nombre-rutina"></h3>
                <p>${rutina.duracionMinutos} min · ${rutina.cantidadEjercicios} ejercicios · ${rutina.caloriasPorMinuto} kcal/min</p>
                <p>${rutina.obtenerPlan()} · <strong>${formatoPrecio(rutina.calcularPrecio())}</strong></p>
                <p class="calorias-rutina">Una sesión: ${rutina.calcularCalorias()} kcal estimadas</p>
            </div>
            <div class="acciones-rutina">
                <button type="button" class="boton boton-principal boton-elegir">Elegir rutina</button>
            </div>`;
        tarjeta.querySelector(".nombre-rutina").textContent = rutina.nombre;
        tarjeta.querySelector(".boton-elegir").addEventListener("click", () => {
            const yaElegida = miPlan.some(actividad => actividad.nombre.toLowerCase() === rutina.nombre.toLowerCase());
            if (yaElegida) {
                mostrarMensaje("Esa rutina ya está en tu plan.", true);
            } else {
                miPlan.push(copiarRutina(rutina));
                guardarDatos();
                mostrarPlan();
                mostrarMensaje("Agregaste " + rutina.nombre + " a tu plan.", false);
            }
        });
        contenedorCatalogo.appendChild(tarjeta);
    });
}

function mostrarPlan() {
    contenedorPlan.innerHTML = "";
    if (miPlan.length === 0) {
        contenedorPlan.innerHTML = `<p class="sin-resultados">Elegí una actividad del catálogo o seleccioná el Plan Full.</p>`;
    }

    miPlan.forEach(rutina => {
        const tarjeta = document.createElement("article");
        tarjeta.className = "tarjeta-rutina tarjeta-elegida";
        tarjeta.innerHTML = `
            <div class="info-rutina">
                <span class="nivel">${rutina.obtenerPlan()}</span>
                <h3 class="nombre-rutina"></h3>
                <p>${rutina.duracionMinutos} min · ${rutina.cantidadEjercicios} ejercicios · ${rutina.nivelDificultad}</p>
                <p class="calorias-rutina">${rutina.calcularCalorias()} kcal estimadas · <strong>${formatoPrecio(rutina.calcularPrecio())}</strong></p>
            </div>
            <div class="acciones-rutina">
                <button type="button" class="boton boton-secundario boton-sumar">+ 5 min</button>
                <button type="button" class="boton boton-eliminar boton-quitar">Quitar del plan</button>
            </div>`;
        tarjeta.querySelector(".nombre-rutina").textContent = rutina.nombre;
        tarjeta.querySelector(".boton-sumar").addEventListener("click", () => {
            rutina.ajustarDuracion(5);
            guardarDatos();
            mostrarPlan();
            mostrarMensaje("Sumaste 5 minutos a " + rutina.nombre + ". Su precio no cambia.", false);
        });
        tarjeta.querySelector(".boton-quitar").addEventListener("click", () => {
            miPlan.splice(miPlan.indexOf(rutina), 1);
            guardarDatos();
            mostrarPlan();
            mostrarMensaje("Quitaste " + rutina.nombre + " de tu plan.", false);
        });
        contenedorPlan.appendChild(tarjeta);
    });
    actualizarTotales();
    mostrarHorarios();
}

function actualizarTotales() {
    const minutos = miPlan.reduce((total, rutina) => total + rutina.duracionMinutos, 0);
    const calorias = miPlan.reduce((total, rutina) => total + rutina.calcularCalorias(), 0);
    const subtotal = miPlan.reduce((total, rutina) => total + rutina.calcularPrecio(), 0);
    const fullCompleto = nombresBase.every(nombre =>
        miPlan.some(rutina => rutina.nombre === nombre && rutina.esBase)
    );
    const subtotalBase = miPlan.filter(rutina => rutina.esBase)
        .reduce((total, rutina) => total + rutina.calcularPrecio(), 0);
    const descuento = fullCompleto ? subtotalBase * 0.15 : 0;

    totalActividades.textContent = miPlan.length;
    totalMinutos.textContent = minutos + " min";
    totalCalorias.textContent = calorias + " kcal";
    totalSubtotal.textContent = formatoPrecio(subtotal);
    totalDescuento.textContent = "- " + formatoPrecio(descuento);
    totalPrecio.textContent = formatoPrecio(subtotal - descuento);
    document.getElementById("compra-cantidad").textContent = miPlan.length;
    document.getElementById("compra-subtotal").textContent = formatoPrecio(subtotal);
    document.getElementById("compra-descuento").textContent = "- " + formatoPrecio(descuento);
    document.getElementById("compra-total").textContent = formatoPrecio(subtotal - descuento);
    document.getElementById("compra-actividades").textContent = miPlan.length > 0
        ? miPlan.map(rutina => rutina.nombre).join(" · ")
        : "Todavía no seleccionaste actividades.";
    estadoFull.textContent = fullCompleto
        ? "Plan Full activo: 15% de descuento sobre las 8 actividades iniciales."
        : "El 15% se activa al elegir las 8 actividades iniciales.";
}

botonFull.addEventListener("click", () => {
    nombresBase.forEach(nombre => {
        const rutina = catalogoRutinas.find(actividad => actividad.nombre === nombre);
        const elegida = miPlan.some(actividad => actividad.nombre === nombre);
        if (rutina && !elegida) {
            miPlan.push(copiarRutina(rutina));
        }
    });
    guardarDatos();
    mostrarPlan();
    mostrarMensaje("Seleccionaste el Plan Full con 15% de descuento.", false);
});

const diasSemana = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"];
const disponibilidad = {
    "Fuerza y Pesas": [0, 1, 2, 3, 4, 5, 6],
    "Cardio HIIT": [0, 2, 4],
    "Yoga y Movilidad": [1, 3, 5],
    "Natación": [1, 3],
    "Aquagym": [0, 2, 4],
    "Pilates": [1, 3, 5],
    "Hyrox": [0, 2, 4],
    "Ciclismo indoor": [0, 2, 4, 5]
};
const horarios = document.getElementById("horarios-semana");
const semanaGenerada = document.getElementById("semana-generada");
const mensajeSemana = document.getElementById("mensaje-semana");

function mostrarHorarios() {
    horarios.innerHTML = "";
    semanaGenerada.innerHTML = "";
    mensajeSemana.textContent = "";
    if (miPlan.length === 0) {
        horarios.textContent = "Elegí actividades en Mi plan para consultar su disponibilidad.";
    } else {
        const tabla = document.createElement("table");
        tabla.className = "tabla-horarios";
        tabla.innerHTML = `<thead><tr><th>Actividad</th>${diasSemana.map(dia => `<th>${dia.slice(0, 3)}</th>`).join("")}</tr></thead>`;
        const cuerpo = document.createElement("tbody");
        miPlan.forEach(rutina => {
            const fila = document.createElement("tr");
            const nombre = document.createElement("th");
            nombre.textContent = rutina.nombre;
            fila.appendChild(nombre);
            diasSemana.forEach((dia, indice) => {
                const celda = document.createElement("td");
                const disponible = disponibilidad[rutina.nombre].includes(indice);
                celda.textContent = disponible ? "✓" : "—";
                celda.className = disponible ? "disponible" : "no-disponible";
                celda.setAttribute("aria-label", disponible ? "Disponible" : "No disponible");
                fila.appendChild(celda);
            });
            cuerpo.appendChild(fila);
        });
        tabla.appendChild(cuerpo);
        horarios.appendChild(tabla);
    }
}
function organizarSemana() {
    semanaGenerada.innerHTML = "";
    if (miPlan.length === 0) {
        mostrarMensaje("Primero seleccioná actividades del catálogo.", true);
    } else {
        const semana = diasSemana.map(() => []);
        miPlan.forEach(rutina => {
            const opciones = disponibilidad[rutina.nombre];
            const comienzo = Math.floor(Math.random() * opciones.length);
            const orden = opciones.slice(comienzo).concat(opciones.slice(0, comienzo));
            const dia = orden.find(indice => semana[indice].length < 2);
            if (dia !== undefined) {
                semana[dia].push(rutina);
            }
        });
        semana.forEach((actividades, indice) => {
            if (actividades.length > 0) {
                const tarjeta = document.createElement("article");
                tarjeta.className = "tarjeta-dia";
                tarjeta.innerHTML = `<h3>${diasSemana[indice]}</h3>`;
                const lista = document.createElement("ul");
                lista.className = "actividades-dia";
                actividades.forEach(rutina => {
                    const item = document.createElement("li");
                    item.textContent = rutina.nombre + " · " + rutina.duracionMinutos + " min";
                    lista.appendChild(item);
                });
                tarjeta.appendChild(lista);
                semanaGenerada.appendChild(tarjeta);
            }
        });
        const asignadas = semana.reduce((total, dia) => total + dia.length, 0);
        mensajeSemana.textContent = "Propuesta de " + asignadas + " de " + miPlan.length + " actividades. Podés generar otra opción.";
        mostrarMensaje("Propuesta semanal generada.", false);
    }
}

document.getElementById("boton-generar-semana").addEventListener("click", organizarSemana);
inputBusqueda.addEventListener("input", mostrarRutinas);
selectNivel.addEventListener("change", mostrarRutinas);

function prepararRutinas(datos) {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            if (Array.isArray(datos) && datos.length > 0) {
                resolve(datos);
            } else {
                reject(new Error("El archivo JSON no contiene actividades válidas."));
            }
        }, 800);
    });
}

let planRecuperado = false;
async function cargarCatalogo(simularError) {
    if (!cargandoCatalogo) {
        cargandoCatalogo = true;
        botonRecargar.disabled = true;
        botonError.disabled = true;
        botonFull.disabled = true;
        estadoCarga.textContent = "Cargando catálogo...";
        estadoCarga.className = "estado-carga";
        try {
            const ruta = simularError ? "./data/no-existe.json" : "./data/rutinas.json";
            const respuesta = await fetch(ruta);
            if (!respuesta.ok) {
                throw new Error("Error HTTP " + respuesta.status);
            }
            const datosJSON = await respuesta.json();
            const datos = await prepararRutinas(datosJSON);
            const rutinas = datos.map(dato => new Rutina(dato.nombre, dato.duracionMinutos,
                dato.caloriasPorMinuto, dato.nivelDificultad, dato.cantidadEjercicios, true));
            catalogoRutinas.splice(0, catalogoRutinas.length, ...rutinas);
            catalogoCargado = true;
            if (!planRecuperado) {
                let guardadas = [];
                try {
                    guardadas = JSON.parse(localStorage.getItem("tp8MiPlan") ?? "[]");
                    if (!Array.isArray(guardadas)) {
                        guardadas = [];
                    }
                } catch (errorGuardado) {
                    guardadas = [];
                    localStorage.removeItem("tp8MiPlan");
                }
                guardadas.forEach(dato => {
                    const disponible = catalogoRutinas.find(rutina => rutina.nombre === dato.nombre);
                    if (disponible && !miPlan.some(rutina => rutina.nombre === dato.nombre)) {
                        miPlan.push(new Rutina(dato.nombre, dato.duracionMinutos, dato.caloriasPorMinuto,
                            dato.nivelDificultad, dato.cantidadEjercicios, true));
                    }
                });
                planRecuperado = true;
            }
            mostrarRutinas();
            mostrarPlan();
            estadoCarga.textContent = catalogoRutinas.length + " actividades cargadas.";
            mostrarMensaje("Catálogo cargado correctamente.", false);
        } catch (error) {
            estadoCarga.className = "estado-carga error";
            estadoCarga.textContent = "No se pudo cargar el catálogo. Usá Volver a cargar.";
            mostrarMensaje("Error de carga: " + error.message, true);
        } finally {
            cargandoCatalogo = false;
            botonRecargar.disabled = false;
            botonError.disabled = false;
            botonFull.disabled = !catalogoCargado;
        }
    }
}

botonRecargar.addEventListener("click", () => cargarCatalogo(false));
botonError.addEventListener("click", () => cargarCatalogo(true));
document.getElementById("boton-refrescar").addEventListener("click", () => {
    localStorage.removeItem("tp8MiPlan");
    localStorage.removeItem("tp8Dias");
    localStorage.removeItem("tp8DiasSemana");
    window.location.reload();
});

setTimeout(() => {
    consejo.textContent = "Consejo: combiná actividades y reservá días para descansar.";
}, 2500);

botonFull.disabled = true;
mostrarPlan();
cargarCatalogo(false);
