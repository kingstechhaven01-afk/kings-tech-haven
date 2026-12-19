export function StoreGifts() {
  return (
    <section className="container-x py-5" aria-label="Complimentary gifts with purchases">
      <div className="grid gap-3 md:grid-cols-2">
        <div className="rounded-2xl border border-blue/15 bg-ice p-5">
          <p className="text-xs font-bold tracking-wider text-blue uppercase">Laptop purchase gifts</p>
          <h2 className="mt-1 text-lg font-semibold text-navy">Free laptop bag + wireless mouse</h2>
          <p className="mt-1 text-sm text-muted">Complimentary gifts with every laptop purchased from King’s Tech Haven. Contact us to confirm your preferred model.</p>
        </div>
        <div className="rounded-2xl border border-violet/15 bg-[#f5f2ff] p-5">
          <p className="text-xs font-bold tracking-wider text-violet uppercase">Phone purchase gifts</p>
          <h2 className="mt-1 text-lg font-semibold text-navy">Free phone pouch + screen guard</h2>
          <p className="mt-1 text-sm text-muted">Complimentary gifts with every phone purchased from King’s Tech Haven. Message us to find your phone.</p>
        </div>
      </div>
    </section>
  );
}
