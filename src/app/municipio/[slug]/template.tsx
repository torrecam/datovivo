/** Se vuelve a montar en cada cambio de pestaña: la pantalla nueva entra con un fundido y un leve desplazamiento (CSS; nada con movimiento reducido). */
export default function FichaTemplate({ children }: { children: React.ReactNode }) {
  return <div className="dv-enter">{children}</div>;
}
