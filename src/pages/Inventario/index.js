import React, { useContext, useEffect, useMemo, useState } from "react";
import { findRecords, actualizarRecords } from "../../services/biT461Service";
import TableInventario from "../../components/TableInventario";
import AuthContext from "../../context/authContext";
import { useNavigate } from "react-router-dom";
import { GrUpdate } from "react-icons/gr";
import "bootstrap-icons/font/bootstrap-icons.css";
import * as FaIcons from "react-icons/fa";
import { saveAs } from "file-saver";
import Swal from "sweetalert2";
import * as XLSX from "xlsx";
import './styles.css'

const Inventario = () => {
  const { user, setUser } = useContext(AuthContext);
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const [busqueda, setBusqueda] = useState("");
  const [bodega, setBodega] = useState("TODAS");
  const [actualizandoExistencias, setActualizandoExistencias] = useState(false);
  const [filtroEntrada, setFiltroEntrada] = useState("");
  const [filtroSalida, setFiltroSalida] = useState("");
  const [filtroCobertura, setFiltroCobertura] = useState("");
  const [orden, setOrden] = useState({
    columna: "codigo",
    direccion: "asc"
  });

  // Paginación
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(50);

  //cambiar orden asc o desc
  const cambiarOrden = (columna) => {
    setOrden((prev) => ({
        columna,
        direccion:
            prev.columna === columna && prev.direccion === "asc"
                ? "desc"
                : "asc"
    }));

    setPage(1);
  };

  // Cargar información
  useEffect(() => {
    let activo = true;

    const cargarInventario = async () => {
      Swal.fire({
        title: "Cargando",
        text: "Por favor, espera mientras carga la información...",
        allowOutsideClick: false,
        showConfirmButton: false,
        didOpen: () => Swal.showLoading()
      });

      try {
        const { data } = await findRecords();

        if (activo) {
          if(user.role === 'admin'){
            const info = Array.from(data)
            const result = 
              info.filter((item)=>
                item.cantExistencia !== 0 /* && item.bodega !== '00181' &&
                item.bodega !== '00182' && item.bodega !== '00130' &&
                item.bodega !== '00131' && item.bodega !== '00132' &&
                item.bodega !== '00186' && item.bodega !== '00102' &&
                item.bodega !== '00103' && item.bodega !== '00108' &&
                item.bodega !== '00113' && item.bodega !== '00119' &&
                item.bodega !== '00121' && item.bodega !== '00123' &&
                item.bodega !== '00124' && item.bodega !== '00125' &&
                item.bodega !== '00116' && item.bodega !== '00117' &&
                item.bodega !== '00115' && item.bodega !== '00111' &&
                item.bodega !== '00183' && item.bodega !== '00128' */
              )
            setData(result || []);
          }else if(user.role === 'agencia' && (user.co !== '' || user.co !== null)){
            const form = Array.from(data)
            const result = form.filter((item)=>String(item.bodega).substring(0, 3) === user.co)
            const depura = 
              result.filter((item)=>
                item.cantExistencia !== 0 /* && item.bodega !== '00181' &&
                item.bodega !== '00182' && item.bodega !== '00130' &&
                item.bodega !== '00131' && item.bodega !== '00132' &&
                item.bodega !== '00186' && item.bodega !== '00102' &&
                item.bodega !== '00103' && item.bodega !== '00108' &&
                item.bodega !== '00113' && item.bodega !== '00119' &&
                item.bodega !== '00121' && item.bodega !== '00123' &&
                item.bodega !== '00124' && item.bodega !== '00125' &&
                item.bodega !== '00116' && item.bodega !== '00117' &&
                item.bodega !== '00115' && item.bodega !== '00111' &&
                item.bodega !== '00183' && item.bodega !== '00128' */
              )
            setData(depura || []);
          }else{
            Swal.fire({
              icon: 'warning',
              title: '¡ATENCION!',
              text:'No tienes acceso a ver esta sesión.',
              timer: 5000,
              showConfirmButton: false
            }).then(()=>{
              navigate('/inicio')
            })
          }
        }

      } catch (error) {
        console.error("Error cargando inventario:", error);

        if (activo) {
          Swal.fire({
            icon: "error",
            title: "Error",
            text: "No fue posible cargar la información del inventario."
          });
        }

      } finally {
        Swal.close();

        if (activo) {
          setLoading(false);
        }
      }
    };

    cargarInventario();

    return () => {
      activo = false;
      Swal.close();
    };
  }, []);

  // Obtener bodegas disponibles
  const bodegas = useMemo(() => {
    return [
      "TODAS",
      ...new Set(data.map(item => String(item.bodegaDescripcion)))
    ];
  }, [data]);

  // Filtrar información
  /* const filtrados = useMemo(() => {
    return data.filter(item => {
      const texto = busqueda.toLowerCase().trim();

      const coincideBusqueda =
        String(item.codigo || "").toLowerCase().includes(texto) ||
        String(item.descripcion || "").toLowerCase().includes(texto);

      const coincideBodega =
        bodega === "TODAS" ||
        String(item.bodega) === bodega;

      return coincideBusqueda && coincideBodega;
    });
  }, [data, busqueda, bodega]); */

  const clasificarUltimaEntrada = (fechaEntrada) => {
    if (!fechaEntrada) {
      return {
        texto: "SIN REGISTRO",
        clase: "bg-secondary"
      };
    }

    const fecha = new Date(fechaEntrada);
    const hoy = new Date();

    fecha.setHours(0, 0, 0, 0);
    hoy.setHours(0, 0, 0, 0);

    // Calcular diferencia en días
    const dias = Math.floor(
      (hoy.getTime() - fecha.getTime()) / (1000 * 60 * 60 * 24)
    );

    // Calcular meses calendario completos
    let meses =
      (hoy.getFullYear() - fecha.getFullYear()) * 12 +
      (hoy.getMonth() - fecha.getMonth());

    if (hoy.getDate() < fecha.getDate()) {
      meses--;
    }

    if (dias < 0) {
      return {
        texto: "FECHA FUTURA",
        clase: "bg-secondary"
      };
    }

    if (meses < 2) {
      return {
        texto: "ENTRADA RECIENTE",
        clase: "bg-success"
      };
    }

    if (meses < 4) {
      return {
        texto: "2-3 MESES",
        clase: "bg-info text-dark"
      };
    }

    if (meses <= 6) {
      return {
        texto: "4-6 MESES",
        clase: "bg-warning text-dark"
      };
    }

    return {
      texto: "+6 MESES",
      clase: "bg-danger"
    };
  };

  const clasificarUltimaSalida= (fechaSalida) => {
    if (!fechaSalida) {
      return {
        texto: "SIN REGISTRO",
        clase: "bg-secondary"
      };
    }

    const fecha = new Date(fechaSalida);
    const hoy = new Date();

    fecha.setHours(0, 0, 0, 0);
    hoy.setHours(0, 0, 0, 0);

    // Calcular diferencia en días
    const dias = Math.floor(
      (hoy.getTime() - fecha.getTime()) / (1000 * 60 * 60 * 24)
    );

    // Calcular meses calendario completos
    let meses =
      (hoy.getFullYear() - fecha.getFullYear()) * 12 +
      (hoy.getMonth() - fecha.getMonth());

    if (hoy.getDate() < fecha.getDate()) {
      meses--;
    }

    if (dias < 0) {
      return {
        texto: "FECHA FUTURA",
        clase: "bg-secondary"
      };
    }

    if (meses < 2) {
      return {
        texto: "ROTANDO",
        clase: "bg-success"
      };
    }

    if (meses < 4) {
      return {
        texto: "2-3 MESES SIN ROTAR",
        clase: "bg-info text-dark"
      };
    }

    if (meses <= 6) {
      return {
        texto: "4-6 MESES SIN ROTAR",
        clase: "bg-warning text-dark"
      };
    }

    return {
      texto: "+6 MESES SIN ROTAR",
      clase: "bg-danger"
    };
  };

  const clasificarAntiguedad = (input) => {
    if (!input) return "SIN_REGISTRO";

    const fecha = new Date(input);
    const hoy = new Date();

    fecha.setHours(0, 0, 0, 0);
    hoy.setHours(0, 0, 0, 0);

    // Calcular diferencia en días
    const dias = Math.floor(
      (hoy.getTime() - fecha.getTime()) / (1000 * 60 * 60 * 24)
    );

    // Calcular meses calendario completos
    let meses =
      (hoy.getFullYear() - fecha.getFullYear()) * 12 +
      (hoy.getMonth() - fecha.getMonth());

    if (hoy.getDate() < fecha.getDate()) {
      meses--;
    }

    if (meses < 0) return "FECHA_FUTURA";
    if (meses < 2) return "RECIENTE";
    if (meses < 4) return "2_3_MESES";
    if (meses <= 6) return "4_6_MESES";

    return "MAS_6_MESES";
  };

  const clasificarCobertura = (input) => {
    const dato = Number(input)
    if (dato < 0) return "INVENTARIO_NEGATIVO";
    if (dato < 1) return "MENOR_UN_MES";
    if (dato >= 1 && dato < 2) return "1_2_MESES_INV";
    if (dato >= 2 && dato < 3) return "2_3_MESES_INV";
    if (dato >= 4 && dato < 6) return "4_6_MESES_INV";
    if (dato >= 6 && dato < 12) return "6_MESES_1_AÑO_INV";
    if (dato >= 12 && dato < 24) return "1_2_AÑOS_INV";
  };

  // Calcular cobertura
  const calcularCobertura = (existencia, mediana) => {
    const stock = Number(existencia || 0);
    const consumo = Number(mediana || 0);

    if (consumo <= 0) {
      return null;
    }

    return stock / consumo;
  };

  // Formato cobertura
  const formatoCobertura = (existencia, mediana) => {
    const cobertura = calcularCobertura(existencia, mediana);

    if (cobertura === null) {
      return "Sin movimientos";
    }

    return `${cobertura.toLocaleString("es-CO", {
      minimumFractionDigits: 1,
      maximumFractionDigits: 1
    })} meses`;
  };

  //filtro de información 
  const filtrados = useMemo(() => {
      return data.filter((item) => {

          const coincideBusqueda =
              item.codigo?.toLowerCase().includes(busqueda.toLowerCase().trim()) ||
              item.descripcion?.toLowerCase().includes(busqueda.toLowerCase().trim());

          const coincideBodega =
              bodega === "TODAS" ||
              String(item.bodegaDescripcion) === bodega;

          const antiguedadEntrada = clasificarAntiguedad(item.fechaUltEntreda);
          const antiguedadSalida = clasificarAntiguedad(item.fechaUltSalida);

          const coincideEntrada =
              !filtroEntrada || antiguedadEntrada === filtroEntrada;

          const coincideSalida =
              !filtroSalida || antiguedadSalida === filtroSalida;

          const mediana = Number(item.medianaAnual || 0);
          const existencia = Number(item.cantExistencia || 0);

          const cobertura = mediana > 0
              ? existencia / mediana
              : null;

          const coincideCobertura =
              !filtroCobertura ||
              (filtroCobertura === "MENOR_UN_MES" && cobertura !== null && cobertura < 1) ||
              (filtroCobertura === "1_2_MESES_INV" && cobertura >= 1 && cobertura < 2) ||
              (filtroCobertura === "2_3_MESES_INV" && cobertura >= 2 && cobertura < 3) ||
              (filtroCobertura === "4_6_MESES_INV" && cobertura >= 4 && cobertura <= 6) ||
              (filtroCobertura === "6_MESES_1_AÑO_INV" && cobertura > 6 && cobertura <= 12) ||
              (filtroCobertura === "1_2_AÑOS_INV" && cobertura > 12 && cobertura <= 24) ||
              (filtroCobertura === "MAS_2_AÑO_INV" && cobertura > 24);

          return coincideBusqueda &&
              coincideBodega &&
              coincideEntrada &&
              coincideSalida &&
              coincideCobertura;
      });
  }, [data, busqueda, bodega, filtroEntrada, filtroSalida, filtroCobertura]);

  //orden de asc o desc en tabla
  const datosOrdenados = useMemo(() => {
    return [...filtrados].sort((a, b) => {
        let valorA;
        let valorB;

        switch (orden.columna) {
            case "codigo":
                valorA = String(a.codigo || "");
                valorB = String(b.codigo || "");
                break;

            case "descripcion":
                valorA = String(a.descripcion || "");
                valorB = String(b.descripcion || "");
                break;

            case "bodega":
                valorA = String(a.bodega || "");
                valorB = String(b.bodega || "");
                break;

            case "mediana":
                valorA = Number(a.medianaAnual || 0);
                valorB = Number(b.medianaAnual || 0);
                break;

            case "existencia":
                valorA = Number(a.cantExistencia || 0);
                valorB = Number(b.cantExistencia || 0);
                break;

            case "cobertura":
                valorA = calcularCobertura(
                    Number(a.cantExistencia || 0),
                    Number(a.medianaAnual || 0)
                );
                valorB = calcularCobertura(
                    Number(b.cantExistencia || 0),
                    Number(b.medianaAnual || 0)
                );

                // Los registros sin cobertura quedan al final
                if (valorA === null) return 1;
                if (valorB === null) return -1;
                break;

            default:
                return 0;
        }

        if (typeof valorA === "string") {
            return orden.direccion === "asc"
                ? valorA.localeCompare(valorB, "es", { numeric: true })
                : valorB.localeCompare(valorA, "es", { numeric: true });
        }

        return orden.direccion === "asc"
            ? valorA - valorB
            : valorB - valorA;
    });
  }, [filtrados, orden]);

  // Reiniciar página al cambiar filtros
  useEffect(() => {
    setPage(1);
  }, [busqueda, bodega, limit]);

  const productoMasAntiguo = useMemo(() => {
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);

    return filtrados
      .filter(item =>
        item.fechaUltSalida &&
        Number(item.cantExistencia || 0) > 0
      )
      .map(item => {
        const fechaSalida = new Date(item.fechaUltSalida);
        fechaSalida.setHours(0, 0, 0, 0);

        const dias = Math.floor(
          (hoy.getTime() - fechaSalida.getTime()) /
          (1000 * 60 * 60 * 24)
        );

        return {
          ...item,
          diasSinSalida: Math.max(0, dias)
        };
      })
      .sort((a, b) => b.diasSinSalida - a.diasSinSalida)[0] || null;

  }, [filtrados]);

  //logica para saber si es celular
  const [isMobile, setIsMobile] = useState(false);
  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth <= 900); // Establecer a true si la ventana es menor o igual a 768px
    };

    // Llama a handleResize al cargar y al cambiar el tamaño de la ventana
    window.addEventListener('resize', handleResize);
    handleResize(); // Llama a handleResize inicialmente para establecer el estado correcto

    // Elimina el event listener cuando el componente se desmonta
    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  // Indicadores generales
  const totalExistencia = filtrados.reduce(
    (total, item) => total + Number(item.cantExistencia || 0),
    0
  );

  const productosSinExistencia = filtrados.filter(
    item => Number(item.cantExistencia || 0) === 0
  ).length;

  const totalMediana = filtrados.reduce(
    (total, item) => total + Number(item.medianaAnual || 0),
    0
  );

  // Formato numérico
  const formato = valor =>
    Number(valor || 0).toLocaleString("es-CO", {
      maximumFractionDigits: 2
    });

  // Paginación
  const total = filtrados.length;
  const totalPages = Math.ceil(total / limit);

  const datosPaginados = useMemo(() => {
    const inicio = (page - 1) * limit;
    const fin = inicio + limit;

    return datosOrdenados.slice(inicio, fin);
  }, [datosOrdenados, page, limit]);

  const desde = total === 0 ? 0 : (page - 1) * limit + 1;
  const hasta = Math.min(page * limit, total);

  if (loading) {
    return null;
  }

  const handleActualizarExistencias = async () => {
    try {
      setActualizandoExistencias(true);

      Swal.fire({
        title: "Actualizando",
        text: "Por favor, espera mientras se actualiza la información...",
        allowOutsideClick: false,
        showConfirmButton: false,
        didOpen: () => Swal.showLoading()
      });

      await actualizarRecords();

      // Volver a consultar la caché actualizada
      const { data } = await findRecords();

      if(user.role === 'admin'){
        const info = Array.from(data)
        const result = 
          info.filter((item)=>
            item.cantExistencia !== 0 /* && item.bodega !== '00181' &&
            item.bodega !== '00182' && item.bodega !== '00130' &&
            item.bodega !== '00131' && item.bodega !== '00132' &&
            item.bodega !== '00186' && item.bodega !== '00102' &&
            item.bodega !== '00103' && item.bodega !== '00108' &&
            item.bodega !== '00113' && item.bodega !== '00119' &&
            item.bodega !== '00121' && item.bodega !== '00123' &&
            item.bodega !== '00124' && item.bodega !== '00125' &&
            item.bodega !== '00116' && item.bodega !== '00117' &&
            item.bodega !== '00115' && item.bodega !== '00111' &&
            item.bodega !== '00183' && item.bodega !== '00128' */
          )
        setData(result || []);
      }else if(user.role === 'agencia' && (user.co !== '' || user.co !== null)){
        const form = Array.from(data)
        const result = form.filter((item)=>String(item.bodega).substring(0, 3) === user.co)
        const depura = 
          result.filter((item)=>
            item.cantExistencia !== 0 /* && item.bodega !== '00181' &&
            item.bodega !== '00182' && item.bodega !== '00130' &&
            item.bodega !== '00131' && item.bodega !== '00132' &&
            item.bodega !== '00186' && item.bodega !== '00102' &&
            item.bodega !== '00103' && item.bodega !== '00108' &&
            item.bodega !== '00113' && item.bodega !== '00119' &&
            item.bodega !== '00121' && item.bodega !== '00123' &&
            item.bodega !== '00124' && item.bodega !== '00125' &&
            item.bodega !== '00116' && item.bodega !== '00117' &&
            item.bodega !== '00115' && item.bodega !== '00111' &&
            item.bodega !== '00183' && item.bodega !== '00128' */
          )
        setData(depura || []);
      }else{
        Swal.fire({
          icon: 'warning',
          title: '¡ATENCION!',
          text:'No tienes acceso a ver esta sesión.',
          timer: 5000,
          showConfirmButton: false
        }).then(()=>{
          navigate('/inicio')
        })
      }

      Swal.fire({
        icon: "success",
        title: "Actualización completada",
        text: "Las información fue actualizada correctamente.",
        confirmButtonText: "Aceptar"
      });

    } catch (error) {
      console.error("Error actualizando existencias:", error);

      Swal.fire({
        icon: "error",
        title: "Error",
        text: error.response?.data?.message ||
          "No fue posible actualizar las existencias."
      });

    } finally {
      setActualizandoExistencias(false);
    }
  };

  const iconoOrden = (columna) => {
    if (orden.columna !== columna) {
        return <i className="bi bi-arrow-down-up ms-1 text-muted"></i>;
    }

    return orden.direccion === "asc"
        ? <i className="bi bi-sort-up ms-1"></i>
        : <i className="bi bi-sort-down ms-1"></i>;
  };

  // Función para aplicar estilos a los títulos
  const applyStylesToHeaders = (worksheet, data) => {
    if (!data.length) return;

    const headers = Object.keys(data[0]);

    const range = XLSX.utils.decode_range(worksheet["!ref"]);

    // Estilos de encabezados
    for (let C = range.s.c; C <= range.e.c; ++C) {
      const cellAddress = XLSX.utils.encode_cell({ r: 0, c: C });

      if (!worksheet[cellAddress]) continue;

      worksheet[cellAddress].s = {
        font: {
          bold: true,
          color: { rgb: "FFFFFF" }
        },
        alignment: {
          horizontal: "center",
          vertical: "center"
        },
        fill: {
          fgColor: { rgb: "E10B17" }
        },
        border: {
          bottom: {
            style: "thin",
            color: { rgb: "B30000" }
          }
        }
      };
    }

    // Altura del encabezado
    worksheet["!rows"] = [{ hpt: 25 }];

    // Ancho dinámico de columnas
    worksheet["!cols"] = headers.map(key => {
      const maxContent = Math.max(
        key.length,
        ...data.map(row =>
          String(row[key] ?? "").length
        )
      );

      return {
        wch: Math.min(Math.max(maxContent + 3, 12), 45)
      };
    });

    // Congelar encabezados
    worksheet["!freeze"] = {
      xSplit: 0,
      ySplit: 1
    };

    // Filtros en encabezados
    worksheet["!autofilter"] = {
      ref: worksheet["!ref"]
    };
  };

  const handleDownload = (data) => {

    const filteredData = data.map(item => {

      const existencia = Number(item.cantExistencia || 0);
      const mediana = Number(item.medianaAnual || 0);

      const cobertura = calcularCobertura(
        existencia,
        mediana
      );

      const ultimaEntrada = clasificarUltimaEntrada(
        item.fechaUltEntreda
      );

      const ultimaSalida = clasificarUltimaSalida(
        item.fechaUltSalida
      );

      return {
        "Código": item.codigo || "",
        "Descripción": item.descripcion || "",
        "Unidad de medida": item.um || "",
        "Bodega": item.bodegaDescripcion || "",
        "Mediana anual": mediana,
        "Existencia": existencia,
        "Cobertura": cobertura === null
          ? "Sin movimientos"
          : formatoCobertura(existencia, mediana),
        "Última entrada": ultimaEntrada.texto,
        "Última salida": ultimaSalida.texto
      };
    });

    // Crear hoja de Excel
    const worksheet = XLSX.utils.json_to_sheet(filteredData);

    // Aplicar estilos
    applyStylesToHeaders(worksheet, filteredData);

    // Formato numérico para mediana y existencia
    filteredData.forEach((_, index) => {
      const row = index + 2;

      ["E", "F"].forEach(col => {
        const cell = worksheet[`${col}${row}`];

        if (cell) {
          cell.z = '#,##0.00';
        }
      });
    });

    // Crear libro
    const workbook = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(
      workbook,
      worksheet,
      "Inventario"
    );

    // Generar archivo
    const excelBuffer = XLSX.write(workbook, {
      bookType: "xlsx",
      type: "array",
      cellStyles: true
    });

    const dataBlob = new Blob(
      [excelBuffer],
      { type: "application/octet-stream" }
    );

    const fecha = new Date().toLocaleDateString("es-CO").replace(/\//g, "-");

    const filename = `Inventario_Reporte_${fecha}`;

    saveAs(dataBlob, `${filename}.xlsx`);
  };

  return (
    <div className="container">

      {/* Encabezado */}
      <div className="d-flex flex-wrap justify-content-between align-items-center mb-2 gap-3 mt-5 pt-2">

        <h3 className="mb-0">Análisis de inventario</h3>

        <div className="d-flex align-items-center gap-2">

          <button
            className="btn btn-primary"
            onClick={handleActualizarExistencias}
            disabled={actualizandoExistencias}
          >
            {actualizandoExistencias ? (
              <>
                <span className="spinner-border spinner-border-sm me-2"></span>
                Actualizando...
              </>
            ) : (
              <>
                <i className="bi bi-arrow-clockwise me-2"></i>
                {/* <GrUpdate /> */}Actualizar
              </>
            )}
          </button>

          {/* boton de descarga en excel */}
          <div className="d-flex flex-row">
            <button
              title="Descargar Excel"
              className="btn btn-success"
              onClick={(e) => handleDownload(datosOrdenados)}
            >
              <FaIcons.FaDownload /> Exportar
            </button>
          </div>
        </div>

      </div>

      {/* Indicadores */}
      <div className="row g-3 mb-2">

        <div className="col-md-3">
          <div className="card shadow-sm">
            <div className="card-body">
              <small className="text-muted">Productos</small>
              <h3>{filtrados.length}</h3>
            </div>
          </div>
        </div>

        <div className="col-md-3">
          <div className="card shadow-sm">
            <div className="card-body">
              <small className="text-muted">Existencia total</small>
              <h3>{formato(totalExistencia)}</h3>
            </div>
          </div>
        </div>

        <div className="col-md-3">
          <div className="card shadow-sm">
            <div className="card-body">
              <small className="text-muted">Suma de medianas</small>
              <h3>{formato(totalMediana)}</h3>
            </div>
          </div>
        </div>

        <div className="col-md-3">
          <div className="card shadow-sm h-100 border-danger">
            <div className="card-body pt-2 pb-0">
              <small className="text-muted">
                Producto con mayor antigüedad
              </small>

              {productoMasAntiguo ? (
                <div className="d-flex flex-row">
                  <h5 className="mt-2 mb-1 text-danger col-md-4">
                    {productoMasAntiguo.diasSinSalida} días
                  </h5>

                  <small className="text-muted col-md-4">
                    Código: <label className="text-danger ms-2">{productoMasAntiguo.codigo}</label>
                  </small>

                  <br />

                  <small className="text-muted col-md-4">
                    Bodega: <label className="text-danger ms-2">{productoMasAntiguo.bodega}</label>
                  </small>
                </div>
              ) : (
                <p className="text-muted mt-2 mb-0">
                  Sin productos disponibles con fecha de salida.
                </p>
              )}
            </div>
          </div>
        </div>

      </div>

      {/* Filtros */}
      <div className="card shadow-sm mb-2">
        <div className="card-body">

          <div className="row g-3">

            {/* trxto para codigo o descripcion */}
            <div className="col-md-6">
              <input
                type="text"
                className="form-control"
                placeholder="Buscar por código o descripción..."
                value={busqueda}
                onChange={e => setBusqueda(e.target.value)}
              />
            </div>

            {/* filtro por bodega */}
            <div className="col-md-3">
              <select
                className="form-select"
                value={bodega}
                onChange={e => setBodega(e.target.value)}
              >
                {bodegas.map(item => (
                  <option key={item} value={item}>
                    {item === "TODAS"
                      ? "Todas las bodegas"
                      : item}
                  </option>
                ))}
              </select>
            </div>

            {/* limpiar el filtro */}
            <div className="col-md-3">
              <button
                className="btn btn-outline-secondary w-100"
                onClick={() => {
                  setBusqueda("");
                  setBodega("TODAS");
                  setFiltroEntrada("");
                  setFiltroSalida("");
                  setFiltroCobertura('');
                  setPage(1);
                }}
              >
                Limpiar filtros
              </button>
            </div>

            {/* filtro por cobertura */}
            <div className="col-md-4">
              <select
                className="form-select"
                value={filtroCobertura}
                onChange={(e) => {
                    setFiltroCobertura(e.target.value);
                    setPage(1);
                }}
              >
                <option value="">Todas los rangos</option>
                <option value="MENOR_UN_MES">Menor a 1 mes de inventario</option>
                <option value="1_2_MESES_INV">1 a 2 meses de inventario</option>
                <option value="2_3_MESES_INV">2 a 3 meses de inventario</option>
                <option value="4_6_MESES_INV">4 a 6 meses de inventario</option>
                <option value="6_MESES_1_AÑO_INV">6 a 1 año de inventario</option>
                <option value="1_2_AÑOS_INV">1 a 2 años de inventario</option>
                <option value="MAS_2_AÑO_INV">Más de 2 años de inventario</option>
              </select>
            </div>

            {/* filtro por entrada */}
            <div className="col-md-4">
                <select
                    className="form-select"
                    value={filtroEntrada}
                    onChange={(e) => {
                        setFiltroEntrada(e.target.value);
                        setPage(1);
                    }}
                >
                    <option value="">Todas las entradas</option>
                    <option value="RECIENTE">Entrada reciente (menos de 2 meses)</option>
                    <option value="2_3_MESES">2 a 3 meses</option>
                    <option value="4_6_MESES">4 a 6 meses</option>
                    <option value="MAS_6_MESES">Más de 6 meses</option>
                    <option value="SIN_REGISTRO">Sin registro</option>
                </select>
            </div>

            {/* filtro por salida */}
            <div className="col-md-4">
                <select
                    className="form-select"
                    value={filtroSalida}
                    onChange={(e) => {
                        setFiltroSalida(e.target.value);
                        setPage(1);
                    }}
                >
                    <option value="">Todas las salidas</option>
                    <option value="RECIENTE">ROTANDO (menos de 2 meses)</option>
                    <option value="2_3_MESES">2 a 3 meses sin rotar</option>
                    <option value="4_6_MESES">4 a 6 meses sin rotar</option>
                    <option value="MAS_6_MESES">Más de 6 meses sin rotar</option>
                    <option value="SIN_REGISTRO">Sin registro</option>
                </select>
            </div>
              
          </div>
        </div>
      </div>

      {/* Tabla */}
      <div className="card shadow-sm pb-2" style={{height: '90vh'}}>
        <div className="card-body" style={{height: '85vh'}}>

          <div className="table-responsive" style={{height: '80vh'}}>

            <table className="table table-hover table-bordered align-middle" style={{height: '80vh'}}>

              <thead className="table-light">
                <tr>
                  <th>Código</th>
                  <th>Descripción</th>
                  <th>UM</th>
                  <th>Bodega</th>
                  <th className="text-end">Mediana</th>
                  <th className="text-end">Existencia</th>
                  <th className="text-center">Cobertura</th>
                  {/* <th
                      className="text-end"
                      onClick={() => cambiarOrden("existencia")}
                      style={{ cursor: "pointer" }}
                  >
                      Existencia {iconoOrden("existencia")}
                  </th>
                  <th
                      className="text-center"
                      onClick={() => cambiarOrden("cobertura")}
                      style={{ cursor: "pointer" }}
                  >
                      Cobertura {iconoOrden("cobertura")}
                  </th> */}
                  <th>Última entrada</th>
                  <th>Última salida</th>
                </tr>
              </thead>

              <tbody>
                {datosPaginados.map((item, index) => {
                  const existencia = Number(item.cantExistencia || 0);
                  const mediana = Number(item.medianaAnual || 0);

                  const cobertura = calcularCobertura(
                    existencia,
                    mediana
                  );

                  const ultimaEntrada = clasificarUltimaEntrada(
                    item.fechaUltEntreda
                  );

                  const ultimaSalida = clasificarUltimaSalida(
                    item.fechaUltSalida
                  );

                  return (
                    <tr
                      key={`${item.rowIdItemExt}-${item.bodega}-${index}`}
                    >

                      <td>{item.codigo}</td>

                      <td>{item.descripcion}</td>

                      <td>{item.um}</td>

                      <td>{item.bodegaDescripcion}</td>

                      <td className="text-end">
                        {formato(mediana)}
                      </td>

                      <td className="text-end">
                        <span className={
                          existencia > 0
                            ? "badge bg-success"
                            : "badge bg-danger"
                        }>
                          {formato(existencia)}
                        </span>
                      </td>

                      <td className="text-center">
                        {cobertura === null ? (
                          <span className="badge bg-secondary">
                            Sin movimientos
                          </span>
                        ) : (
                          <span className="badge bg-info text-dark">
                            {formatoCobertura(existencia, mediana)}
                          </span>
                        )}
                      </td>

                      <td className="text-center">
                        <span className={`badge ${ultimaEntrada.clase}`}>
                          {ultimaEntrada.texto}
                        </span>
                      </td>

                      <td className="text-center">
                        <span className={`badge ${ultimaSalida.clase}`}>
                          {ultimaSalida.texto}
                        </span>
                      </td>

                    </tr>
                  );
                })}

                {datosPaginados.length === 0 && (
                  <tr>
                    <td colSpan="9" className="text-center py-4">
                      No se encontraron registros
                    </td>
                  </tr>
                )}

              </tbody>

            </table>
          </div>

          <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mt-3">

            <div className="d-flex align-items-center gap-2">

              <small className="text-muted">
                Mostrar:
              </small>

              <select
                className="form-select form-select-sm"
                style={{ width: "85px" }}
                value={limit}
                onChange={e => setLimit(Number(e.target.value))}
              >
                <option value={25}>25</option>
                <option value={50}>50</option>
                <option value={100}>100</option>
                <option value={200}>200</option>
              </select>

              <small className="text-muted text-nowrap">
                {desde} - {hasta} de {total} {!isMobile && 'registros'}
              </small>

            </div>

            <div className="d-flex align-items-center gap-2">

              {!isMobile &&
                <button
                  className="btn btn-outline-secondary btn-sm"
                  disabled={page === 1 || totalPages === 0}
                  onClick={() => setPage(1)}
                  title="Primera página"
                >
                  <i className="bi bi-chevron-double-left"></i>
                </button>
              }

              <button
                className="btn btn-outline-secondary btn-sm"
                disabled={page === 1 || totalPages === 0}
                onClick={() => setPage(prev => prev - 1)}
              >
                Anterior
              </button>

              <span className="small text-nowrap">
                {!isMobile && 'Página'} <strong>{page}</strong> de{" "}
                <strong>{totalPages}</strong>
              </span>

              <button
                className="btn btn-outline-secondary btn-sm"
                disabled={page >= totalPages}
                onClick={() => setPage(prev => prev + 1)}
              >
                Siguiente
              </button>

              {!isMobile &&
                <button
                  className="btn btn-outline-secondary btn-sm"
                  disabled={page >= totalPages || totalPages === 0}
                  onClick={() => setPage(totalPages)}
                  title="Última página"
                >
                  <i className="bi bi-chevron-double-right"></i>
                </button>
              }

            </div>

          </div>

        </div>
      </div>

    </div>
  );
};

export default Inventario;
