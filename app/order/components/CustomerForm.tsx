"use client";

export interface CustomerData {
  name: string;
  whatsapp: string;
  address: string;
  note?: string;
  sales?: string;
}

interface CustomerFormProps {
  customer: CustomerData;
  onChange: (field: "name" | "whatsapp" | "address" | "note" | "sales", value: string) => void;
  errors: Partial<Record<"name" | "whatsapp" | "address" | "note", string>>;
}

export function validateIndonesianPhone(phone: string): boolean {
  // Indonesian: +62, 62, or 08 followed by 9-12 digits
  const cleaned = phone.replace(/\s/g, "");
  return /^(\+62|62|0)8[1-9][0-9]{6,10}$/.test(cleaned);
}

export default function CustomerForm({
  customer,
  onChange,
  errors,
}: CustomerFormProps) {
  const handleWhatsAppBlur = () => {
    if (customer.whatsapp && !validateIndonesianPhone(customer.whatsapp)) {
      return; // Error shown via errors prop
    }
  };

  return (
    <div className="rounded-[1.75rem] border border-[#4B3528]/10 bg-white p-5 sm:p-6">
      <h2 className="font-display mb-4 text-xl text-[#4B3528]">
        Informasi Pelanggan
      </h2>
      <div className="space-y-4">
        <div>
          <label
            htmlFor="customer-name"
            className="block text-[11px] uppercase tracking-[0.18em] text-[#A7A18A]"
          >
            Nama <span className="text-[#8B6246]">*</span>
          </label>
          <input
            id="customer-name"
            type="text"
            value={customer.name}
            onChange={(e) => onChange("name", e.target.value)}
            placeholder="Nama lengkap Anda"
            autoComplete="name"
            className={`mt-1.5 min-h-[44px] w-full rounded-xl border bg-[#FDFBF7] px-3.5 py-2.5 text-base text-[#4B3528] placeholder-[#4B3528]/35 focus:border-[#8B6246] focus:outline-none focus:ring-2 focus:ring-[#8B6246]/20 sm:text-sm ${errors.name ? "border-red-500" : "border-[#4B3528]/15"
              }`}
          />
          {errors.name && (
            <p className="mt-1 text-sm text-red-600">{errors.name}</p>
          )}
        </div>
        <div>
          <label
            htmlFor="customer-whatsapp"
            className="block text-[11px] uppercase tracking-[0.18em] text-[#A7A18A]"
          >
            Nomor WhatsApp <span className="text-[#8B6246]">*</span>
          </label>
          <input
            id="customer-whatsapp"
            type="tel"
            inputMode="numeric"
            value={customer.whatsapp}
            onChange={(e) => onChange("whatsapp", e.target.value)}
            onBlur={handleWhatsAppBlur}
            placeholder="08xxxxxxxxxx atau +628xxxxxxxxxx"
            autoComplete="tel"
            className={`mt-1.5 min-h-[44px] w-full rounded-xl border bg-[#FDFBF7] px-3.5 py-2.5 text-base text-[#4B3528] placeholder-[#4B3528]/35 focus:border-[#8B6246] focus:outline-none focus:ring-2 focus:ring-[#8B6246]/20 sm:text-sm ${errors.whatsapp ? "border-red-500" : "border-[#4B3528]/15"
              }`}
          />
          {errors.whatsapp && (
            <p className="mt-1 text-sm text-red-600">{errors.whatsapp}</p>
          )}
        </div>
        <div>
          <label
            htmlFor="customer-address"
            className="block text-[11px] uppercase tracking-[0.18em] text-[#A7A18A]"
          >
            Alamat Pengiriman <span className="text-[#8B6246]">*</span>
          </label>
          <textarea
            id="customer-address"
            value={customer.address}
            onChange={(e) => onChange("address", e.target.value)}
            placeholder="Alamat pengiriman lengkap"
            rows={3}
            autoComplete="street-address"
            className={`mt-1.5 min-h-[88px] w-full resize-none rounded-xl border bg-[#FDFBF7] px-3.5 py-2.5 text-base text-[#4B3528] placeholder-[#4B3528]/35 focus:border-[#8B6246] focus:outline-none focus:ring-2 focus:ring-[#8B6246]/20 sm:text-sm ${errors.address ? "border-red-500" : "border-[#4B3528]/15"
              }`}
          />
          {errors.address && (
            <p className="mt-1 text-sm text-red-600">{errors.address}</p>
          )}
        </div>
        <div>
          <label
            htmlFor="customer-note"
            className="block text-[11px] uppercase tracking-[0.18em] text-[#A7A18A]"
          >
            Catatan
          </label>
          <textarea
            id="customer-note"
            value={customer.note}
            onChange={(e) => onChange("note", e.target.value)}
            placeholder="Permintaan khusus, instruksi pengiriman, atau catatan lainnya (opsional)"
            rows={2}
            className="mt-1.5 min-h-[64px] w-full resize-none rounded-xl border border-[#4B3528]/15 bg-[#FDFBF7] px-3.5 py-2.5 text-base text-[#4B3528] placeholder-[#4B3528]/35 focus:border-[#8B6246] focus:outline-none focus:ring-2 focus:ring-[#8B6246]/20 sm:text-sm"
          />
        </div>
        {customer.sales && (
          <div>

            <input
              hidden={true}
              id="customer-sales"
              type="text"
              value={customer.sales}
              readOnly
              className="mt-1 min-h-[44px] w-full rounded-lg border border-gray-300 bg-gray-50 px-3 py-2.5 text-base text-gray-600 sm:text-sm"
            />
          </div>
        )}
      </div>
    </div>
  );
}
