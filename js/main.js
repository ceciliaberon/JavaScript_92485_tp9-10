// TP9 + TP10. Continúa el simulador del TP8 e incorpora Fetch API y Toastify.
// Simulador de entrenamiento: catálogo, planes y cálculo de precios.
// Profesor: FOS con =>, retornos implícitos cuando corresponde y switch-case.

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
        // Se compara la cantidad de ejercicios con el tramo correspondiente.
        if (this.cantidadEjercicios <= 4) {
            return "Básico";
        } else if (this.cantidadEjercicios <= 8) {
            return "Intermedio";
        }
        return "Avanzado";
    }

    calcularPrecio() {
        // Cada rutina cuesta según la cantidad de ejercicios que incluye.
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
const formularioDias = document.getElementById("form-dias");
const inputDias = document.getElementById("dias");
const resultadoDias = document.getElementById("resultado-dias");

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

// Convertimos los datos guardados en instancias de la clase, incluidas las rutinas del TP8.
function convertirRutina(datos) {
    const base = catalogoRutinas.find(rutina => rutina.nombre === datos.nombre);
    const ejercicios = Number.isInteger(datos.cantidadEjercicios) && datos.cantidadEjercicios >= 1
        ? datos.cantidadEjercicios : (base ? base.cantidadEjercicios : 4);
    return new Rutina(datos.nombre, datos.duracionMinutos, datos.caloriasPorMinuto,
        datos.nivelDificultad, ejercicios, base ? base.esBase : false);
}

function guardarDatos() {
    localStorage.setItem("tp8MiPlan", JSON.stringify(miPlan));

}

function guardarDias(dias) {
    localStorage.setItem("tp8Dias", dias);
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

// FOS: filter devuelve el array filtrado; forEach crea las tarjetas del DOM.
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
    mostrarRecomendacion();
}

function actualizarTotales() {
    const minutos = miPlan.reduce((total, rutina) => total + rutina.duracionMinutos, 0);
    const calorias = miPlan.reduce((total, rutina) => total + rutina.calcularCalorias(), 0);
    const subtotal = miPlan.reduce((total, rutina) => total + rutina.calcularPrecio(), 0);
    const fullCompleto = nombresBase.every(nombre =>
        miPlan.some(rutina => rutina.nombre === nombre && rutina.esBase)
    );
    // Si hay Full, el descuento corresponde únicamente a las ocho rutinas base.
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

// Planificación orientativa: la persona elige sus días y puede reorganizar las actividades.
// La categoría interna "Principiante" se usa solo como aproximación didáctica
// de una actividad de baja intensidad; no es una evaluación clínica de esfuerzo.
const diasSemana = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"];
const diasSugeridos = {
    1: ["Miércoles"],
    2: ["Martes", "Viernes"],
    3: ["Lunes", "Miércoles", "Viernes"],
    4: ["Lunes", "Martes", "Jueves", "Sábado"],
    5: ["Lunes", "Martes", "Miércoles", "Viernes", "Sábado"],
    6: ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"],
    7: diasSemana
};
const botonGenerarSemana = document.getElementById("boton-generar-semana");
const botonDiasRecomendados = document.getElementById("boton-dias-recomendados");
const recomendacionSemana = document.getElementById("recomendacion-semana");
const contenedorSemana = document.getElementById("semana-generada");
const selectorDias = document.getElementById("selector-dias");
const ayudaDias = document.getElementById("ayuda-dias");
const ayudaMover = document.getElementById("ayuda-mover");
let semanaActual = [];

function diasElegidos() {
    return diasSemana.filter(nombre =>
        document.getElementById("dia-" + nombre).checked
    );
}

function borrarPropuesta() {
    semanaActual = [];
    contenedorSemana.innerHTML = "";
    ayudaMover.hidden = true;
}

function registrarDias() {
    // El TP7 solo almacena datos en memoria; TP9 y TP10 también usan localStorage.
    localStorage.setItem("tp8Dias", inputDias.value);
    localStorage.setItem("tp8DiasSemana", JSON.stringify(diasElegidos()));
}

function crearSelectorDias() {
    diasSemana.forEach(nombre => {
        const etiqueta = document.createElement("label");
        etiqueta.className = "opcion-dia";
        const casilla = document.createElement("input");
        casilla.type = "checkbox";
        casilla.id = "dia-" + nombre;
        casilla.value = nombre;
        etiqueta.appendChild(casilla);
        etiqueta.appendChild(document.createTextNode(nombre));
        selectorDias.appendChild(etiqueta);
        casilla.addEventListener("change", () => {
            const elegidos = diasElegidos();
            registrarDias();
            mostrarRecomendacion();
        });
    });
}

function capacidadDia(actividades) {
    const avanzadas = actividades.filter(rutina => rutina.nivelDificultad === "Avanzado").length;
    const bajaIntensidad = actividades.some(rutina => rutina.nivelDificultad === "Principiante");
    return avanzadas <= 2 &&
        (actividades.length <= 2 || (actividades.length === 3 && bajaIntensidad));
}

function distribuirActividades(nombresDias) {
    if (nombresDias.length < 1 || nombresDias.length > 7) {
        return null;
    }
    const dias = nombresDias.map(nombre => ({ nombre, actividades: [] }));
    const orden = [
        ...miPlan.filter(rutina => rutina.nivelDificultad === "Avanzado"),
        ...miPlan.filter(rutina => rutina.nivelDificultad === "Intermedio"),
        ...miPlan.filter(rutina => rutina.nivelDificultad === "Principiante")
    ];

    // Repartimos primero las actividades avanzadas y luego equilibramos el resto.
    // El algoritmo busca una distribución válida dentro de los días indicados.
    function ubicar(indice) {
        if (indice === orden.length) {
            return true;
        }
        const rutina = orden[indice];
        const disponibles = [...dias].sort((a, b) => a.actividades.length - b.actividades.length);
        let longitudAnterior = -1;
        for (const dia of disponibles) {
            // Evita repetir alternativas equivalentes cuando dos días están vacíos.
            if (dia.actividades.length === 0 && longitudAnterior === 0) {
                continue;
            }
            const propuesta = [...dia.actividades, rutina];
            if (capacidadDia(propuesta)) {
                dia.actividades.push(rutina);
                if (ubicar(indice + 1)) {
                    return true;
                }
                dia.actividades.pop();
            }
            longitudAnterior = dia.actividades.length;
        }
        return false;
    }
    return ubicar(0) ? dias : null;
}

function minimoDiasRecomendados() {
    for (let cantidad = 1; cantidad <= 7; cantidad++) {
        if (distribuirActividades(diasSugeridos[cantidad])) {
            return cantidad;
        }
    }
    return 0;
}

function mostrarRecomendacion() {
    borrarPropuesta();
    const minimo = miPlan.length > 0 ? minimoDiasRecomendados() : 0;
    const seleccionados = diasElegidos();
    const cantidad = inputDias.value === "" ? 0 : Number(inputDias.value);
    botonDiasRecomendados.hidden = true;
    ayudaDias.textContent = `Días marcados: ${seleccionados.length} de ${cantidad || 0}. ${seleccionados.join(", ") || "Elegí los días que te convengan"}.`;

    if (miPlan.length === 0) {
        recomendacionSemana.textContent = "Primero elegí las actividades que querés incluir en tu semana.";
    } else if (minimo === 0) {
        recomendacionSemana.textContent = "La cantidad de actividades supera los límites de esta planificación semanal. Quitá algunas para generar una propuesta.";
    } else {
        recomendacionSemana.textContent = `Para tus ${miPlan.length} actividades, te recomiendo al menos ${minimo} ${minimo === 1 ? "día" : "días"} por semana. Máximo 2 actividades por día, o 3 si alguna de ellas es de baja intensidad. Evitamos juntar más de 2 actividades de alto impacto el mismo día.`;
        if (cantidad < minimo) {
            botonDiasRecomendados.hidden = false;
        }
    }
}

function mostrarSemana() {
    contenedorSemana.innerHTML = "";
    ayudaMover.hidden = semanaActual.length === 0;
    semanaActual.forEach(dia => {
        const tarjeta = document.createElement("article");
        tarjeta.className = "tarjeta-dia";
        const titulo = document.createElement("h3");
        titulo.textContent = dia.nombre;
        tarjeta.appendChild(titulo);
        if (dia.actividades.length === 0) {
            const descanso = document.createElement("p");
            descanso.className = "nota";
            descanso.textContent = "Sin actividades asignadas";
            tarjeta.appendChild(descanso);
        }
        dia.actividades.forEach(rutina => {
            const actividad = document.createElement("div");
            actividad.className = "actividad-movible";
            const detalle = document.createElement("p");
            detalle.textContent = `${rutina.nombre} · ${rutina.duracionMinutos} min`;
            actividad.appendChild(detalle);
            const etiqueta = document.createElement("label");
            etiqueta.textContent = "Mover a";
            const selector = document.createElement("select");
            selector.setAttribute("aria-label", "Mover " + rutina.nombre + " a otro día");
            semanaActual.forEach(destino => {
                const opcion = document.createElement("option");
                opcion.value = destino.nombre;
                opcion.textContent = destino.nombre;
                selector.appendChild(opcion);
            });
            selector.value = dia.nombre;
            selector.addEventListener("change", () => {
                const destino = semanaActual.find(d => d.nombre === selector.value);
                const nuevaDistribucion = [...destino.actividades, rutina];
                if (capacidadDia(nuevaDistribucion)) {
                    dia.actividades.splice(dia.actividades.indexOf(rutina), 1);
                    destino.actividades.push(rutina);
                    mostrarSemana();
                    mostrarMensaje(`Moviste ${rutina.nombre} al ${destino.nombre.toLowerCase()}.`, false);
                } else {
                    selector.value = dia.nombre;
                    mostrarMensaje("No se puede mover: máximo 2 por día, o 3 si hay una de baja intensidad; no pueden juntarse más de 2 actividades de alto impacto.", true);
                }
            });
            etiqueta.appendChild(selector);
            actividad.appendChild(etiqueta);
            tarjeta.appendChild(actividad);
        });
        contenedorSemana.appendChild(tarjeta);
    });
}

botonGenerarSemana.addEventListener("click", () => {
    const cantidad = Number(inputDias.value);
    const elegidos = diasElegidos();
    const minimo = minimoDiasRecomendados();
    if (miPlan.length === 0) {
        mostrarMensaje("Elegí al menos una actividad del catálogo.", true);
    } else if (inputDias.value === "" || !Number.isInteger(cantidad) || cantidad < 1 || cantidad > 7) {
        mostrarMensaje("Indicá entre 1 y 7 días para generar la semana.", true);
    } else if (elegidos.length !== cantidad) {
        mostrarMensaje(`Elegiste ${cantidad} día(s), pero marcaste ${elegidos.length}. Seleccioná exactamente ${cantidad} días de la semana.`, true);
    } else if (minimo === 0) {
        mostrarMensaje("Hay demasiadas actividades para organizarlas con estos límites.", true);
    } else if (cantidad < minimo) {
        botonDiasRecomendados.hidden = false;
        mostrarMensaje(`Para tus actividades te recomiendo al menos ${minimo} días. Podés modificar el número y elegir los días que te convengan.`, true);
    } else {
        const distribucion = distribuirActividades(elegidos);
        if (distribucion) {
            semanaActual = distribucion;
            mostrarSemana();
            mostrarMensaje("Generamos tu propuesta usando solamente los días que elegiste. Podés mover las actividades.", false);
        } else {
            mostrarMensaje("No encontramos una distribución para esos días con las reglas establecidas. Probá sumar un día.", true);
        }
    }
});

botonDiasRecomendados.addEventListener("click", () => {
    const minimo = minimoDiasRecomendados();
    if (minimo > 0) {
        inputDias.value = minimo;
        diasSemana.forEach(nombre => {
            document.getElementById("dia-" + nombre).checked = false;
        });
        registrarDias();
        mostrarDias(minimo);
        mostrarRecomendacion();
        mostrarMensaje(`Te recomiendo ${minimo} días. Ahora elegí cuáles días de la semana tenés disponibles.`, false);
    }
});

inputDias.addEventListener("input", () => {
    registrarDias();
    mostrarRecomendacion();
});

function mostrarDias(dias) {
    switch (dias) {
        case 0:
            resultadoDias.textContent = "Esta semana elegiste descansar.";
            break;
        case 1:
        case 2:
            resultadoDias.textContent = "Planificaste menos de 3 días de entrenamiento.";
            break;
        default:
            resultadoDias.textContent = `Planificaste ${dias} días de entrenamiento.`;
    }
}

formularioDias.addEventListener("submit", evento => {
    evento.preventDefault();
    const dias = Number(inputDias.value);
    if (inputDias.value === "" || !Number.isInteger(dias) || dias < 1 || dias > 7) {
        resultadoDias.textContent = "Ingresá un número entero entre 1 y 7.";
    } else {
        registrarDias();
        mostrarDias(dias);
        mostrarRecomendacion();
        if (dias !== diasElegidos().length) {
            mostrarMensaje("Marcá exactamente " + dias + " días concretos para continuar.", true);
        } else if (miPlan.length === 0) {
            mostrarMensaje("Antes de continuar, elegí al menos una actividad del catálogo.", true);
        } else {
            document.getElementById("paso-4").scrollIntoView({ behavior: "smooth", block: "start" });
            mostrarMensaje("Días confirmados. Continuá en el paso 4 para generar tu semana.", false);
        }
    }
});

crearSelectorDias();
inputBusqueda.addEventListener("input", mostrarRutinas);
selectNivel.addEventListener("change", mostrarRutinas);

function prepararRutinas(datos) {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            if (Array.isArray(datos) && datos.length > 0) {
                resolve(datos);
            } else {
                reject(new Error("El archivo no contiene una lista válida de actividades."));
            }
        }, 800);
    });
}

async function cargarCatalogo(simularError) {
    if (!cargandoCatalogo) {
        cargandoCatalogo = true;
        botonRecargar.disabled = true;
        botonError.disabled = true;
        botonFull.disabled = true;
        estadoCarga.className = "estado-carga";
        estadoCarga.textContent = "Cargando catálogo desde rutinas.json...";

        try {
            const ruta = simularError ? "./data/no-existe.json" : "./data/rutinas.json";
            const respuesta = await fetch(ruta);
            if (!respuesta.ok) {
                throw new Error("Error HTTP " + respuesta.status);
            }
            const datosJSON = await respuesta.json();
            const datos = await prepararRutinas(datosJSON);
            // El JSON es la fuente de verdad de las ocho actividades iniciales.
            const iniciales = datos.map(datosRutina => new Rutina(datosRutina.nombre,
                datosRutina.duracionMinutos, datosRutina.caloriasPorMinuto,
                datosRutina.nivelDificultad, datosRutina.cantidadEjercicios, true));

            // En esta versión el catálogo proviene siempre del JSON del TP10.
            catalogoRutinas.splice(0, catalogoRutinas.length, ...iniciales);
            catalogoCargado = true;

            // Restauramos el plan una única vez después de cargar el catálogo base.
            if (!planRecuperado) {
                const guardado = JSON.parse(localStorage.getItem("tp8MiPlan") ?? "[]");
                if (!Array.isArray(guardado)) {
                    throw new Error("El plan guardado no es válido.");
                }
                guardado.forEach(datosRutina => {
                    const existe = miPlan.some(rutina => rutina.nombre.toLowerCase() === datosRutina.nombre.toLowerCase());
                    const disponible = catalogoRutinas.some(rutina => rutina.nombre === datosRutina.nombre);
                    if (!existe && disponible) {
                        miPlan.push(convertirRutina(datosRutina));
                    }
                });
                planRecuperado = true;
            }
            mostrarRutinas();
            mostrarPlan();
            estadoCarga.textContent = catalogoRutinas.length + " rutinas cargadas correctamente.";
            mostrarMensaje("Catálogo cargado correctamente.", false);
        } catch (error) {
            estadoCarga.className = "estado-carga error";
            estadoCarga.textContent = "No se pudo cargar el catálogo. Revisá la conexión y usá Volver a cargar.";
            mostrarMensaje("No se pudo cargar el catálogo: " + error.message, true);
        } finally {
            cargandoCatalogo = false;
            botonRecargar.disabled = false;
            botonError.disabled = false;
            botonFull.disabled = !catalogoCargado;
        }
    }
}

let planRecuperado = false;
botonRecargar.addEventListener("click", () => cargarCatalogo(false));
botonError.addEventListener("click", () => cargarCatalogo(true));
// Refrescar comienza una planificación nueva y evita restaurar el plan anterior.
document.getElementById("boton-refrescar").addEventListener("click", () => {
    localStorage.removeItem("tp8MiPlan");
    localStorage.removeItem("tp8Dias");
    localStorage.removeItem("tp8DiasSemana");
    localStorage.removeItem("tp8Catalogo");
    window.location.reload();
});


const diasGuardados = localStorage.getItem("tp8Dias");
const nombresGuardados = JSON.parse(localStorage.getItem("tp8DiasSemana") ?? "[]");
if (diasGuardados !== null) {
    inputDias.value = diasGuardados;
    mostrarDias(Number(diasGuardados));
}
if (Array.isArray(nombresGuardados)) {
    nombresGuardados.filter(nombre => diasSemana.includes(nombre)).forEach(nombre => {
        document.getElementById("dia-" + nombre).checked = true;
    });
}

setTimeout(() => {
    consejo.textContent = "Consejo: combiná actividades y reservá días para descansar.";
}, 2500);

botonFull.disabled = true;
mostrarPlan();
cargarCatalogo(false);
