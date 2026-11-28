/**
 * Proyecto ABPr: Optimización de la Distribución de Agua por Cisternas en Barrios de Loja
 * Módulo de Heaps (MinHeap / MaxHeap) + Congelamiento de Código (Code Freeze)
 */

const { performance } = require("perf_hooks");

// 1. CONGELAMIENTO DE CÓDIGO (CODE FREEZE) Y AUDITORÍA DE INTEGRIDAD

const CODE_FREEZE = Object.freeze({
  activo: true,
  etapa: "U2-CODE-FREEZE-HEAPS",
  fechaCongelamiento: "2026-11-27",
  commitBaseAvance1: "88ad646",
  commitBaseAvance2: "fef24e7dfcbe147bdc883d0d3a8bfb4229de9341",
  reglas: Object.freeze([
    "No modificar reglas de comparación multicriterio ni contratos de TDA tras el congelamiento.",
    "Validar precondiciones de ordenamiento antes de ejecutar búsqueda binaria O(log n).",
    "Registrar entradas, salidas esperadas, métricas (ms y heapUsed) y casos borde."
  ])
});

function verificarEstadoCodeFreeze(operacion) {
  if (CODE_FREEZE.activo) {
    return {
      bloqueadoParaMutacion: true,
      modo: "SOLO_LECTURA_Y_PRUEBAS_AUDITADAS",
      operacion,
      etapa: CODE_FREEZE.etapa
    };
  }
  return {
    bloqueadoParaMutacion: false,
    modo: "DESARROLLO_ACTIVO",
    operacion
  };
}

// 2. ORDENAMIENTO LOGARÍTMICO: QUICKSORT MULTICRITERIO (AVANCE 1)

function compararCisternas(a, b) {
  if (b.capacidadLitros !== a.capacidadLitros) {
    return b.capacidadLitros - a.capacidadLitros; // Descendente: mayor capacidad primero
  }
  if (a.prioridad !== b.prioridad) {
    return a.prioridad - b.prioridad; // Ascendente: 1 = mayor urgencia
  }
  return a.id.localeCompare(b.id); // Ascendente alfanumérico
}

function quickSortCisternas(arr, low = 0, high = arr.length - 1) {
  if (!Array.isArray(arr) || arr.length <= 1) return arr;
  if (low < high) {
    const pi = particionarCisternas(arr, low, high);
    quickSortCisternas(arr, low, pi - 1);
    quickSortCisternas(arr, pi + 1, high);
  }
  return arr;
}

function particionarCisternas(arr, low, high) {
  const pivot = arr[high];
  let i = low - 1;
  for (let j = low; j < high; j++) {
    if (compararCisternas(arr[j], pivot) < 0) {
      i++;
      const temp = arr[i];
      arr[i] = arr[j];
      arr[j] = temp;
    }
  }
  const temp = arr[i + 1];
  arr[i + 1] = arr[high];
  arr[high] = temp;
  return i + 1;
}

// 3. ALGORITMOS DE BÚSQUEDA: SECUENCIAL O(n) vs. BINARIA O(log n) (AVANCE 2)

function busquedaSecuencialPorId(arr, objetivoId) {
  let comparaciones = 0;
  for (let i = 0; i < arr.length; i++) {
    comparaciones++;
    if (arr[i].id === objetivoId) {
      return { encontrado: true, indice: i, registro: arr[i], comparaciones };
    }
  }
  return { encontrado: false, indice: -1, registro: null, comparaciones };
}

function busquedaBinariaPorIdOrdenado(arrOrdenadoPorId, objetivoId) {
  let comparaciones = 0;
  let izq = 0;
  let der = arrOrdenadoPorId.length - 1;

  while (izq <= der) {
    const medio = izq + Math.floor((der - izq) / 2);
    comparaciones++;
    const cmp = arrOrdenadoPorId[medio].id.localeCompare(objetivoId);

    if (cmp === 0) {
      return { encontrado: true, indice: medio, registro: arrOrdenadoPorId[medio], comparaciones };
    }
    if (cmp < 0) {
      izq = medio + 1;
    } else {
      der = medio - 1;
    }
  }
  return { encontrado: false, indice: -1, registro: null, comparaciones };
}

function quickSortPorIdAsc(arr, low = 0, high = arr.length - 1) {
  if (!Array.isArray(arr) || arr.length <= 1) return arr;
  if (low < high) {
    const pivot = arr[high].id;
    let i = low - 1;
    for (let j = low; j < high; j++) {
      if (arr[j].id.localeCompare(pivot) < 0) {
        i++;
        const tmp = arr[i];
        arr[i] = arr[j];
        arr[j] = tmp;
      }
    }
    const tmp = arr[i + 1];
    arr[i + 1] = arr[high];
    arr[high] = tmp;
    quickSortPorIdAsc(arr, low, i);
    quickSortPorIdAsc(arr, i + 2, high);
  }
  return arr;
}

// 4. MÓDULO DE HEAPS DESDE CERO (MaxHeap y MinHeap)

class HeapBinario {
  /**
   * @param {Function} esMayorPrioridad - devuelve true si elementoA debe ir antes que elementoB
   */
  constructor(esMayorPrioridad) {
    this.heap = [];
    this.esMayorPrioridad = esMayorPrioridad;
    this.comparaciones = 0;
  }

  size() {
    return this.heap.length;
  }

  peek() {
    return this.heap.length > 0 ? this.heap[0] : null;
  }

  push(item) {
    this.heap.push(item);
    this._siftUp(this.heap.length - 1);
  }

  pop() {
    if (this.heap.length === 0) return null;
    const raiz = this.heap[0];
    const ultimo = this.heap.pop();
    if (this.heap.length > 0) {
      this.heap[0] = ultimo;
      this._siftDown(0);
    }
    return raiz;
  }

  _swap(i, j) {
    const tmp = this.heap[i];
    this.heap[i] = this.heap[j];
    this.heap[j] = tmp;
  }

  _siftUp(idx) {
    let actual = idx;
    while (actual > 0) {
      const padre = Math.floor((actual - 1) / 2);
      this.comparaciones++;
      if (this.esMayorPrioridad(this.heap[actual], this.heap[padre])) {
        this._swap(actual, padre);
        actual = padre;
      } else {
        break;
      }
    }
  }

  _siftDown(idx) {
    let actual = idx;
    const n = this.heap.length;
    while (true) {
      let candidato = actual;
      const izq = 2 * actual + 1;
      const der = 2 * actual + 2;

      if (izq < n) {
        this.comparaciones++;
        if (this.esMayorPrioridad(this.heap[izq], this.heap[candidato])) {
          candidato = izq;
        }
      }
      if (der < n) {
        this.comparaciones++;
        if (this.esMayorPrioridad(this.heap[der], this.heap[candidato])) {
          candidato = der;
        }
      }
      if (candidato !== actual) {
        this._swap(actual, candidato);
        actual = candidato;
      } else {
        break;
      }
    }
  }
}

// 5. DATASET EN MEMORIA BASADO EN PROYECTO ABPr (CISTERNAS, FUENTES Y BARRIOS)

function crearDatasetLoja() {
  const fuentesAbastecimiento = [
    { id: "FUE-01", nombre: "Planta El Carmen", caudalDisponibleLitros: 45000, estado: "operativa" },
    { id: "FUE-02", nombre: "Captación Zamora Huayco", caudalDisponibleLitros: 28000, estado: "operativa" },
    { id: "FUE-03", nombre: "Tanque Reserva Vilcabamba-Norte", caudalDisponibleLitros: 12000, estado: "restriccion" }
  ];

  const cisternas = [
    { id: "CIS-004", capacidadLitros: 8000, estado: "disponible", prioridad: 2, zona: "El Valle", ruta: "FUE-01 -> El Valle" },
    { id: "CIS-001", capacidadLitros: 5000, estado: "disponible", prioridad: 1, zona: "Centro", ruta: "FUE-01 -> Centro" },
    { id: "CIS-006", capacidadLitros: 10000, estado: "disponible", prioridad: 1, zona: "Carigán", ruta: "FUE-02 -> Carigán" },
    { id: "CIS-002", capacidadLitros: 3000, estado: "mantenimiento", prioridad: 3, zona: "Punzara", ruta: "FUE-02 -> Punzara" },
    { id: "CIS-003", capacidadLitros: 5000, estado: "disponible", prioridad: 2, zona: "Belén", ruta: "FUE-01 -> Belén" },
    { id: "CIS-005", capacidadLitros: 3000, estado: "disponible", prioridad: 1, zona: "Tierras Coloradas", ruta: "FUE-03 -> Tierras Coloradas" }
  ];

  const solicitudesBarrios = [
    { id: "SOL-101", barrio: "Carigán", demandaLitros: 9500, urgencia: 1, estado: "pendiente" },
    { id: "SOL-102", barrio: "Punzara", demandaLitros: 4000, urgencia: 2, estado: "pendiente" },
    { id: "SOL-103", barrio: "Tierras Coloradas", demandaLitros: 3000, urgencia: 1, estado: "pendiente" },
    { id: "SOL-104", barrio: "El Valle", demandaLitros: 7500, urgencia: 3, estado: "pendiente" },
    { id: "SOL-105", barrio: "Belén", demandaLitros: 5000, urgencia: 2, estado: "pendiente" }
  ];

  return { fuentesAbastecimiento, cisternas, solicitudesBarrios };
}

// 6. CASOS DE PRUEBA Y REPORTE COMPACTO

function imprimirReporteCompacto(reporteCasos) {
  console.log("\n=== DETALLE POR CASO DE PRUEBA ===");
  for (const item of reporteCasos) {
    console.log(`\nCaso: ${item.caso}`);
    console.log(`Estructura / Algoritmo: ${item.estructuraAlgoritmo}`);
    console.log(`Entrada: ${item.entradaResumen}`);
  }

  const tablaCompacta = reporteCasos.map((item) => ({
    id: item.caso.split(":")[0],
    salidaEsperada: item.salidaEsperada,
    salidaObtenida: item.salidaObtenida,
    tiempoMs: item.tiempoMs,
    deltaHeapBytes: item.deltaHeapBytes,
    heapUsedBytes: item.heapUsedBytes,
    estado: item.estado
  }));

  console.log("\n=== RESULTADOS Y MÉTRICAS ===");
  console.table(tablaCompacta);
}

function ejecutarCasosDePrueba() {
  const { fuentesAbastecimiento, cisternas, solicitudesBarrios } = crearDatasetLoja();
  const reporteCasos = [];

  console.log("=== ESTADO DE CONGELAMIENTO DE CÓDIGO (CODE FREEZE) ===");
  console.log(verificarEstadoCodeFreeze("Ejecucion_Suite_Pruebas_U2"));

  // CASO 1: Ordenamiento QuickSort multicriterio sobre cisternas de Loja

  {
    const entrada = cisternas.map((c) => ({ ...c }));
    const salidaEsperadaOrdenIds = ["CIS-006", "CIS-004", "CIS-001", "CIS-003", "CIS-005", "CIS-002"];

    const memAntes = process.memoryUsage().heapUsed;
    const t0 = performance.now();
    const ordenado = quickSortCisternas([...entrada]);
    const t1 = performance.now();
    const memDespues = process.memoryUsage().heapUsed;

    const idsObtenidos = ordenado.map((x) => x.id);
    const paso = JSON.stringify(idsObtenidos) === JSON.stringify(salidaEsperadaOrdenIds);

    reporteCasos.push({
      caso: "CP-01: QuickSort Multicriterio Cisternas",
      estructuraAlgoritmo: "QuickSort O(n log n) prom / O(n^2) peor",
      entradaResumen: `${entrada.length} cisternas (capacidad desc, prioridad asc, id asc)`,
      salidaEsperada: salidaEsperadaOrdenIds.join(" -> "),
      salidaObtenida: idsObtenidos.join(" -> "),
      tiempoMs: Number((t1 - t0).toFixed(6)),
      deltaHeapBytes: memDespues - memAntes,
      heapUsedBytes: memDespues,
      estado: paso ? "PASS" : "FAIL"
    });
  }

  // CASO 2: MaxHeap para despacho inmediato de cisterna con mayor capacidad/urgencia

  {
    const maxHeapCisternas = new HeapBinario((a, b) => {
      if (a.capacidadLitros !== b.capacidadLitros) return a.capacidadLitros > b.capacidadLitros; // Mayor capacidad primero
      if (a.prioridad !== b.prioridad) return a.prioridad < b.prioridad; // Menor número = mayor urgencia
      return a.id.localeCompare(b.id) < 0;
    });

    const memAntes = process.memoryUsage().heapUsed;
    const t0 = performance.now();
    for (const c of cisternas) {
      if (c.estado === "disponible") maxHeapCisternas.push(c);
    }
    const cisternaDespachoInmediato = maxHeapCisternas.pop();
    const t1 = performance.now();
    const memDespues = process.memoryUsage().heapUsed;

    const esperadoId = "CIS-006";
    const paso = cisternaDespachoInmediato && cisternaDespachoInmediato.id === esperadoId;

    reporteCasos.push({
      caso: "CP-02: MaxHeap Despacho Prioritario Cisterna",
      estructuraAlgoritmo: "MaxHeap O(log n) push/pop, O(1) peek",
      entradaResumen: `${cisternas.length} cisternas (filtra disponibles)`,
      salidaEsperada: `Despachar ${esperadoId} (10000L, prio 1)`,
      salidaObtenida: `${cisternaDespachoInmediato.id} (${cisternaDespachoInmediato.capacidadLitros}L, prio ${cisternaDespachoInmediato.prioridad})`,
      tiempoMs: Number((t1 - t0).toFixed(6)),
      deltaHeapBytes: memDespues - memAntes,
      heapUsedBytes: memDespues,
      estado: paso ? "PASS" : "FAIL"
    });
  }

  // CASO 3: MinHeap para atender primero solicitudes de barrios más urgentes

  {
    const minHeapSolicitudes = new HeapBinario((a, b) => {
      if (a.urgencia !== b.urgencia) return a.urgencia < b.urgencia; // Menor número = mayor urgencia
      return a.demandaLitros > b.demandaLitros; // Desempate por mayor demanda en litros
    });

    const memAntes = process.memoryUsage().heapUsed;
    const t0 = performance.now();
    for (const sol of solicitudesBarrios) {
      minHeapSolicitudes.push(sol);
    }
    const primeraAtendida = minHeapSolicitudes.pop();
    const t1 = performance.now();
    const memDespues = process.memoryUsage().heapUsed;

    const esperadoSolId = "SOL-101";
    const paso = primeraAtendida && primeraAtendida.id === esperadoSolId;

    reporteCasos.push({
      caso: "CP-03: MinHeap Solicitudes Urgentes Barrios",
      estructuraAlgoritmo: "MinHeap O(log n) push/pop, O(1) peek",
      entradaResumen: `${solicitudesBarrios.length} solicitudes barriales`,
      salidaEsperada: `Atender ${esperadoSolId} (Carigán, urg 1, 9500L)`,
      salidaObtenida: `${primeraAtendida.id} (${primeraAtendida.barrio}, urg ${primeraAtendida.urgencia}, ${primeraAtendida.demandaLitros}L)`,
      tiempoMs: Number((t1 - t0).toFixed(6)),
      deltaHeapBytes: memDespues - memAntes,
      heapUsedBytes: memDespues,
      estado: paso ? "PASS" : "FAIL"
    });
  }

  // CASO 4: Búsqueda Secuencial O(n) vs. Búsqueda Binaria O(log n) por ID

  {
    const objetivoId = "CIS-005";
    const memAntes = process.memoryUsage().heapUsed;
    const t0 = performance.now();

    const resSeq = busquedaSecuencialPorId(cisternas, objetivoId);
    const ordenadasPorId = quickSortPorIdAsc(cisternas.map((x) => ({ ...x })));
    const resBin = busquedaBinariaPorIdOrdenado(ordenadasPorId, objetivoId);

    const t1 = performance.now();
    const memDespues = process.memoryUsage().heapUsed;

    const paso = resSeq.encontrado && resBin.encontrado && resBin.comparaciones <= resSeq.comparaciones;

    reporteCasos.push({
      caso: "CP-04: Búsqueda O(n) vs O(log n) en Cisternas",
      estructuraAlgoritmo: "Secuencial O(n) vs Binaria O(log n)",
      entradaResumen: `Buscar '${objetivoId}' en ${cisternas.length} cisternas`,
      salidaEsperada: `Encontrado (Binaria <= Secuencial comps)`,
      salidaObtenida: `Seq=${resSeq.comparaciones} comps, Bin=${resBin.comparaciones} comps`,
      tiempoMs: Number((t1 - t0).toFixed(6)),
      deltaHeapBytes: memDespues - memAntes,
      heapUsedBytes: memDespues,
      estado: paso ? "PASS" : "FAIL"
    });
  }

  // CASO BORDE 5: Arreglo vacío [], elemento inexistente y Heap vacío

  {
    const memAntes = process.memoryUsage().heapUsed;
    const t0 = performance.now();

    const vacioOrdenado = quickSortCisternas([]);
    const noExisteSeq = busquedaSecuencialPorId(cisternas, "CIS-999");
    const noExisteBin = busquedaBinariaPorIdOrdenado(quickSortPorIdAsc([...cisternas]), "CIS-999");
    const heapVacio = new HeapBinario((a, b) => a - b);
    const popVacio = heapVacio.pop();
    const peekVacio = heapVacio.peek();

    const t1 = performance.now();
    const memDespues = process.memoryUsage().heapUsed;

    const paso =
      Array.isArray(vacioOrdenado) &&
      vacioOrdenado.length === 0 &&
      noExisteSeq.indice === -1 &&
      noExisteBin.indice === -1 &&
      popVacio === null &&
      peekVacio === null;

    reporteCasos.push({
      caso: "CP-05 (Borde): Vacío [], ID Inexistente y Heap Vacío",
      estructuraAlgoritmo: "Validación de casos límite O(1)/O(log n)",
      entradaResumen: `[], 'CIS-999', Heap(0), fuentes=${fuentesAbastecimiento.length}`,
      salidaEsperada: `[] y null / -1 sin excepciones`,
      salidaObtenida: `len=${vacioOrdenado.length}, idxSeq=${noExisteSeq.indice}, idxBin=${noExisteBin.indice}, pop=${popVacio}`,
      tiempoMs: Number((t1 - t0).toFixed(6)),
      deltaHeapBytes: memDespues - memAntes,
      heapUsedBytes: memDespues,
      estado: paso ? "PASS" : "FAIL"
    });
  }


  // CASO BORDE 6: Registros con empates idénticos en todos los criterios

  {
    const empatados = [
      { id: "CIS-010", capacidadLitros: 5000, estado: "disponible", prioridad: 1, zona: "Centro" },
      { id: "CIS-007", capacidadLitros: 5000, estado: "disponible", prioridad: 1, zona: "Centro" },
      { id: "CIS-009", capacidadLitros: 5000, estado: "disponible", prioridad: 1, zona: "Centro" }
    ];

    const memAntes = process.memoryUsage().heapUsed;
    const t0 = performance.now();
    const resEmpates = quickSortCisternas([...empatados]);
    const t1 = performance.now();
    const memDespues = process.memoryUsage().heapUsed;

    const ordenIds = resEmpates.map((r) => r.id);
    const esperadoIds = ["CIS-007", "CIS-009", "CIS-010"];
    const paso = JSON.stringify(ordenIds) === JSON.stringify(esperadoIds);

    reporteCasos.push({
      caso: "CP-06 (Borde): Empate en Capacidad y Prioridad",
      estructuraAlgoritmo: "QuickSort desempate lexicográfico por ID",
      entradaResumen: `${empatados.length} cisternas idénticas en 5000L y prio 1`,
      salidaEsperada: esperadoIds.join(" -> "),
      salidaObtenida: ordenIds.join(" -> "),
      tiempoMs: Number((t1 - t0).toFixed(6)),
      deltaHeapBytes: memDespues - memAntes,
      heapUsedBytes: memDespues,
      estado: paso ? "PASS" : "FAIL"
    });
  }

  imprimirReporteCompacto(reporteCasos);
}

ejecutarCasosDePrueba();