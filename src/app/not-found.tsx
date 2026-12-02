import Link from "next/link";
export default function NotFound() {
  return (
    <div className="card mx-auto max-w-xl p-6">
      <h1 className="text-2xl font-bold">Página no encontrada</h1>
      <p className="mt-2 text-muted">Puede que el enlace esté mal escrito.</p>
      <Link href="/" className="btn-primary mt-4 no-underline">Volver al inicio</Link>
    </div>
  );
}
