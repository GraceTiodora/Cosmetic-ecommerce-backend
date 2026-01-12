import { useState, useEffect } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import type { BookingDetails } from "../types/type";
import apiClient from "../services/apiService";

export default function MyBookingDetails() {
  // const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [booking, setBooking] = useState<BookingDetails | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchCosmeticDetail = async (cosmetic_id: number) => {
      try {
        const response = await apiClient.get(`/cosmetic/${cosmetic_id}`);
        return response.data.data;
      } catch (err) {
        console.error("Gagal fetch cosmetic detail", cosmetic_id, err);
        return null;
      }
    };

    const fetchBookingData = async () => {
      try {
        // Try to get data from localStorage first
        const cachedBooking = localStorage.getItem("currentBooking");
        let bookingData = null;
        if (cachedBooking) {
          const parsed = JSON.parse(cachedBooking);
          bookingData = parsed;
        } else {
          // If not in localStorage, fetch from API using URL params
          const bookingId = searchParams.get("booking_id");
          const email = searchParams.get("email");
          if (!bookingId || !email) {
            setError("Booking ID atau Email tidak ditemukan");
            setIsLoading(false);
            return;
          }
          const response = await apiClient.get(`/booking-transaction/${bookingId}`, {
            params: { email }
          });
          bookingData = response.data?.data;
        }

        if (!bookingData) {
          setError("Data booking tidak ditemukan");
          setIsLoading(false);
          return;
        }

        // Lengkapi data cosmetic jika belum ada
        const details = bookingData.transaction_details || [];
        const updatedDetails = await Promise.all(details.map(async (item: any) => {
          if (!item.cosmetic) {
            const cosmetic = await fetchCosmeticDetail(item.cosmetic_id);
            return { ...item, cosmetic };
          }
          return item;
        }));
        const updatedBooking = { ...bookingData, transaction_details: updatedDetails };
        setBooking(updatedBooking);
        localStorage.setItem("currentBooking", JSON.stringify(updatedBooking));
      } catch (err: any) {
        console.error("Error fetching booking:", err);
        setError(err.response?.data?.message || "Gagal memuat data booking");
      } finally {
        setIsLoading(false);
      }
    };

    fetchBookingData();
  }, [searchParams]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const getStatusBadge = (isPaid: boolean) => {
    if (isPaid) {
      return (
        <span className="rounded-full bg-[#099954] px-[10px] py-1 text-xs font-semibold leading-[18px] text-white">
          SUCCESS
        </span>
      );
    }
    return (
      <span className="rounded-full bg-[#FF9D2A] px-[10px] py-1 text-xs font-semibold leading-[18px]">
        PENDING
      </span>
    );
  };

  const totalQuantity = booking?.transaction_details.reduce((sum, item) => sum + item.quantity, 0) || 0;

  const STORAGE_URL = import.meta.env.VITE_REACT_STORAGE_URL;

  if (isLoading) {
    return (
      <main className="mx-auto flex flex-col min-h-screen max-w-[640px] bg-[#F6F6F8] items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cosmetics-pink"></div>
          <p className="text-cosmetics-grey">Memuat data booking...</p>
        </div>
      </main>
    );
  }

  if (error || !booking) {
    return (
      <main className="mx-auto flex flex-col min-h-screen max-w-[640px] bg-[#F6F6F8]">
        <section id="NavTop">
          <div className="relative mt-5 px-5">
            <div className="flex w-full items-center justify-between rounded-3xl bg-white px-3 py-3">
              <Link to="/my-orders">
                <div className="flex size-[44px] shrink-0 items-center justify-center rounded-full border border-cosmetics-greylight">
                  <img
                    src="/assets/images/icons/left.svg"
                    alt="icon"
                    className="size-5 shrink-0"
                  />
                </div>
              </Link>
              <div className="flex flex-col gap-[2px]">
                <h1 className="text-center text-lg font-bold leading-[27px]">
                  My Order Details
                </h1>
                <p className="text-center text-sm leading-[21px] text-cosmetics-grey">
                  We'll give you the best one
                </p>
              </div>
              <div className="flex size-[44px] shrink-0"></div>
            </div>
          </div>
        </section>
        <section id="NotFound" className="px-5 my-auto">
          <div className="flex flex-col items-center gap-[30px]">
            <img
              src="/assets/images/icons/car-black.svg"
              alt="icon"
              className="size-[70px] shrink-0"
            />
            <div className="flex flex-col gap-1">
              <h2 className="text-center text-[26px] font-bold leading-[39px]">
                Order Not Found
              </h2>
              <p className="text-center leading-[26px]">
                {error || "Silahkan periksa transaksi dengan kode booking dan email yang berbeda"}
              </p>
            </div>
            <Link to="/my-orders" className="px-5">
              <div className="w-full rounded-full bg-cosmetics-gradient-pink-white px-5 py-[14px] transition-all duration-300 hover:shadow-[0px_6px_22px_0px_#FF4D9E82]">
                <strong className="font-semibold text-white">
                  Find Other Booking
                </strong>
              </div>
            </Link>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="mx-auto flex flex-col min-h-screen max-w-[640px] bg-[#F6F6F8]">
      <section id="NavTop">
        <div className="relative mt-5 px-5">
          <div className="flex w-full items-center justify-between rounded-3xl bg-white px-3 py-3">
            <Link to="/my-orders">
              <div className="flex size-[44px] shrink-0 items-center justify-center rounded-full border border-cosmetics-greylight">
                <img
                  src="/assets/images/icons/left.svg"
                  alt="icon"
                  className="size-5 shrink-0"
                />
              </div>
            </Link>
            <div className="flex flex-col gap-[2px]">
              <h1 className="text-center text-lg font-bold leading-[27px]">
                My Order Details
              </h1>
              <p className="text-center text-sm leading-[21px] text-cosmetics-grey">
                We'll give you the best one
              </p>
            </div>
            <div className="flex size-[44px] shrink-0"></div>
          </div>
        </div>
      </section>

      <div className="flex flex-col gap-5 pb-[50px] mt-5">
        {/* Product Purchased Section */}
        <section id="ProductPurchased" className="px-5">
          <div className="flex flex-col gap-5 rounded-3xl bg-white px-5 py-[30px]">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-[10px]">
                <img
                  src="/assets/images/icons/guarantee.svg"
                  alt="icon"
                  className="size-[38px] shrink-0"
                />
                <div className="flex flex-col gap-1">
                  <h2 className="font-semibold">Product Purchased</h2>
                  <p className="text-sm leading-[21px] text-cosmetics-grey">
                    Anda membeli produk berikut
                  </p>
                </div>
              </div>
            </div>
            <div className="flex flex-col gap-5">
              <div className="box h-[1px] w-full" />
              {booking.transaction_details.map((item) => (
                item.cosmetic && item.cosmetic.brand ? (
                  <div
                    key={item.id}
                    className="flex h-[143px] items-center justify-center rounded-3xl bg-cosmetics-greylight p-px transition-all duration-300 hover:bg-cosmetics-gradient-purple-pink hover:p-[2px]"
                  >
                    <div className="flex h-full w-full flex-col justify-center gap-[12px] rounded-[23px] bg-white px-4 transition-all duration-300 hover:rounded-[22px]">
                      <div className="flex items-center gap-4">
                        <div className="flex size-[60px] shrink-0 items-center justify-center">
                          <img
                            src={`${STORAGE_URL}/${item.cosmetic.thumbnail}`}
                            alt={item.cosmetic.name}
                            className="h-full w-full object-contain"
                          />
                        </div>
                        <div className="flex flex-col gap-[6px]">
                          <h4 className="text-xs leading-[18px] text-cosmetics-purple">
                            {item.cosmetic.brand.name?.toUpperCase()}
                          </h4>
                          <h3 className="line-clamp-2 h-[42px] w-full text-sm font-semibold leading-[21px]">
                            {item.cosmetic.name}
                          </h3>
                        </div>
                      </div>
                      <div className="flex w-full items-center justify-between">
                        <strong className="text-sm font-semibold leading-[21px] text-cosmetics-pink">
                          {formatCurrency(item.price)}
                        </strong>
                        <div className="rounded-full bg-[#F6F6F8] px-[12px] py-[6px]">
                          <p className="text-sm font-semibold leading-[21px]">
                            {item.quantity} qty
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div key={item.id} className="flex h-[143px] items-center justify-center rounded-3xl bg-cosmetics-greylight p-px">
                    <div className="flex h-full w-full flex-col justify-center gap-[12px] rounded-[23px] bg-white px-4">
                      <div className="flex items-center gap-4">
                        <div className="flex size-[60px] shrink-0 items-center justify-center bg-gray-200" />
                        <div className="flex flex-col gap-[6px]">
                          <h4 className="text-xs leading-[18px] text-cosmetics-purple">Unknown Brand</h4>
                          <h3 className="line-clamp-2 h-[42px] w-full text-sm font-semibold leading-[21px]">Unknown Product</h3>
                        </div>
                      </div>
                      <div className="flex w-full items-center justify-between">
                        <strong className="text-sm font-semibold leading-[21px] text-cosmetics-pink">
                          {formatCurrency(item.price)}
                        </strong>
                        <div className="rounded-full bg-[#F6F6F8] px-[12px] py-[6px]">
                          <p className="text-sm font-semibold leading-[21px]">
                            {item.quantity} qty
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                )
              ))}
            </div>
          </div>
        </section>

        {/* Payment Details Section */}
        <section id="PaymentDetails" className="px-5">
          <div className="flex flex-col gap-5 rounded-3xl bg-white px-5 py-[30px]">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-[10px]">
                <img
                  src="/assets/images/icons/information.svg"
                  alt="icon"
                  className="size-[38px] shrink-0"
                />
                <div className="flex flex-col gap-1">
                  <h2 className="font-semibold">Payment Details</h2>
                  <p className="text-sm leading-[21px] text-cosmetics-grey">
                    Details yang telah dibayar
                  </p>
                </div>
              </div>
            </div>
            <div className="flex flex-col gap-5">
              <div className="box h-[1px] w-full" />
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-[6px]">
                  <img
                    src="/assets/images/icons/list.svg"
                    alt="icon"
                    className="size-5 shrink-0"
                  />
                  <p>Status</p>
                </div>
                {getStatusBadge(booking.is_paid)}
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-[6px]">
                  <img
                    src="/assets/images/icons/list.svg"
                    alt="icon"
                    className="size-5 shrink-0"
                  />
                  <p>Booking ID</p>
                </div>
                <strong className="font-semibold">{booking.booking_trx_id}</strong>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-[6px]">
                  <img
                    src="/assets/images/icons/list.svg"
                    alt="icon"
                    className="size-5 shrink-0"
                  />
                  <p>Total Quantity</p>
                </div>
                <strong className="font-semibold">{totalQuantity} Items</strong>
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
                <strong className="font-semibold">{formatCurrency(booking.sub_total_amount)}</strong>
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
                <strong className="font-semibold">{formatCurrency(booking.total_tax_amount)}</strong>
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
                  {formatCurrency(booking.total_amount)}
                </strong>
              </div>
            </div>
          </div>
        </section>

        {/* Progress Bar Section */}
        <section id="ProgressBar" className="relative flex items-center gap-5 px-5">
          <div className="progress-bar flex flex-col justify-center">
            <div className="relative z-10 flex w-4 flex-col items-center">
              <div className="absolute top-0 size-4 -translate-y-1/2 rounded-full bg-[#360CAC]" />
              <div className="h-[105px] w-1 rounded-full bg-[#360CAC]" />
            </div>
            <div className="relative z-10 flex w-4 flex-col items-center">
              <div className={`absolute top-0 size-4 -translate-y-1/2 rounded-full ${booking.is_paid ? 'bg-[#360CAC]' : 'bg-[#E0E0EC]'}`} />
              <div className={`h-[110px] w-1 rounded-full ${booking.is_paid ? 'bg-[#360CAC]' : 'bg-[#E0E0EC]'}`} />
            </div>
            <div className="relative z-10 flex w-4 flex-col items-center">
              <div className="absolute top-0 size-4 -translate-y-1/2 rounded-full bg-[#E0E0EC]" />
            </div>
          </div>
          <div className="flex w-full flex-col gap-5">
            <div className="flex items-center gap-[10px] rounded-3xl bg-white p-5">
              <img
                src="/assets/images/icons/guarantee.svg"
                alt="icon"
                className="size-[38px] shrink-0"
              />
              <div className="flex flex-col gap-1">
                <h3 className="font-semibold">Booking Created</h3>
                <p className="text-sm leading-[21px] text-cosmetics-grey">
                  Booking Anda telah dibuat
                </p>
              </div>
            </div>
            <div className="flex items-center gap-[10px] rounded-3xl bg-white p-5">
              <img
                src="/assets/images/icons/banktf.svg"
                alt="icon"
                className="size-[38px] shrink-0"
              />
              <div className="flex flex-col gap-1">
                <h3 className="font-semibold">
                  {booking.is_paid ? "Payment Verified" : "Verifying Payment"}
                </h3>
                <p className="text-sm leading-[21px] text-cosmetics-grey">
                  {booking.is_paid ? "Pembayaran sudah dikonfirmasi" : "Sedang memastikan pembayaran masuk"}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-[10px] rounded-3xl bg-white p-5">
              <img
                src="/assets/images/icons/shippingto.svg"
                alt="icon"
                className="size-[38px] shrink-0"
              />
              <div className="flex flex-col gap-1">
                <h3 className="font-semibold">Shipping Now</h3>
                <p className="text-sm leading-[21px] text-cosmetics-grey">
                  Produk sedang diantarkan
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Personal Information Section */}
        <section id="PersonalInformations" className="px-5">
          <div className="flex flex-col gap-5 rounded-3xl bg-white px-5 py-[30px]">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-[10px]">
                <img
                  src="/assets/images/icons/information.svg"
                  alt="icon"
                  className="size-[38px] shrink-0"
                />
                <div className="flex flex-col gap-1">
                  <h2 className="font-semibold">Personal Informations</h2>
                  <p className="text-sm leading-[21px] text-cosmetics-grey">
                    Barang akan kami kirim
                  </p>
                </div>
              </div>
            </div>
            <div className="flex flex-col gap-5">
              <div className="box h-[1px] w-full" />
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-[6px]">
                  <img
                    src="/assets/images/icons/profil.svg"
                    alt="icon"
                    className="size-5 shrink-0"
                  />
                  <p>Name</p>
                </div>
                <strong className="font-semibold">{booking.name}</strong>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-[6px]">
                  <img
                    src="/assets/images/icons/phone.svg"
                    alt="icon"
                    className="size-5 shrink-0"
                  />
                  <p>Phone</p>
                </div>
                <strong className="font-semibold">{booking.phone}</strong>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-[6px]">
                  <img
                    src="/assets/images/icons/mail.svg"
                    alt="icon"
                    className="size-5 shrink-0"
                  />
                  <p>Email</p>
                </div>
                <strong className="font-semibold">{booking.email}</strong>
              </div>
              <div className="box h-[1px] w-full" />
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-[6px]">
                  <img
                    src="/assets/images/icons/city.svg"
                    alt="icon"
                    className="size-5 shrink-0"
                  />
                  <p>City</p>
                </div>
                <strong className="font-semibold">{booking.city}</strong>
              </div>
              <div className="flex flex-col gap-2">
                <div className="flex items-center gap-[6px]">
                  <img
                    src="/assets/images/icons/apartment.svg"
                    alt="icon"
                    className="size-5 shrink-0"
                  />
                  <p>Home Address</p>
                </div>
                <strong className="font-semibold">{booking.address}</strong>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-[6px]">
                  <img
                    src="/assets/images/icons/location.svg"
                    alt="icon"
                    className="size-5 shrink-0"
                  />
                  <p>Post Code</p>
                </div>
                <strong className="font-semibold">{booking.post_code}</strong>
              </div>
            </div>
          </div>
        </section>

        {/* Call Service Center Button */}
        <a href="tel:+6281234567890" className="px-5">
          <div className="flex w-full items-center justify-between rounded-full bg-cosmetics-gradient-pink-white px-5 py-[14px] transition-all duration-300 hover:shadow-[0px_6px_22px_0px_#FF4D9E82]">
            <strong className="font-semibold text-white">
              Call Service Center
            </strong>
            <img
              src="/assets/images/icons/tel.svg"
              alt="icon"
              className="size-[24px] shrink-0"
            />
          </div>
        </a>
      </div>
      {/* Bottom Navigation Bar */}
      <nav className="fixed bottom-0 left-0 right-0 z-30 mx-auto w-full">
        <div className="mx-auto max-w-[640px]">
          <div className="h-[89px] bg-white px-[30px] shadow-[0px_-4px_30px_0px_#1107260D]">
            <ul className="flex justify-between">
              <li className="flex items-center">
                <Link to="/">
                  <div className="flex w-[50px] flex-col items-center gap-1">
                    <img
                      src="/assets/images/icons/browse-black.svg"
                      alt="icon"
                      className="size-6 shrink-0"
                    />
                    <p className="text-sm leading-[21px]">Browse</p>
                  </div>
                </Link>
              </li>
              <li className="flex items-center">
                <Link to="/my-orders">
                  <div className="flex w-[50px] flex-col items-center gap-1">
                    <img
                      src="/assets/images/icons/car-pink.svg"
                      alt="icon"
                      className="size-6 shrink-0"
                    />
                    <p className="text-sm font-semibold leading-[21px] text-cosmetics-pink">
                      Orders
                    </p>
                  </div>
                </Link>
              </li>
              <li>
                <Link to="/" className="relative -top-[23px]">
                  <div className="relative flex h-[80px] w-[80px] items-center justify-center rounded-full bg-[#F5F5F7]">
                    <div className="flex size-[65px] items-center justify-center rounded-full bg-cosmetics-gradient-pink-white transition-shadow duration-300 hover:shadow-[0px_6px_10px_0px_#FF4D9E6E]">
                      <img
                        src="/assets/images/icons/video.svg"
                        alt="icon"
                        className="size-[30px] shrink-0"
                      />
                    </div>
                  </div>
                </Link>
              </li>
              <li className="flex items-center">
                <Link to="/perks">
                  <div className="flex w-[50px] flex-col items-center gap-1">
                    <img
                      src="/assets/images/icons/gift.svg"
                      alt="Perks icon"
                      className="size-6 shrink-0"
                    />
                    <p className="text-sm leading-[21px]">Perks</p>
                  </div>
                </Link>
              </li>
              <li className="flex items-center">
                <Link to="/helps">
                  <div className="flex w-[50px] flex-col items-center gap-1">
                    <img
                      src="/assets/images/icons/help.svg"
                      alt="Helps icon"
                      className="size-6 shrink-0"
                    />
                    <p className="text-sm leading-[21px]">Helps</p>
                  </div>
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </nav>
    </main>
  );
}
