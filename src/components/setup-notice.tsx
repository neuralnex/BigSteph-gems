/** Shown in place of the shop until it is connected to a database. */
export function SetupNotice() {
  return (
    <div className="min-h-[70svh] px-gutter pt-6 pb-20 md:pt-10">
      <h1 className="flush max-w-5xl text-[clamp(3rem,9vw,8.5rem)] text-terracotta-600">
        Connect a database
      </h1>
      <p className="mt-6 max-w-xl text-lg">
        The site is live. It now needs a Postgres database to hold your pieces and your orders.
      </p>
      <p className="mt-4 max-w-xl text-lg">
        On Vercel, open this project, go to Storage, and create a Neon database. Connect it to this
        project, then redeploy. The shop fills itself on the first visit.
      </p>
    </div>
  );
}
