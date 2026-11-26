import * as MdIcons from "react-icons/md"
import * as AiIcons from "react-icons/ai"
import * as FaIcons from "react-icons/fa"
import * as LiaIcons from "react-icons/lia"
import { MdRequestPage } from "react-icons/md";
import { HiBuildingStorefront } from "react-icons/hi2";
import { GrCatalog } from "react-icons/gr";
import { MdSyncProblem } from "react-icons/md";

export const NavBarData = [
  {
    title: "Mis Pedidos",
    path: "/inicio",
    icon: <MdIcons.MdOutlineInventory />,
    cName: "nav-text",
    access: ['admin', 'vendedor', 'agencia']
  },
  {
    title: "Solicitudes",
    path: "/solicitudes",
    icon: <MdRequestPage  />,
    cName: "nav-text",
    access: ['admin', 'aprobador', 'precios']
  },
  {
    title: "Mis solicitudes", 
    path: "/solicitudes",
    icon: <MdRequestPage  />,
    cName: "nav-text",
    access: ['vendedor','agencia']
  },
  {
    title: "Agencias POS",
    path: "/pos/clientes",
    icon: <HiBuildingStorefront />,
    cName: "nav-text",
    access: ['admin']
  },
  {
    title: "Sucursales POS",
    path: "/pos/sucursales",
    icon: <AiIcons.AiOutlineBranches />,
    cName: "nav-text",
    access: ['admin']
  },
  {
    title: "Clientes POS",
    path: "/clientes/pos",
    icon: <LiaIcons.LiaUsersSolid />,
    cName: "nav-text",
    access: ['admin', 'vendedor', 'agencia', 'aprobador']
  },
  {
    title: "Vendedores POS",
    path: "/pos/vendedores",
    icon: <FaIcons.FaUserSecret />,
    cName: "nav-text",
    access: ['admin']
  },
  {
    title: "Catálogo",
    path: "/commercial/catalog",
    icon: <GrCatalog />,
    cName: "nav-text",
    access: ['admin', 'comercial', 'vendedor']
  },
  {
    title: "Rotación",
    path: "/inventario",
    icon: <MdSyncProblem />,
    cName: "nav-text",
    access: ['admin', 'agencia']
  },
  {
    title: "Usuarios",
    path: "/usuarios",
    icon: <AiIcons.AiOutlineUser />,
    cName: "nav-text",
    access: ['admin']
  },
];