/** Contenido secundario plegado: una gráfica principal por pantalla, el resto a un toque. */
export function Fold({ title, children, className = "" }: { title: string; children: React.ReactNode; className?: string }) {
  return (
    <details className={`dv-fold ${className}`}>
      <summary><span>{title}</span><i aria-hidden="true">＋</i></summary>
      <div className="pt-4">{children}</div>
    </details>
  );
}
