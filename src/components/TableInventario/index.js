import { useState, useEffect, useContext } from "react";
import DataTable from "react-data-table-component";
import { PDFViewer, PDFDownloadLink } from "@react-pdf/renderer";
import * as FaIcons from "react-icons/fa";
import { Modal } from "react-bootstrap";
import * as FiIcons from 'react-icons/fi';
import AuthContext from "../../context/authContext";
import "./styles.css";

function TableInventario({ records , loading, getAllRecords }) {
  const { user } = useContext(AuthContext);
  const [isMobile, setIsMobile] = useState(null);

  const formato = valor =>
    Number(valor || 0).toLocaleString("es-CO", {
      maximumFractionDigits: 2
    });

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

  const columns = [
    {
      id: "codigo",
      name: "Código",
      selector: (row) => row.codigo,
      sortable: true,
      width: "270px",
    },
    {
      id: "descripcion",
      name: "Descripción",
      selector: (row) => row.descripcion,
      sortable: true,
      width: "125px",
    },
    {
      id: "um",
      name: "U.M.",
      selector: (row) => row.um,
      sortable: true,
      width: "120px",
    },
    {
      id: "bodega",
      name: "Bodega",
      selector: (row) => row.bodega,
      sortable: true,
      width: "120px",
    },
    {
      id: "mediana",
      name: "Mediana",
      selector: (row) => formato(row.mediana),
      sortable: true,
      width: "150px", 
    },
    {
      id: "existencia",
      name: "Existencia",
      selector: (row) => {
        <span className={
          row.existencia > 0
            ? "badge bg-success"
              : "badge bg-danger"
        }>
            {formato(row.existencia)}
        </span>
      },
      sortable: true,
      width: "150px", 
    },
    {
      id: "cobertura",
      name: "Cobertura",
      selector: (row) => {
        const cobertura = calcularCobertura(
          row.existencia,
          row.mediana
        );
        {cobertura === null ? (
          <span className="badge bg-secondary">
            Sin movimientos
          </span>
        ) : (
          <span className="badge bg-info text-dark">
            {formatoCobertura(row.existencia, row.mediana)}
          </span>
        )}
      },
      sortable: true,
      width: "150px", 
    },
    {
      id: "fechaUltEntreda",
      name: "Última Entrada",
      selector: (row) =>row.fechaUltEntreda ? new Date(row.fechaUltEntreda).toLocaleString("es-CO") : '-',
      sortable: true,
      width: "200px",
    },
    {
      id: "fechaUltSalida",
      name: "Última Salida",
      selector: (row) => row.fechaUltSalida ? new Date(row.fechaUltSalida).toLocaleString("es-CO") : '-',
      sortable: true,
      width: "200px",
    },
  ];

  useEffect(() => {
    const mediaQuery = window.matchMedia("(max-width: 600px)");
    setIsMobile(mediaQuery.matches);
    mediaQuery.addEventListener("change", () =>
      setIsMobile(mediaQuery.matches)
    );
    return () =>
      mediaQuery.removeEventListener("change", () =>
        setIsMobile(mediaQuery.matches)
      );
  }, []);

  return (
    <div
      className="d-flex flex-column rounded m-0 p-0"
      style={{ height: "calc(100% - 60px)", width: "100%" }}
    >
      <DataTable
        className="bg-light text-center border border-2 h-100 p-0 m-0"
        columns={columns}
        data={records}
        fixedHeaderScrollHeight={200}
        progressPending={loading}
        progressComponent={
          <div class="d-flex align-items-center text-danger gap-2 mt-2">
            <strong>Cargando...</strong>
            <div
              class="spinner-border spinner-border-sm ms-auto"
              role="status"
              aria-hidden="true"
            ></div>
          </div>
        }
        dense
        striped
        fixedHeader
        pagination
        paginationComponentOptions={{
          rowsPerPageText: "Filas por página:",
          rangeSeparatorText: "de",
          selectAllRowsItem: false,
        }}
        paginationPerPage={50}
        paginationRowsPerPageOptions={[15, 25, 50, 100]}
        noDataComponent={
          <div style={{ padding: 24 }}>Ningún resultado encontrado.</div>
        }
      />
    </div>
  );
}

export default TableInventario;
