"use client";

interface OrderInfoProps {
  orderId: string;
  orderDate: string;
}

export default function OrderInfo({ orderId, orderDate }: OrderInfoProps) {
  return (
    <div className="rounded-[1.75rem] border border-[#4B3528]/10 bg-white p-5 sm:p-6">
      <h2 className="font-display mb-4 text-xl text-[#4B3528]">
        Informasi Pesanan
      </h2>
      <div className="space-y-3">
        <div>
          <label className="block text-[11px] uppercase tracking-[0.18em] text-[#A7A18A]">
            ID Pesanan
          </label>
          <p className="mt-1.5 rounded-xl bg-[#F5EFE5] px-3 py-2.5 font-mono text-xs text-[#4B3528]">
            {orderId}
          </p>
        </div>
        <div>
          <label className="block text-[11px] uppercase tracking-[0.18em] text-[#A7A18A]">
            Tanggal Pesanan
          </label>
          <p className="mt-1.5 rounded-xl bg-[#F5EFE5] px-3 py-2.5 text-sm text-[#4B3528]">
            {orderDate}
          </p>
        </div>
      </div>
    </div>
  );
}
