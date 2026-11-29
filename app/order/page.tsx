"use client";

import { useState, useCallback, useEffect, Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import OrderInfo from "./components/OrderInfo";
import CustomerForm, { validateIndonesianPhone } from "./components/CustomerForm";
import OrderType from "./components/OrderType";
import CookieItem from "./components/CookieItem";
import OrderSummary from "./components/OrderSummary";
import type { OrderState, OrderItem, SizeOption, CookieProduct } from "./types";
import {
  COOKIE_PRODUCTS,
  GOOGLE_SHEET_ID,
  getSpinChances,
  SPIN_PRIZES,
  buildSheetRow,
  buildCookieDetailRows,
  buildSpinResultRow,
  buildTelegramOrderMessage,
} from "./data/cookies";
import SpinWheel from "./components/SpinWheel";
import { GoogleReCaptchaProvider } from "react-google-recaptcha-v3";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

function formatDate(date: Date): string {
  const d = date.getDate().toString().padStart(2, "0");
  const m = (date.getMonth() + 1).toString().padStart(2, "0");
  const y = date.getFullYear();
  return `${d}/${m}/${y}`;
}

function generateOrderId(): string {
  return `PHILO-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function createOrderItem(
  product: CookieProduct,
  size: SizeOption,
  quantity: number
): OrderItem {
  let price = product.sizePrices[size];
  if (!price)
    price = product.sizePrices["Satuan"]
  const subtotal = price * quantity;
  return {
    id: `${product.id}-${size}-${Date.now()}`,
    productId: product.id,
    name: product.name,
    image: product.image,
    size,
    price,
    quantity,
    subtotal,
  };
}

const SALES_STORAGE_KEY = "cookie_order_sales_id";

function OrderFormContent() {
  const searchParams = useSearchParams();
  const salesParam = searchParams.get("sales") || "";

  // Get sales from query param or localStorage
  const getInitialSales = () => {
    if (salesParam) {
      // Save to localStorage if provided via query param
      if (typeof window !== "undefined") {
        localStorage.setItem(SALES_STORAGE_KEY, salesParam);
      }
      return salesParam;
    }
    // Try to get from localStorage
    if (typeof window !== "undefined") {
      return localStorage.getItem(SALES_STORAGE_KEY) || "";
    }
    return "";
  };

  const [orderState, setOrderState] = useState<OrderState>(() => ({
    orderId: generateOrderId(),
    orderDate: formatDate(new Date()),
    customer: { name: "", whatsapp: "", address: "", note: "", sales: getInitialSales() },
    orderType: "single",
    items: [],
    total: 0,
  }));

  const [errors, setErrors] = useState<Partial<Record<"name" | "whatsapp" | "address" | "note", string>>>({});
  const [cookieSearch, setCookieSearch] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSpinWheel, setShowSpinWheel] = useState(false);
  const [spinsRemaining, setSpinsRemaining] = useState(0);
  const [spinOrderInfo, setSpinOrderInfo] = useState<{
    orderId: string;
    customerName: string;
    initialChances: number;
  } | null>(null);
  const [submitSucceeded, setSubmitSucceeded] = useState(false);
  const [fullscreenImage, setFullscreenImage] = useState<{ src: string; alt: string } | null>(null);
  const [giftsWon, setGiftsWon] = useState<string[]>([]);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [toast, setToast] = useState<{ id: number; name: string } | null>(null);
  const reduce = useReducedMotion();
  const router = useRouter();

  // Auto-dismiss the "added" toast.
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 1800);
    return () => clearTimeout(t);
  }, [toast]);

  // Update sales if query parameter changes
  useEffect(() => {
    if (salesParam) {
      // Save to localStorage
      if (typeof window !== "undefined") {
        localStorage.setItem(SALES_STORAGE_KEY, salesParam);
      }
      setOrderState((prev) => ({
        ...prev,
        customer: { ...prev.customer, sales: salesParam },
      }));
    }
  }, [salesParam]);

  const updateTotal = useCallback((items: OrderItem[]) => {
    const total = items.reduce((sum, item) => sum + item.subtotal, 0);
    setOrderState((prev) => ({ ...prev, items, total }));
  }, []);

  const addItem = useCallback(
    (product: CookieProduct, size: SizeOption = "400ml", quantity: number = 1) => {
      const newItem = createOrderItem(product, size, quantity);
      const newItems = [...orderState.items, newItem];
      updateTotal(newItems);
      setToast({ id: Date.now(), name: product.name });
    },
    [orderState.items, updateTotal]
  );

  const updateItemSize = useCallback(
    (itemId: string, size: SizeOption) => {
      const product = COOKIE_PRODUCTS.find((p) =>
        orderState.items.some((i) => i.id === itemId && i.productId === p.id)
      );
      if (!product) return;
      const newItems = orderState.items.map((item) =>
        item.id === itemId
          ? {
            ...item,
            size,
            price: product.sizePrices[size],
            subtotal: product.sizePrices[size] * item.quantity,
          }
          : item
      );
      updateTotal(newItems);
    },
    [orderState.items, updateTotal]
  );

  const updateItemQuantity = useCallback(
    (itemId: string, quantity: number) => {
      const clampedQty = Math.max(0, quantity);
      const newItems = orderState.items.map((item) =>
        item.id === itemId
          ? {
            ...item,
            quantity: clampedQty,
            subtotal: item.price * clampedQty,
          }
          : item
      );
      updateTotal(newItems);
    },
    [orderState.items, updateTotal]
  );

  const removeItem = useCallback(
    (itemId: string) => {
      const newItems = orderState.items.filter((item) => item.id !== itemId);
      updateTotal(newItems);
    },
    [orderState.items, updateTotal]
  );

  const handleCustomerChange = useCallback(
    (field: "name" | "whatsapp" | "address" | "note" | "sales", value: string) => {
      // Sales is read-only, don't allow changes
      if (field === "sales") return;

      setOrderState((prev) => ({
        ...prev,
        customer: { ...prev.customer, [field]: value },
      }));
      if (errors[field as keyof typeof errors]) setErrors((prev) => ({ ...prev, [field as keyof typeof errors]: undefined }));
    },
    [errors]
  );

  const handleOrderTypeChange = useCallback((orderType: "single" | "hampers") => {
    setOrderState((prev) => ({ ...prev, orderType }));
  }, []);

  const validate = useCallback(() => {
    const newErrors: typeof errors = {};
    if (!orderState.customer.name.trim()) newErrors.name = "Name is required";
    if (!orderState.customer.whatsapp.trim())
      newErrors.whatsapp = "WhatsApp number is required";
    else if (!validateIndonesianPhone(orderState.customer.whatsapp))
      newErrors.whatsapp = "Please enter a valid Indonesian phone number (08x or +62)";
    if (!orderState.customer.address.trim())
      newErrors.address = "Shipping address is required";
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) {
      // Find the first error field and scroll to it
      const firstErrorField = Object.keys(newErrors)[0] as keyof typeof newErrors;
      const fieldIdMap: Record<string, string> = {
        name: "customer-name",
        whatsapp: "customer-whatsapp",
        address: "customer-address",
      };
      const fieldId = fieldIdMap[firstErrorField];
      if (fieldId) {
        setTimeout(() => {
          const element = document.getElementById(fieldId);
          if (element) {
            element.scrollIntoView({ behavior: "smooth", block: "center" });
            element.focus();
          }
        }, 100);
      }
      return false;
    }
    if (orderState.items.length === 0) {
      alert("Please add at least one cookie item to your order.");
      // Scroll to the cookie section
      setTimeout(() => {
        const cookieSection = document.querySelector('[id="cookie-search"]')?.closest('section');
        if (cookieSection) {
          cookieSection.scrollIntoView({ behavior: "smooth", block: "center" });
        }
      }, 100);
      return false;
    }
    return true;
  }, [orderState.customer, orderState.items.length]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setShowConfirmModal(true);
  };

  const doSave = async () => {
    setShowConfirmModal(false);
    setIsSubmitting(true);
    const total = orderState.items.reduce((s, i) => s + i.subtotal, 0);
    const orderData = {
      orderId: orderState.orderId,
      orderDate: orderState.orderDate,
      customer: orderState.customer,
      orderType: orderState.orderType,
      items: orderState.items.map((i) => ({
        name: i.name,
        size: i.size,
        quantity: i.quantity,
        subtotal: i.subtotal,
      })),
      total,
    };

    const chances = getSpinChances(total);
    const willShowSpin = chances >= 1;
    if (willShowSpin) {
      setSpinsRemaining(chances);
      setSpinOrderInfo({
        orderId: orderData.orderId,
        customerName: orderData.customer.name,
        initialChances: chances,
      });
      setShowSpinWheel(true);
    }

    let submittedSuccessfully = true;
    try {
      if (GOOGLE_SHEET_ID) {
        const sheetRow = buildSheetRow(orderData, {
          eligibleForGift: willShowSpin ? "Ya" : "Tidak",
          spinsUsed: 0,
          spinCompleted: "Tidak",
        });
        const ordersRes = await fetch("/api/sheets/write", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            spreadsheetId: GOOGLE_SHEET_ID,
            data: [sheetRow],
            sheetName: "Orders",
          }),
        });
        if (!ordersRes.ok) {
          const err = await ordersRes.json().catch(() => ({}));
          console.error("Google Sheet (Orders) write failed:", err);
          alert("Order saved to WhatsApp, but failed to save to Google Sheet.");
          submittedSuccessfully = false;
        } else {
          const cookieRows = buildCookieDetailRows({
            orderId: orderData.orderId,
            customer: { name: orderData.customer.name },
            items: orderData.items,
          });
          const detailsRes = await fetch("/api/sheets/write", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              spreadsheetId: GOOGLE_SHEET_ID,
              data: cookieRows,
              sheetName: "Cookie Details",
            }),
          });
          if (!detailsRes.ok) {
            const err = await detailsRes.json().catch(() => ({}));
            console.error("Google Sheet (Cookie Details) write failed:", err);
          } else {
            if (!willShowSpin) {
              try {
                const telegramMessage = buildTelegramOrderMessage({
                  ...orderData,
                  gifts: giftsWon.length > 0 ? giftsWon : undefined,
                });
                await fetch("/api/telegram/send", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ message: telegramMessage }),
                });
              } catch (telegramErr) {
                console.error("Failed to send Telegram notification:", telegramErr);
              }
              window.location.href = (`/order/thanks?orderId=${orderState.orderId}`);
            }
          }
        }
      }
    } catch (err) {
      console.error("Error saving to Google Sheet:", err);
      alert("Order saved to WhatsApp, but failed to save to Google Sheet.");
      submittedSuccessfully = false;
    } finally {
      setIsSubmitting(false);
      if (submittedSuccessfully) setSubmitSucceeded(true);
    }
  };

  return (
    <GoogleReCaptchaProvider
      reCaptchaKey={process.env.REACT_APP_RECAPTCHA_SITE_KEY!}
      scriptProps={{
        async: true,
        defer: true,
        appendTo: "head",
      }}
    >
      <div className="min-h-screen bg-[#F5EFE5] pb-28 text-[#4B3528] sm:pb-24">
        <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6 sm:py-10">
          <header className="sticky top-0 z-30 -mx-4 mb-8 border-b border-[#4B3528]/10 bg-[#F5EFE5]/95 px-4 pt-4 pb-4 backdrop-blur-md sm:static sm:mx-0 sm:mb-10 sm:bg-transparent sm:px-0 sm:pt-0 sm:pb-6 sm:backdrop-blur-none">
            <Link
              href="/"
              className="text-[11px] uppercase tracking-[0.22em] text-[#A7A18A] transition-colors hover:text-[#8B6246]"
            >
              ← Philihouse
            </Link>
            <h1 className="font-display mt-3 text-3xl leading-tight sm:text-4xl">
              Cookie Order Form
            </h1>
            <p className="font-accent mt-1 text-lg italic text-[#8B6246] sm:text-xl">
              Fill in your details and select your favorite cookies
            </p>
          </header>

          <form id="order-form" onSubmit={handleSubmit} className="space-y-6">
            {/* Step 1: Order info & type - compact on mobile */}
            <section className="space-y-4 sm:space-y-6">
              <div className="grid gap-4 sm:gap-6 lg:grid-cols-2">
                <OrderInfo
                  orderId={orderState.orderId}
                  orderDate={orderState.orderDate}
                />
                <OrderType
                  value={orderState.orderType}
                  onChange={handleOrderTypeChange}
                />
              </div>
              <CustomerForm
                customer={orderState.customer}
                onChange={handleCustomerChange}
                errors={errors}
              />
            </section>

            {/* Step 2: Add cookies - scrollable on mobile */}
            <section className="rounded-[1.75rem] border border-[#4B3528]/10 bg-white p-5 sm:p-6">
              <h2 className="font-display mb-2 text-xl">
                Tambah Kue
              </h2>
              <p className="mb-4 text-xs leading-relaxed text-[#4B3528]/60 sm:text-sm">
                Tap &quot;Tambahkan ke Pesanan&quot; untuk menambahkan kue ke pesanan Anda. <b className="font-medium text-[#4B3528]/80">Anda dapat menambahkan kue yang sama lebih dari satu kali dengan ukuran yang berbeda.</b>
              </p>
              <div className="mb-5">
                <label htmlFor="cookie-search" className="sr-only">
                  Cari kue
                </label>
                <input
                  id="cookie-search"
                  type="search"
                  value={cookieSearch}
                  onChange={(e) => setCookieSearch(e.target.value)}
                  placeholder="Cari kue..."
                  autoComplete="off"
                  className="w-full min-h-[44px] rounded-full border border-[#4B3528]/15 bg-[#FDFBF7] px-5 py-2.5 text-base text-[#4B3528] placeholder-[#4B3528]/35 focus:border-[#8B6246] focus:outline-none focus:ring-2 focus:ring-[#8B6246]/20 sm:text-sm"
                />
              </div>
              {(() => {
                const query = cookieSearch.trim().toLowerCase();
                const byOrderType =
                  orderState.orderType === "hampers"
                    ? COOKIE_PRODUCTS.filter((p) => p.orderType === "hampers" || !p.orderType)
                    : COOKIE_PRODUCTS.filter((p) => !p.orderType);
                const filteredProducts = query
                  ? byOrderType.filter((p) => p.name.toLowerCase().includes(query))
                  : byOrderType;
                return filteredProducts.length > 0 ? (
                  <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
                    {filteredProducts.map((product) => (
                      <div
                        key={product.id}
                        className="group flex flex-col overflow-hidden rounded-[1.25rem] border border-[#4B3528]/10 bg-[#FDFBF7] transition-colors hover:border-[#8B6246]/40"
                      >
                        <div className="relative aspect-square w-full bg-[#F5EFE5] cursor-pointer">
                          <Image
                            src={product.image}
                            alt={product.name}
                            fill
                            className="object-cover transition-transform group-hover:scale-105"
                            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                            unoptimized
                            onClick={() => setFullscreenImage({ src: product.image, alt: product.name })}
                          />
                          <button
                            type="button"
                            onClick={() => setFullscreenImage({ src: product.image, alt: product.name })}
                            className="absolute top-2 right-2 min-h-[32px] min-w-[32px] rounded-full bg-black/50 backdrop-blur-sm p-1.5 text-white opacity-0 transition-opacity group-hover:opacity-100 hover:bg-black/70 active:scale-95"
                            aria-label="View fullscreen"
                          >
                            <svg
                              className="h-4 w-4"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v6m3-3H7"
                              />
                            </svg>
                          </button>
                        </div>
                        <div className="flex flex-1 flex-col p-3 sm:p-4">
                          <h3 className="font-display line-clamp-2 text-lg leading-snug text-[#4B3528]">
                            {product.name}
                          </h3>
                          <p className="mt-1 text-xs text-[#8B6246] sm:text-sm">
                            Dari Rp {product.basePrice.toLocaleString("id-ID")}
                          </p>
                          <button
                            type="button"
                            onClick={() => addItem(product)}
                            className="mt-3 min-h-[44px] w-full rounded-full bg-[#8B6246] px-3 py-2.5 text-xs font-medium uppercase tracking-[0.14em] text-[#F5EFE5] transition-colors hover:bg-[#4B3528] active:scale-[0.98]"
                          >
                            Tambahkan ke Pesanan
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="py-8 text-center text-sm text-gray-500">
                    No cookies found for &quot;{cookieSearch}&quot;
                  </p>
                );
              })()}
            </section>

            {/* Step 3: Your order */}
            {orderState.items.length > 0 ? (
              <section className="rounded-[1.75rem] border border-[#4B3528]/10 bg-white p-5 sm:p-6">
                <h2 className="font-display mb-4 text-xl">
                  Your Order ({orderState.items.length} item
                  {orderState.items.length !== 1 ? "s" : ""})
                </h2>
                <div className="space-y-3 sm:space-y-4">
                  {orderState.items.map((item) => {
                    const product = COOKIE_PRODUCTS.find(
                      (p) => p.id === item.productId
                    );
                    return (
                      <CookieItem
                        key={item.id}
                        item={item}
                        onSizeChange={updateItemSize}
                        onQuantityChange={updateItemQuantity}
                        onRemove={removeItem}
                        sizePrices={product?.sizePrices ?? { "400ml": 0, "600ml": 0, "800ml": 0 }}
                      />
                    );
                  })}
                </div>
              </section>
            ) : (
              <div className="rounded-[1.75rem] border border-dashed border-[#4B3528]/20 bg-white/60 p-8 text-center">
                <p className="text-sm text-[#4B3528]/60 sm:text-base">
                  Tidak ada kue yang ditambahkan. Tap &quot;Tambahkan ke Pesanan&quot; di atas untuk memulai.

                </p>
              </div>
            )}

            {/* Checkout bar — always visible */}
            <section className="fixed inset-x-0 bottom-0 z-40 border-t border-[#4B3528]/10 bg-[#F5EFE5]/95 backdrop-blur-md">
              <div className="mx-auto flex max-w-4xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
                <OrderSummary
                  compact
                  total={orderState.total}
                  itemCount={orderState.items.length}
                />
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="min-h-[48px] shrink-0 rounded-full bg-[#4B3528] px-6 py-3 text-xs font-medium uppercase tracking-[0.18em] text-[#F5EFE5] transition-colors hover:bg-[#8B6246] disabled:cursor-not-allowed disabled:opacity-60 sm:px-10 sm:text-sm"
                >
                  {isSubmitting ? "Saving..." : "Simpan"}
                </button>
              </div>
            </section>
          </form>
        </div>

        {/* Added-to-order toast */}
        <AnimatePresence>
          {toast && (
            <motion.div
              key={toast.id}
              initial={reduce ? { opacity: 0 } : { y: 20, opacity: 0, scale: 0.95 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={reduce ? { opacity: 0 } : { y: 10, opacity: 0, scale: 0.95 }}
              transition={{ type: "spring", stiffness: 500, damping: 32 }}
              className="fixed inset-x-4 bottom-24 z-50 mx-auto flex max-w-sm items-center gap-3 rounded-full bg-[#4B3528] px-5 py-3 text-sm text-[#F5EFE5] shadow-lg sm:bottom-28"
              role="status"
              aria-live="polite"
            >
              <svg className="h-5 w-5 shrink-0 text-[#D8C3A5]" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              <span className="truncate">{toast.name} ditambahkan</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Confirmation modal with order preview */}
        {showConfirmModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
            <div
              className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-[1.75rem] bg-white shadow-xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="sticky top-0 z-10 bg-white border-b border-[#4B3528]/10 px-4 py-3 sm:px-6">
                <h3 className="font-display text-xl text-[#4B3528]">Konfirmasi Pesanan</h3>
                <p className="mt-0.5 text-xs text-[#4B3528]/55">Periksa detail pesanan sebelum menyimpan</p>
              </div>
              <div className="p-4 sm:p-6 space-y-4">
                <section>
                  <h4 className="mb-2 text-[11px] uppercase tracking-[0.18em] text-[#A7A18A]">Informasi Pesanan</h4>
                  <div className="rounded-xl bg-[#F5EFE5] p-3 text-sm space-y-1">
                    <p><span className="text-[#4B3528]/55">ID:</span> {orderState.orderId}</p>
                    <p><span className="text-[#4B3528]/55">Tanggal:</span> {orderState.orderDate}</p>
                    <p><span className="text-[#4B3528]/55">Tipe:</span> {orderState.orderType === "single" ? "Single (Satuan)" : "Hampers"}</p>
                  </div>
                </section>
                <section>
                  <h4 className="mb-2 text-[11px] uppercase tracking-[0.18em] text-[#A7A18A]">Pelanggan</h4>
                  <div className="rounded-xl bg-[#F5EFE5] p-3 text-sm space-y-1">
                    <p><span className="text-[#4B3528]/55">Nama:</span> {orderState.customer.name}</p>
                    <p><span className="text-[#4B3528]/55">WhatsApp:</span> {orderState.customer.whatsapp}</p>
                    <p><span className="text-[#4B3528]/55">Alamat:</span> {orderState.customer.address}</p>
                    {orderState.customer.sales?.trim() && (
                      <p><span className="text-[#4B3528]/55">Sales:</span> {orderState.customer.sales}</p>
                    )}
                    {orderState.customer.note?.trim() && (
                      <p><span className="text-[#4B3528]/55">Catatan:</span> {orderState.customer.note}</p>
                    )}
                  </div>
                </section>
                <section>
                  <h4 className="mb-2 text-[11px] uppercase tracking-[0.18em] text-[#A7A18A]">Detail Kue ({orderState.items.length} item)</h4>
                  <div className="rounded-xl bg-[#F5EFE5] p-3 space-y-2 max-h-48 overflow-y-auto">
                    {orderState.items.map((item) => (
                      <div key={item.id} className="flex justify-between items-center text-sm">
                        <span>{item.name} {item.size} x{item.quantity}</span>
                        <span className="font-medium tabular-nums">Rp {item.subtotal.toLocaleString("id-ID")}</span>
                      </div>
                    ))}
                  </div>
                </section>
                <section className="rounded-[1.25rem] bg-[#4B3528] p-4 text-[#F5EFE5]">
                  <div className="flex justify-between items-center">
                    <span className="font-semibold">Total</span>
                    <span className="font-display text-xl font-bold text-[#D8C3A5] tabular-nums">
                      Rp {orderState.total.toLocaleString("id-ID")}
                    </span>
                  </div>
                  {getSpinChances(orderState.total) >= 1 && (
                    <p className="mt-2 text-xs text-[#F5EFE5]/65">
                      Anda mendapat {getSpinChances(orderState.total)} spin hadiah setelah pesanan tersimpan
                    </p>
                  )}
                </section>
              </div>
              <div className="sticky bottom-0 border-t border-[#4B3528]/10 bg-white p-4 sm:p-6 flex gap-3">
                <button
                  type="button"
                  onClick={() => setShowConfirmModal(false)}
                  className="flex-1 min-h-[48px] rounded-full border border-[#4B3528]/20 px-4 py-3 font-medium text-[#4B3528]/70 hover:bg-[#F5EFE5]"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={doSave}
                  className="flex-1 min-h-[48px] rounded-full bg-[#8B6246] px-4 py-3 font-medium text-[#F5EFE5] hover:bg-[#4B3528]"
                >
                  Konfirmasi Pesanan
                </button>
              </div>
            </div>
          </div>
        )}

        {showSpinWheel && spinOrderInfo && (
          <SpinWheel
            prizes={SPIN_PRIZES}
            spinsRemaining={spinsRemaining}
            onSpinComplete={async (prize) => {
              setSpinsRemaining((prev) => prev - 1);
              // Track gift if not "Try Again"
              if (prize.label !== "Try Again") {
                setGiftsWon((prev) => [...prev, prize.label]);

                if (GOOGLE_SHEET_ID) {
                  try {
                    const row = buildSpinResultRow({
                      orderId: spinOrderInfo.orderId,
                      customerName: spinOrderInfo.customerName,
                      gift: prize.label,
                    });
                    await fetch("/api/sheets/write", {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({
                        spreadsheetId: GOOGLE_SHEET_ID,
                        data: [row],
                        sheetName: "Spin Rewards",
                      }),
                    });
                  } catch (err) {
                    console.error("Failed to save spin reward:", err);
                  }
                }
              }
            }}
            onClose={async () => {
              setShowSpinWheel(false);
              setIsSubmitting(true);
              // Update order spin status: spinsUsed and spinCompleted
              if (spinOrderInfo && GOOGLE_SHEET_ID) {
                const spinsUsed = spinOrderInfo.initialChances - spinsRemaining;
                const spinCompleted = spinsUsed > 0 ? "Ya" : "Skipped";
                try {
                  await fetch(`/api/orders/${spinOrderInfo.orderId}`, {
                    method: "PATCH",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ spinsUsed, spinCompleted }),
                  });
                } catch (err) {
                  console.error("Failed to update spin status:", err);
                }
              }

              // Send Telegram notification after spin wheel closes (if order was successfully submitted)
              if (submitSucceeded) {
                try {
                  const spinsUsedVal = spinOrderInfo ? spinOrderInfo.initialChances - spinsRemaining : undefined;
                  const orderData = {
                    orderId: orderState.orderId,
                    orderDate: orderState.orderDate,
                    customer: orderState.customer,
                    orderType: orderState.orderType,
                    items: orderState.items.map((i) => ({
                      name: i.name,
                      size: i.size,
                      quantity: i.quantity,
                      subtotal: i.subtotal,
                    })),
                    total: orderState.total,
                  };
                  const telegramMessage = buildTelegramOrderMessage({
                    ...orderData,
                    gifts: giftsWon,
                    spinsUsed: typeof spinsUsedVal === "number" ? spinsUsedVal : undefined,
                    spinsRemaining: typeof spinsRemaining === "number" ? spinsRemaining : undefined,
                  });
                  await fetch("/api/telegram/send", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ message: telegramMessage }),
                  });
                } catch (telegramErr) {
                  console.error("Failed to send Telegram notification:", telegramErr);
                }
              }

              const orderIdForThanks = orderState.orderId;
              const spinsUsedForThanks = spinOrderInfo ? spinOrderInfo.initialChances - spinsRemaining : 0;
              const spinCompletedForThanks = spinsUsedForThanks > 0 ? "Ya" : "Skipped";
              setSpinOrderInfo(null);
              setIsSubmitting(false);
              window.location.href = (`/order/thanks?orderId=${orderIdForThanks}&spinCompleted=${spinCompletedForThanks}`);
            }}
          />
        )}

        {/* Fullscreen Image Modal */}
        {fullscreenImage && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4"
            onClick={() => setFullscreenImage(null)}
          >
            <button
              type="button"
              onClick={() => setFullscreenImage(null)}
              className="absolute top-4 right-4 min-h-[44px] min-w-[44px] rounded-full bg-white/10 backdrop-blur-sm p-2 text-white transition-colors hover:bg-white/20 active:scale-95"
              aria-label="Close"
            >
              <svg
                className="h-6 w-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
            <div
              className="relative h-full w-full max-h-[90vh] max-w-[90vw]"
              onClick={(e) => e.stopPropagation()}
            >
              <Image
                src={fullscreenImage.src}
                alt={fullscreenImage.alt}
                fill
                className="object-contain"
                sizes="90vw"
                unoptimized
                priority
              />
            </div>
          </div>
        )}
      </div>
    </GoogleReCaptchaProvider>

  );
}

export default function OrderFormPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-[#F5EFE5] flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#8B6246] mx-auto"></div>
          <p className="mt-4 text-[#4B3528]/60">Memuat...</p>
        </div>
      </div>
    }>
      <OrderFormContent />
    </Suspense>
  );
}
