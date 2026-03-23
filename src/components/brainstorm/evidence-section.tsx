export function EvidenceSection({
  title,
  items,
}: {
  title: string;
  items: string[];
}) {
  return (
    <section className="rounded-2xl border border-neutral-200 bg-white p-4">
      <h3 className="mb-3 text-sm font-semibold text-neutral-900">{title}</h3>
      {items.length === 0 ? (
        <p className="text-sm text-neutral-400">暂无</p>
      ) : (
        <div className="flex flex-col gap-2">
          {items.map((item, index) => (
            <div
              key={`${title}-${index}`}
              className="rounded-xl bg-neutral-50 px-3 py-2 text-sm text-neutral-700"
            >
              {item}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
