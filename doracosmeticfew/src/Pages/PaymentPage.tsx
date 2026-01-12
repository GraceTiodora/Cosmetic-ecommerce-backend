import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import apiClient from "../services/apiService";
import type { Cosmetic } from "../types/type";

interface CartItem {
  cosmetic_id: number;
  slug: string;
  quantity: number;
}

interface BookingDetails {
  customer: {
    name: string;
    email: string;
    phone: string;
    address: string;
    city: string;
    post_code: string;
  };
  items: CartItem[];
  cart_details: (Cosmetic & { cartQuantity: number })[];
}

export default function PaymentPage() {
  const TAX_RATE = 0.11;
  const navigate = useNavigate();
  const [bookingDetails, setBookingDetails] = useState<BookingDetails | null>(null);
  const [selectedPayment, setSelectedPayment] = useState<string>("credit_card");
  const [submitting, setSubmitting] = useState(false);
  const [discountAmount, setDiscountAmount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  
  // State untuk collapse/expand sections
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    paymentDetails: true,
    ewallets: true,
    cashOnDelivery: true,
    bankTransfer: true,
    creditCard: true,
    paymentConfirmation: true,
    proofOfPayment: true,
  });

  // Toggle function untuk expand/collapse
  const toggleSection = (section: string) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  // Fetch Cosmetic Details and Booking Data
  const fetchCosmeticDetails = async (cartItems: CartItem[]) => {
    try {
      setLoading(true);
      setError(null);
      const fetchedDetails = await Promise.all(
        cartItems.map(async (item) => {
          const response = await apiClient.get(`/cosmetic/${item.slug}`);
          return {
            ...response.data.data,
            cartQuantity: item.quantity,
          };
        })
      );

      // Update bookingDetails with fetched cosmetic details
      setBookingDetails((prevData) =>
        prevData
          ? {
              ...prevData,
              cart_details: fetchedDetails,
            }
          : null
      );
    } catch (error: any) {
      console.error("Error fetching cosmetic details:", error);
      const errorMsg = error.response?.data?.message || "Gagal memuat detail produk";
      setErrorMessage(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const savedBookingDetails = localStorage.getItem("bookingDetails");
    const savedDiscount = localStorage.getItem("discountAmount");

    if (!savedBookingDetails) {
      navigate("/booking");
      return;
    }

    const parsedBookingDetails = JSON.parse(savedBookingDetails) as BookingDetails;
    setBookingDetails(parsedBookingDetails);
    
    if (savedDiscount) {
      setDiscountAmount(parseFloat(savedDiscount));
    }

    // Fetch cosmetic details for cart items
    if (parsedBookingDetails.items && parsedBookingDetails.items.length > 0) {
      fetchCosmeticDetails(parsedBookingDetails.items);
    }
  }, [navigate]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validasi ukuran file (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        setFormErrors({ file: "Ukuran file tidak boleh lebih dari 5MB" });
        return;
      }
      // Validasi tipe file
      const validTypes = ["image/jpeg", "image/png", "application/pdf"];
      if (!validTypes.includes(file.type)) {
        setFormErrors({ file: "Format file harus JPG, PNG, atau PDF" });
        return;
      }
      setProofFile(file);
      setFormErrors({});
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!bookingDetails) return;

    if (!proofFile) {
      setFormErrors({ file: "Silahkan upload bukti pembayaran" });
      return;
    }

    setLoading(true);
    setFormErrors({});
    setErrorMessage("");
    setSuccessMessage("");

    try {
      // Create FormData for file upload
      const formData = new FormData();
      formData.append("proof", proofFile);
      formData.append("payment_method", selectedPayment);
      formData.append("name", bookingDetails.customer.name);
      formData.append("email", bookingDetails.customer.email);
      formData.append("phone", bookingDetails.customer.phone);
      formData.append("address", bookingDetails.customer.address);
      formData.append("city", bookingDetails.customer.city);
      formData.append("post_code", bookingDetails.customer.post_code);

      // Calculate totals
      const subtotal = bookingDetails.cart_details.reduce((sum, item) => {
        return sum + item.price * item.cartQuantity;
      }, 0);

      const taxableAmount = subtotal - discountAmount;
      const tax = taxableAmount * 0.11;
      const grandTotal = taxableAmount + tax;

      formData.append("subtotal", subtotal.toString());
      formData.append("discount_amount", discountAmount.toString());
      formData.append("tax", Math.round(tax).toString());
      formData.append("total", Math.round(grandTotal).toString());

      // Add cart items with proper nested format
      bookingDetails.items.forEach((item, index) => {
        formData.append(`cosmetic_ids[${index}][id]`, item.cosmetic_id.toString());
        formData.append(`cosmetic_ids[${index}][quantity]`, item.quantity.toString());
      });

      const response = await apiClient.post("/booking-transaction", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      if (response.status === 200 || response.status === 201) {
        console.log("Transaction response data:", response.data);
        const bookingTrxId = response.data.data?.booking_trx_id;

        if (!bookingTrxId) {
          console.error("Error: booking_trx_id is undefined");
        }

        setSuccessMessage("Payment proof uploaded successfully!");
        localStorage.removeItem("cart");
        localStorage.removeItem("bookingData");
        localStorage.removeItem("bookingDetails");
        localStorage.removeItem("discountAmount");
        setFormErrors({});
        setLoading(false);

        // Navigate to booking finished page with transaction ID
        setTimeout(() => {
          navigate(`/booking-finished?trx_id=${bookingTrxId}`);
        }, 1500);
      } else {
        console.error("Unexpected response status:", response.status);
        setLoading(false);
      }
    } catch (error: any) {
      console.error("Error submitting payment proof:", error);
      const errorMsg =
        error.response?.data?.message || "Gagal upload bukti pembayaran";
      setErrorMessage(errorMsg);
      setFormErrors({});
      setLoading(false);
    }
  };

  const handlePayment = async () => {
    if (!bookingDetails) return;

    // Validasi bukti pembayaran harus diupload
    if (!proofFile) {
      setFormErrors({ file: "Silakan upload bukti pembayaran terlebih dahulu" });
      setErrorMessage("Please upload proof of payment");
      return;
    }

    setSubmitting(true);
    setFormErrors({});
    setErrorMessage("");

    try {
      // Calculate totals
      const subtotal = bookingDetails.cart_details.reduce((sum, item) => {
        return sum + item.price * item.cartQuantity;
      }, 0);

      const taxableAmount = subtotal - discountAmount;
      const tax = taxableAmount * 0.11;
      const grandTotal = taxableAmount + tax;

      // Prepare FormData for transaction
      const formData = new FormData();
      formData.append("proof", proofFile); // Upload file bukti pembayaran
      formData.append("payment_method", selectedPayment);
      formData.append("name", bookingDetails.customer.name);
      formData.append("email", bookingDetails.customer.email);
      formData.append("phone", bookingDetails.customer.phone);
      formData.append("address", bookingDetails.customer.address);
      formData.append("city", bookingDetails.customer.city);
      formData.append("post_code", bookingDetails.customer.post_code);
      formData.append("subtotal", subtotal.toString());
      formData.append("discount_amount", discountAmount.toString());
      formData.append("tax", Math.round(tax).toString());
      formData.append("total", Math.round(grandTotal).toString());

      // Add cart items with proper nested format
      bookingDetails.items.forEach((item, index) => {
        formData.append(`cosmetic_ids[${index}][id]`, item.cosmetic_id.toString());
        formData.append(`cosmetic_ids[${index}][quantity]`, item.quantity.toString());
      });

      // Debug: Log all form data
      console.log("=== Sending Payment Data ===");
      for (let pair of formData.entries()) {
        console.log(pair[0] + ': ' + pair[1]);
      }

      // Submit to backend
      const response = await apiClient.post("/booking-transaction", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      if (response.status === 200 || response.status === 201) {
        const bookingTrxId = response.data.data?.booking_trx_id;
        
        // Save transaction data
        localStorage.setItem("lastTransaction", JSON.stringify(response.data.data));
        
        // Clear cart and booking data
        localStorage.removeItem("cart");
        localStorage.removeItem("bookingData");
        localStorage.removeItem("bookingDetails");
        localStorage.removeItem("discountAmount");

        // Show success message
        setSuccessMessage("Payment processed successfully!");

        // Navigate to finished page
        setTimeout(() => {
          navigate(`/booking-finished?trx_id=${bookingTrxId}`);
        }, 1500);
      }
    } catch (error: any) {
      console.error("Error processing payment:", error);
      const errorMsg = error.response?.data?.message || "Payment failed. Please try again.";
      setErrorMessage(errorMsg);
    } finally {
      setSubmitting(false);
    }
  };

  if (!bookingDetails) {
    return <div>Loading...</div>;
  }

  // Calculate totals
  const subtotal = bookingDetails.cart_details.reduce((sum, item) => {
    return sum + item.price * item.cartQuantity;
  }, 0);

  const taxableAmount = subtotal - discountAmount;
  const tax = taxableAmount * 0.11;
  const grandTotal = taxableAmount + tax;
  const totalItems = bookingDetails.items.reduce((sum, item) => sum + item.quantity, 0);

  return (
<main className="mx-auto flex min-h-screen max-w-[640px] flex-col gap-5 bg-[#F6F6F8] pb-[30px]">
  {errorMessage && (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 px-5">
      <div className="flex flex-col gap-5 rounded-3xl bg-white p-[30px] shadow-2xl max-w-[400px] w-full animate-fade-in">
        <div className="flex flex-col items-center gap-3 text-center">
          <div className="flex h-[70px] w-[70px] items-center justify-center rounded-full bg-red-100">
            <svg className="h-10 w-10 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </div>
          <h3 className="text-2xl font-bold text-[#0C0422]">Payment Failed</h3>
          <p className="text-sm leading-[21px] text-[#8C8582]">{errorMessage}</p>
        </div>
        <button
          onClick={() => setErrorMessage("")}
          className="flex w-full items-center justify-center rounded-full bg-cosmetics-gradient-pink-white px-5 py-[14px] transition-all duration-300 hover:shadow-[0px_6px_22px_0px_#FF4D9E82]"
        >
          <strong className="font-semibold text-white">Try Again</strong>
        </button>
      </div>
    </div>
  )}
  {successMessage && (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 px-5">
      <div className="flex flex-col gap-5 rounded-3xl bg-white p-[30px] shadow-2xl max-w-[400px] w-full animate-fade-in">
        <div className="flex flex-col items-center gap-3 text-center">
          <div className="flex h-[70px] w-[70px] items-center justify-center rounded-full bg-green-100">
            <svg className="h-10 w-10 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h3 className="text-2xl font-bold text-[#0C0422]">Payment Success!</h3>
          <p className="text-sm leading-[21px] text-[#8C8582]">{successMessage}</p>
        </div>
        <button
          onClick={() => setSuccessMessage("")}
          className="flex w-full items-center justify-center rounded-full bg-cosmetics-gradient-pink-white px-5 py-[14px] transition-all duration-300 hover:shadow-[0px_6px_22px_0px_#FF4D9E82]"
        >
          <strong className="font-semibold text-white">OK</strong>
        </button>
      </div>
    </div>
  )}
  <section id="NavTop">
    <div className="px-5">
      <div className="mt-5 flex w-full flex-col gap-5 rounded-3xl bg-white pb-[44px] pt-3">
        <div className="relative">
          <button
            onClick={() => navigate("/booking")}
            className="absolute left-3 top-1/2 flex size-[44px] shrink-0 -translate-y-1/2 items-center justify-center rounded-full border border-cosmetics-greylight"
          >
            <img
              src="/assets/images/icons/left.svg"
              alt="icon"
              className="size-5 shrink-0"
            />
          </button>
          <div className="flex flex-col gap-[2px]">
            <h1 className="text-center text-lg font-bold leading-[27px]">
              Payment
            </h1>
            <p className="text-center text-sm leading-[21px] text-cosmetics-grey">
              We’ll give best treat
            </p>
          </div>
        </div>
        <div id="ProgressBar" className="relative px-5">
          <div className="flex">
            <div className="flex flex-col items-center">
              <div className="relative z-10 flex h-[25px] items-center">
                <div className="h-2 w-[60px] rounded-full bg-cosmetics-purple" />
                <div className="absolute right-0 top-0 translate-x-1/2">
                  <div className="flex flex-col items-center gap-[6px]">
                    <div className="flex h-[25px] w-[25px] items-center justify-center rounded-full bg-cosmetics-purple text-xs font-bold leading-[18px] text-white">
                      1
                    </div>
                    <p className="text-xs font-semibold leading-[18px]">
                      Booking
                    </p>
                  </div>
                </div>
              </div>
            </div>
            <div className="relative flex h-[25px] w-full items-center">
              <div className="left-0 h-2 w-1/2 rounded-full bg-cosmetics-purple" />
              <div className="absolute right-1/2 top-0 translate-x-1/2">
                <div className="flex flex-col items-center gap-[6px]">
                  <div className="flex h-[25px] w-[25px] items-center justify-center rounded-full bg-cosmetics-purple text-xs font-bold leading-[18px] text-white">
                    2
                  </div>
                  <p className="text-xs font-semibold leading-[18px]">
                    Payment
                  </p>
                </div>
              </div>
              <div className="right-0 h-2 w-1/2 rounded-full bg-[#EDEDF5]" />
            </div>
            <div className="relative z-10 flex h-[25px] w-[60px] items-center">
              <div className="h-2 w-[60px] rounded-full bg-[#EDEDF5]" />
              <div className="absolute left-0 top-0 -translate-x-1/2">
                <div className="flex flex-col items-center gap-[6px]">
                  <div className="flex h-[25px] w-[25px] items-center justify-center rounded-full bg-[#D8D8E4] text-xs font-bold leading-[18px]">
                    3
                  </div>
                  <p className="text-xs font-semibold leading-[18px]">
                    Delivery
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
  <header>
    <div className="flex flex-col gap-1 px-5">
      <h2 className="text-[26px] font-bold leading-[39px]">Make Payment</h2>
      <p className="text-cosmetics-grey">Data asli harus diberikan amet</p>
    </div>
  </header>
  <section id="Informations" className="px-5">
    <div className="flex flex-col gap-5 rounded-3xl bg-white px-5 py-[30px]">
      <div className="flex items-center justify-between cursor-pointer" onClick={() => toggleSection('paymentDetails')}>
        <div className="flex items-center gap-[10px]">
          <img
            src="/assets/images/icons/information.svg"
            alt="icon"
            className="size-[38px] shrink-0"
          />
          <div className="flex flex-col gap-1">
            <h3 className="font-semibold text-[#0C0422]">Payment Details</h3>
            <p className="text-sm leading-[21px] text-[#8C8582]">
              Sebelum bayar cek lagi
            </p>
          </div>
        </div>
        <button
          type="button"
          className="shrink-0"
        >
          <img
            src="/assets/images/icons/bottom.svg"
            alt="icon"
            className={`size-6 shrink-0 transition-all duration-300 ${expandedSections.paymentDetails ? '' : '-rotate-90'}`}
          />
        </button>
      </div>
      {expandedSections.paymentDetails && (
      <div id="PaymentDetailsJ" className="flex flex-col gap-5">
        <div className="box h-[1px] w-full" />
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-[6px]">
            <img
              src="/assets/images/icons/list.svg"
              alt="icon"
              className="size-5 shrink-0"
            />
            <p>Total Quantity</p>
          </div>
          <strong className="font-semibold">{totalItems} Items</strong>
        </div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-[6px]">
            <img
              src="/assets/images/icons/list.svg"
              alt="icon"
              className="size-5 shrink-0"
            />
            <p>Sub Total</p>
          </div>
          <strong className="font-semibold">
            Rp {subtotal.toLocaleString("id-ID")}
          </strong>
        </div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-[6px]">
            <img
              src="/assets/images/icons/list.svg"
              alt="icon"
              className="size-5 shrink-0"
            />
            <p>Discount Code</p>
          </div>
          <strong className="font-semibold">
            Rp {discountAmount.toLocaleString("id-ID")}
          </strong>
        </div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-[6px]">
            <img
              src="/assets/images/icons/list.svg"
              alt="icon"
              className="size-5 shrink-0"
            />
            <p>Delivery Fee</p>
          </div>
          <strong className="font-semibold">Rp 0 (Promo)</strong>
        </div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-[6px]">
            <img
              src="/assets/images/icons/list.svg"
              alt="icon"
              className="size-5 shrink-0"
            />
            <p>Insurance</p>
          </div>
          <strong className="font-semibold">Included</strong>
        </div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-[6px]">
            <img
              src="/assets/images/icons/list.svg"
              alt="icon"
              className="size-5 shrink-0"
            />
            <p>Tax 11%</p>
          </div>
          <strong className="font-semibold">
            Rp {Math.round(tax).toLocaleString("id-ID")}
          </strong>
        </div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-[6px]">
            <img
              src="/assets/images/icons/list.svg"
              alt="icon"
              className="size-5 shrink-0"
            />
            <p>Grand Total</p>
          </div>
          <strong className="text-[22px] font-bold leading-[33px] text-cosmetics-pink">
            Rp {Math.round(grandTotal).toLocaleString("id-ID")}
          </strong>
        </div>
      </div>
      )}
    </div>
  </section>
  <section id="TrustedEwallets" className="px-5">
    <div className="flex flex-col gap-5 rounded-3xl bg-white px-[14px] py-5">
      <div className="flex items-center justify-between cursor-pointer" onClick={() => toggleSection('ewallets')}>
        <div className="flex items-center gap-[10px]">
          <img
            src="/assets/images/icons/wallet.svg"
            alt="icon"
            className="size-[38px] shrink-0"
          />
          <div className="flex flex-col gap-1">
            <h3 className="font-semibold text-[#0C0422]">Trusted E-Wallets</h3>
            <p className="text-sm leading-[21px] text-[#8C8582]">
              Pilih metode pembayaran
            </p>
          </div>
        </div>
        <button type="button" className="shrink-0">
          <img
            src="/assets/images/icons/bottom.svg"
            alt="icon"
            className={`size-6 shrink-0 transition-all duration-300 ${expandedSections.ewallets ? '' : '-rotate-90'}`}
          />
        </button>
      </div>
      {expandedSections.ewallets && (
      <>
      <div className="box h-[1px] w-full" />
      <div className="flex flex-col gap-3">
        <label className="flex items-center gap-4 cursor-pointer p-3 rounded-lg hover:bg-[#F6F6F8] transition-colors">
          <input
            type="radio"
            name="payment"
            value="e_wallet"
            checked={selectedPayment === "e_wallet"}
            onChange={(e) => setSelectedPayment(e.target.value)}
            className="w-5 h-5"
          />
          <div className="flex items-center gap-3 flex-1">
            <img
              src="/assets/images/thumbnails/gopay.png"
              alt="GoPay"
              className="h-[50px] w-[70px] shrink-0 object-cover"
            />
            <div>
              <h4 className="font-semibold">GoPay</h4>
              <p className="text-sm leading-[21px] text-cosmetics-grey">
                Available
              </p>
            </div>
          </div>
        </label>
        <label className="flex items-center gap-4 cursor-pointer p-3 rounded-lg hover:bg-[#F6F6F8] transition-colors">
          <input
            type="radio"
            name="payment"
            value="e_wallet_ovo"
            checked={selectedPayment === "e_wallet_ovo"}
            onChange={(e) => setSelectedPayment(e.target.value)}
            className="w-5 h-5"
          />
          <div className="flex items-center gap-3 flex-1">
            <img
              src="/assets/images/thumbnails/ovo.png"
              alt="OVO"
              className="h-[50px] w-[70px] shrink-0 object-cover"
            />
            <div>
              <h4 className="font-semibold">OVO Inter</h4>
              <p className="text-sm leading-[21px] text-cosmetics-grey">
                Available
              </p>
            </div>
          </div>
        </label>
        <label className="flex items-center gap-4 cursor-pointer p-3 rounded-lg hover:bg-[#F6F6F8] transition-colors">
          <input
            type="radio"
            name="payment"
            value="e_wallet_linkaja"
            checked={selectedPayment === "e_wallet_linkaja"}
            onChange={(e) => setSelectedPayment(e.target.value)}
            className="w-5 h-5"
          />
          <div className="flex items-center gap-3 flex-1">
            <img
              src="/assets/images/thumbnails/link-aja.png"
              alt="LinkAja"
              className="h-[50px] w-[70px] shrink-0 object-cover"
            />
            <div>
              <h4 className="font-semibold">LinkAja Pro</h4>
              <p className="text-sm leading-[21px] text-cosmetics-grey">
                Available
              </p>
            </div>
          </div>
        </label>
      </div>
      </>
      )}
    </div>
  </section>
  <section id="CashOnDelivery" className="px-5">
    <div className="flex flex-col gap-5 rounded-3xl bg-white px-[14px] py-5">
      <div className="flex items-center justify-between cursor-pointer" onClick={() => toggleSection('cashOnDelivery')}>
        <div className="flex items-center gap-[10px]">
          <img
            src="/assets/images/icons/cash.svg"
            alt="icon"
            className="size-[38px] shrink-0"
          />
          <div className="flex flex-col gap-1">
            <h3 className="font-semibold text-[#0C0422]">Cash on Delivery</h3>
            <p className="text-sm leading-[21px] text-cosmetics-grey">
              Bayar saat barang tiba
            </p>
          </div>
        </div>
        <button type="button" className="shrink-0">
          <img
            src="/assets/images/icons/bottom.svg"
            alt="icon"
            className={`size-6 shrink-0 transition-all duration-300 ${expandedSections.cashOnDelivery ? '' : '-rotate-90'}`}
          />
        </button>
      </div>
      {expandedSections.cashOnDelivery && (
      <>
      <div className="box h-[1px] w-full" />
      <label className="flex items-center gap-4 cursor-pointer">
        <input
          type="radio"
          name="payment"
          value="cash_on_delivery"
          checked={selectedPayment === "cash_on_delivery"}
          onChange={(e) => setSelectedPayment(e.target.value)}
          className="w-5 h-5"
        />
        <div>
          <p className="font-semibold">Pembayaran saat barang sampai</p>
          <p className="text-sm leading-[21px] text-cosmetics-grey">
            Gratis ongkos kirim untuk transaksi ini
          </p>
        </div>
      </label>
      </>
      )}
    </div>
  </section>
  <section id="BankTransfer" className="px-5">
    <div className="flex flex-col gap-5 rounded-3xl bg-white px-[14px] py-5">
      <div className="flex items-center justify-between cursor-pointer" onClick={() => toggleSection('bankTransfer')}>
        <div className="flex items-center gap-[10px]">
          <img
            src="/assets/images/icons/banktf.svg"
            alt="icon"
            className="size-[38px] shrink-0"
          />
          <div className="flex flex-col gap-1">
            <h3 className="font-semibold text-[#0C0422]">Bank Transfer</h3>
            <p className="text-sm leading-[21px] text-[#8C8582]">
              Transfer ke rekening kami
            </p>
          </div>
        </div>
        <button type="button" className="shrink-0">
          <img
            src="/assets/images/icons/bottom.svg"
            alt="icon"
            className={`size-6 shrink-0 transition-all duration-300 ${expandedSections.bankTransfer ? '' : '-rotate-90'}`}
          />
        </button>
      </div>
      {expandedSections.bankTransfer && (
      <>
      <div className="box h-[1px] w-full" />
      <div className="flex flex-col gap-4">
        <label className="flex items-center gap-4 cursor-pointer p-3 rounded-lg hover:bg-[#F6F6F8] transition-colors">
          <input
            type="radio"
            name="payment"
            value="bank_transfer_bca"
            checked={selectedPayment === "bank_transfer_bca"}
            onChange={(e) => setSelectedPayment(e.target.value)}
            className="w-5 h-5"
          />
          <div className="flex items-start gap-3 flex-1">
            <img
              src="/assets/images/thumbnails/bca.png"
              alt="BCA"
              className="h-[50px] w-[70px] shrink-0 object-cover"
            />
            <div>
              <h4 className="text-sm leading-[21px] text-cosmetics-grey">
                Bank Central Asia
              </h4>
              <strong className="font-semibold">9893981092</strong>
              <p className="text-sm leading-[21px] text-cosmetics-grey">
                PT Shayna Beauty
              </p>
            </div>
          </div>
        </label>
        <label className="flex items-center gap-4 cursor-pointer p-3 rounded-lg hover:bg-[#F6F6F8] transition-colors">
          <input
            type="radio"
            name="payment"
            value="bank_transfer_mandiri"
            checked={selectedPayment === "bank_transfer_mandiri"}
            onChange={(e) => setSelectedPayment(e.target.value)}
            className="w-5 h-5"
          />
          <div className="flex items-start gap-3 flex-1">
            <img
              src="/assets/images/thumbnails/mandiri.png"
              alt="Mandiri"
              className="h-[50px] w-[70px] shrink-0 object-cover"
            />
            <div>
              <h4 className="text-sm leading-[21px] text-cosmetics-grey">
                Bank Mandiri
              </h4>
              <strong className="font-semibold">193084820912</strong>
              <p className="text-sm leading-[21px] text-cosmetics-grey">
                PT Shayna Beauty
              </p>
            </div>
          </div>
        </label>
      </div>
      </>
      )}
    </div>
  </section>
  <section id="CreditCard" className="px-5">
    <div className="flex flex-col gap-5 rounded-3xl bg-white px-[14px] py-5">
      <div className="flex items-center justify-between cursor-pointer" onClick={() => toggleSection('creditCard')}>
        <div className="flex items-center gap-[10px]">
          <img
            src="/assets/images/icons/banktf.svg"
            alt="icon"
            className="size-[38px] shrink-0"
          />
          <div className="flex flex-col gap-1">
            <h3 className="font-semibold text-[#0C0422]">Credit Card</h3>
            <p className="text-sm leading-[21px] text-[#8C8582]">
              Visa, Mastercard, atau Amex
            </p>
          </div>
        </div>
        <button type="button" className="shrink-0">
          <img
            src="/assets/images/icons/bottom.svg"
            alt="icon"
            className={`size-6 shrink-0 transition-all duration-300 ${expandedSections.creditCard ? '' : '-rotate-90'}`}
          />
        </button>
      </div>
      {expandedSections.creditCard && (
      <>
      <div className="box h-[1px] w-full" />
      <label className="flex items-center gap-4 cursor-pointer">
        <input
          type="radio"
          name="payment"
          value="credit_card"
          checked={selectedPayment === "credit_card"}
          onChange={(e) => setSelectedPayment(e.target.value)}
          className="w-5 h-5"
        />
        <div>
          <p className="font-semibold">Bayar dengan Kartu Kredit</p>
          <p className="text-sm leading-[21px] text-cosmetics-grey">
            Visa, Mastercard, atau American Express
          </p>
        </div>
      </label>
      </>
      )}
    </div>
  </section>
  <section id="PaymentConfirmation" className="px-5">
    <div className="flex flex-col gap-5 rounded-3xl bg-white px-[14px] py-5">
      <div className="flex items-center justify-between cursor-pointer" onClick={() => toggleSection('paymentConfirmation')}>
        <div className="flex items-center gap-[10px]">
          <img
            src="/assets/images/icons/information.svg"
            alt="icon"
            className="size-[38px] shrink-0"
          />
          <div className="flex flex-col gap-1">
            <h3 className="font-semibold text-[#0C0422]">
              Payment Confirmation
            </h3>
            <p className="text-sm leading-[21px] text-[#8C8582]">
              Review dan konfirmasi pembayaran Anda
            </p>
          </div>
        </div>
        <button type="button" className="shrink-0">
          <img
            src="/assets/images/icons/bottom.svg"
            alt="icon"
            className={`size-6 shrink-0 transition-all duration-300 ${expandedSections.paymentConfirmation ? '' : '-rotate-90'}`}
          />
        </button>
      </div>
      {expandedSections.paymentConfirmation && (
      <>
      <div className="box h-[1px] w-full" />
      <div className="flex flex-col gap-4 text-sm">
        <div className="flex items-center justify-between">
          <span className="text-cosmetics-grey">Payment Method:</span>
          <strong className="font-semibold capitalize">
            {selectedPayment.replace(/_/g, " ")}
          </strong>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-cosmetics-grey">Customer Name:</span>
          <strong className="font-semibold">{bookingDetails?.customer.name}</strong>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-cosmetics-grey">Total Amount:</span>
          <strong className="font-semibold text-cosmetics-pink">
            Rp {Math.round(grandTotal).toLocaleString("id-ID")}
          </strong>
        </div>
      </div>
      </>
      )}
    </div>
  </section>
  <section id="ProofOfPayment" className="px-5">
    <div className="flex flex-col gap-5 rounded-3xl bg-white px-[14px] py-5">
      <div className="flex items-center justify-between cursor-pointer" onClick={() => toggleSection('proofOfPayment')}>
        <div className="flex items-center gap-[10px]">
          <img
            src="/assets/images/icons/information.svg"
            alt="icon"
            className="size-[38px] shrink-0"
          />
          <div className="flex flex-col gap-1">
            <h3 className="font-semibold text-[#0C0422]">
              Proof of Payment
            </h3>
            <p className="text-sm leading-[21px] text-[#8C8582]">
              Upload bukti transfer atau konfirmasi pembayaran
            </p>
          </div>
        </div>
        <button type="button" className="shrink-0">
          <img
            src="/assets/images/icons/bottom.svg"
            alt="icon"
            className={`size-6 shrink-0 transition-all duration-300 ${expandedSections.proofOfPayment ? '' : '-rotate-90'}`}
          />
        </button>
      </div>
      {expandedSections.proofOfPayment && (
      <>
      <div className="box h-[1px] w-full" />
      <label className="flex flex-col gap-[6px]">
        <h4 className="font-semibold text-[#030504]">Upload Bukti Pembayaran</h4>
        <div className="group relative flex h-[54px] items-center justify-center rounded-full bg-[#E0E0EC] transition-all duration-300 focus-within:bg-cosmetics-gradient-purple-pink">
          <div className="h-[calc(100%_-_2px)] w-[calc(100%_-_2px)] rounded-full bg-[#F6F6F8] transition-all duration-300 focus-within:h-[calc(100%_-_4px)] focus-within:w-[calc(100%_-_4px)]">
            <p
              id="upload"
              className="absolute left-[57px] top-1/2 -translate-y-1/2 py-[15px] text-[#ACACB9]"
            >
              {proofFile ? proofFile.name : "Add an attachment"}
            </p>
            <input
              type="file"
              name="file-upload"
              id="file-upload"
              onChange={handleFileChange}
              accept=".jpg,.jpeg,.png,.pdf"
              className="absolute top-1/2 w-full -translate-y-1/2 rounded-full py-[15px] pl-[57px] pr-[13px] font-semibold text-[#030504] opacity-0 file:hidden focus:outline-none"
            />
            <div className="absolute left-[14px] top-1/2 flex w-[35px] -translate-y-1/2 justify-between">
              <img
                src="/assets/images/icons/list.svg"
                alt="icon"
                className="size-[24px] shrink-0"
              />
              <span className="h-[26px] w-px bg-[#E0E0EC] transition-all duration-300 group-focus-within:bg-cosmetics-gradient-purple-pink" />
            </div>
          </div>
        </div>
        {formErrors.file && (
          <p className="text-sm leading-[21px] text-[#E70011]">
            {formErrors.file}
          </p>
        )}
        <p className="text-xs leading-[18px] text-cosmetics-grey">
          Format: JPG, PNG, PDF | Ukuran max: 5MB
        </p>
      </label>
      </>
      )}
    </div>
  </section>
  <section className="px-5">
    <button
      onClick={handlePayment}
      disabled={submitting}
      className="flex w-full items-center justify-between rounded-full bg-cosmetics-gradient-pink-white px-5 py-[14px] transition-all duration-300 hover:shadow-[0px_6px_22px_0px_#FF4D9E82] disabled:opacity-50"
    >
      <strong className="font-semibold text-white">
        {submitting ? "Processing..." : "Confirm Payment"}
      </strong>
      <img
        src="/assets/images/icons/right.svg"
        alt="icon"
        className="size-[24px] shrink-0"
      />
    </button>
  </section>
</main>

  );
}
