/** Se vuelve a montar al cambiar de destino (portada, Explorar, Comparar, ficha…): entrada suave por CSS (nada con movimiento reducido). */
export default function RootTemplate({ children }: { children: React.ReactNode }) {
  return <div className="dv-page-in">{children}</div>;
}
