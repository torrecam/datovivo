export function ErrorBox({ message }: { message?: string }) {
  return (
    <div role="alert" className="card border-warn p-5">
      <p className="font-semibold">No hemos podido obtener los datos ahora mismo.</p>
      <p className="mt-1 text-muted">{message ?? "La API del INE no ha respondido a tiempo. Vuelve a intentarlo en unos minutos."}</p>
    </div>
  );
}
