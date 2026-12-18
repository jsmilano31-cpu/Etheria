import Link from "next/link";

export default function NotFound() {
  return (
    <main className="etheria-atmosphere flex min-h-screen w-full items-center justify-center px-6 text-center">
      <section className="max-w-md">
        <p className="font-[family-name:var(--font-display)] text-xs tracking-[0.36em] text-[#d6b779] uppercase">
          Uncharted Ground
        </p>
        <h1 className="mt-4 font-[family-name:var(--font-display)] text-3xl tracking-[0.16em] text-[#eef2ea]">
          Path Not Found
        </h1>
        <p className="mt-4 font-[family-name:var(--font-serif)] text-xl italic text-[#9eb0a7]">
          This route does not exist within the current map of Etheria.
        </p>
        <div className="mt-8">
          <Link
            href="/"
            className="inline-block border border-[#d6b779]/55 px-6 py-2.5 text-xs tracking-[0.22em] text-[#eef2ea] uppercase transition hover:border-[#d6b779] hover:bg-[#d6b779]/15"
          >
            Return to Title
          </Link>
        </div>
      </section>
    </main>
  );
}
