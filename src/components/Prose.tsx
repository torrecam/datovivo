export function Prose({ children }: { children: React.ReactNode }) {
  return <article className="prose-dv dv-measure mx-auto space-y-4 leading-relaxed [&_h1]:text-3xl [&_h1]:font-bold [&_h2]:mt-8 [&_h2]:text-xl [&_h2]:font-semibold [&_a]:text-accent [&_a]:underline [&_ul]:list-disc [&_ul]:pl-6 [&_li]:mt-1">{children}</article>;
}
