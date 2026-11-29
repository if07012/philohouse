"use client";

export type OrderTypeOption = "single" | "hampers";

interface OrderTypeProps {
  value: OrderTypeOption;
  onChange: (value: OrderTypeOption) => void;
}

const options: { value: OrderTypeOption; label: string }[] = [
  { value: "single", label: "Satuan" },
  { value: "hampers", label: "Hampers / Paket" },
];

export default function OrderType({ value, onChange }: OrderTypeProps) {
  return (
    <div className="rounded-[1.75rem] border border-[#4B3528]/10 bg-white p-5 sm:p-6">
      <h2 className="font-display mb-4 text-xl text-[#4B3528]">Jenis Pesanan</h2>
      <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:gap-3">
        {options.map((opt) => {
          const selected = value === opt.value;
          return (
            <label
              key={opt.value}
              className={`flex min-h-[48px] cursor-pointer items-center gap-3 rounded-full border px-5 py-3 transition-colors ${
                selected
                  ? "border-[#8B6246] bg-[#F5EFE5]"
                  : "border-[#4B3528]/15 hover:border-[#8B6246]/50"
              }`}
            >
              <input
                type="radio"
                name="orderType"
                value={opt.value}
                checked={selected}
                onChange={() => onChange(opt.value)}
                className="h-4 w-4 shrink-0 accent-[#8B6246]"
              />
              <span className="text-sm text-[#4B3528]">{opt.label}</span>
            </label>
          );
        })}
      </div>
    </div>
  );
}
