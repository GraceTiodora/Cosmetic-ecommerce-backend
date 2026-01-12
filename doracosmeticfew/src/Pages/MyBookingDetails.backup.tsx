import { useState, useEffect } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import apiClient from "../services/apiService";
import { BookingDetails } from "../types/type";

const STORAGE_URL = import.meta.env.VITE_REACT_STORAGE_URL;

export default function MyBookingDetails() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [booking, setBooking] = useState<BookingDetails | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchBookingDetails = async () => {
      try {
        // Get booking data from localStorage first
        const storedBooking = localStorage.getItem("currentBooking");
        if (storedBooking) {
          const bookingData = JSON.parse(storedBooking);
          setBooking(bookingData);
          setIsLoading(false);
          return;
        }

        // If not in localStorage, try to fetch from API using query params
        const bookingId = searchParams.get("booking_id");
        const email = searchParams.get("email");

        if (!bookingId || !email) {
          setError("Booking ID dan Email tidak ditemukan");
          setIsLoading(false);
          return;
        }

        const response = await apiClient.get(`/booking-transaction/${bookingId}`, {
          params: { email: email }
        });

        if (response.data && response.data.data) {
          setBooking(response.data.data);
          localStorage.setItem("currentBooking", JSON.stringify(response.data.data));
        } else {
          setError("Data booking tidak ditemukan");
        }
      } catch (err: any) {
        console.error("Error fetching booking:", err);
        setError("Gagal mengambil data booking. Silakan coba lagi.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchBookingDetails();
  }, [searchParams]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount).replace('IDR', 'Rp');
  };

  const getStatusBadge = (isPaid: boolean) => {
    if (isPaid) {
      return (
        <span className="rounded-full bg-[#17CE89] px-[10px] py-1 text-xs font-semibold leading-[18px] text-white">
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

  if (isLoading) {
    return (
      <main className="mx-auto flex flex-col min-h-screen max-w-[640px] bg-[#F6F6F8] items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cosmetics-purple"></div>
          <p className="text-cosmetics-grey">Loading...</p>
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
              <div className="size-[44px]"></div>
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
            <Link to="/my-orders" className="px-5 w-full">
              <div className="w-full rounded-full bg-cosmetics-gradient-pink-white px-5 py-[14px] transition-all duration-300 hover:shadow-[0px_6px_22px_0px_#FF4D9E82]">
                <strong className="font-semibold text-white text-center block">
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
        <a href="view-orders.html">
          <div className="flex size-[44px] shrink-0 items-center justify-center rounded-full border border-cosmetics-greylight">
            <img
              src="assets/images/icons/left.svg"
              alt="icon"
              className="size-5 shrink-0"
            />
          </div>
        </a>
        <div className="flex flex-col gap-[2px]">
          <h1 className="text-center text-lg font-bold leading-[27px]">
            My Order Details
          </h1>
          <p className="text-center text-sm leading-[21px] text-cosmetics-grey">
            We’ll give you the best one
          </p>
        </div>
        <a href="">
          <div className="flex size-[44px] shrink-0 items-center justify-center rounded-full border border-cosmetics-greylight">
            <img
              src="assets/images/icons/folder.svg"
              alt="icon"
              className="size-5 shrink-0"
            />
          </div>
        </a>
      </div>
    </div>
  </section>
  <section id="NotFound" className="px-5 my-auto">
    <div className="flex flex-col items-center gap-[30px]">
      <img
        src="assets/images/icons/car-black.svg"
        alt="icon"
        className="size-[70px] shrink-0"
      />
      <div className="flex flex-col gap-1">
        <h2 className="text-center text-[26px] font-bold leading-[39px]">
          Order Not Found
        </h2>
        <p className="text-center leading-[26px]">
          Silahkan periksa transaksi dengan kode <br /> booking dan email yang
          berbeda
        </p>
      </div>
      <a href="booking-finished-search.html" className="px-5">
        <div className="w-full rounded-full bg-cosmetics-gradient-pink-white px-5 py-[14px] transition-all duration-300 hover:shadow-[0px_6px_22px_0px_#FF4D9E82]">
          <strong className="font-semibold text-white">
            Find Other Booking
          </strong>
        </div>
      </a>
    </div>
  </section>
  <div className="flex flex-col gap-5 pb-[50px] mt-5">
    <div id="Pending" className="flex flex-col gap-5">
      <section id="ProductPurchased" className="px-5">
        <div className="flex flex-col gap-5 rounded-3xl bg-white px-5 py-[30px]">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-[10px]">
              <img
                src="assets/images/icons/guarantee.svg"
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
            <button
              type="button"
              data-expand="ProductPurchasedPendingJ"
              className="shrink-0"
            >
              <img
                src="assets/images/icons/bottom.svg"
                alt="icon"
                className="size-6 shrink-0"
              />
            </button>
          </div>
          <div id="ProductPurchasedPendingJ" className="flex flex-col gap-5">
            <div className="box h-[1px] w-full" />
            <div className="flex h-[143px] items-center justify-center rounded-3xl bg-cosmetics-greylight p-px transition-all duration-300 hover:bg-cosmetics-gradient-purple-pink hover:p-[2px]">
              <div className="flex h-full w-full flex-col justify-center gap-[12px] rounded-[23px] bg-white px-4 transition-all duration-300 hover:rounded-[22px]">
                <div className="flex items-center gap-4">
                  <div className="flex size-[60px] shrink-0 items-center justify-center">
                    <img
                      src="assets/images/thumbnails/lipstick.png"
                      alt="image"
                      className="h-full w-full object-contain"
                    />
                  </div>
                  <div className="flex flex-col gap-[6px]">
                    <h4 className="text-xs leading-[18px] text-cosmetics-purple">
                      MAYBELINA
                    </h4>
                    <h3 className="line-clamp-2 h-[42px] w-full text-sm font-semibold leading-[21px]">
                      Lipstick Golden Pinky Oil Without Amet Dolor Sii
                    </h3>
                  </div>
                </div>
                <div className="flex w-full items-center justify-between">
                  <strong className="text-sm font-semibold leading-[21px] text-cosmetics-pink">
                    Rp 28.540.000
                  </strong>
                  <div className="rounded-full bg-[#F6F6F8] px-[12px] py-[6px]">
                    <p className="text-sm font-semibold leading-[21px]">
                      199 qty
                    </p>
                  </div>
                </div>
              </div>
            </div>
            <div className="flex h-[143px] items-center justify-center rounded-3xl bg-cosmetics-greylight p-px transition-all duration-300 hover:bg-cosmetics-gradient-purple-pink hover:p-[2px]">
              <div className="flex h-full w-full flex-col justify-center gap-[12px] rounded-[23px] bg-white px-4 transition-all duration-300 hover:rounded-[22px]">
                <div className="flex items-center gap-4">
                  <div className="flex size-[60px] shrink-0 items-center justify-center">
                    <img
                      src="assets/images/thumbnails/coverblur.png"
                      alt=""
                      className="h-full w-full object-contain"
                    />
                  </div>
                  <div className="flex flex-col gap-[6px]">
                    <h4 className="text-xs leading-[18px] text-cosmetics-purple">
                      SOOMETHINK
                    </h4>
                    <h3 className="line-clamp-2 h-[42px] w-full text-sm font-semibold leading-[21px]">
                      Bedak Halus Anti Acnes
                    </h3>
                  </div>
                </div>
                <div className="flex w-full items-center justify-between">
                  <strong className="text-sm font-semibold leading-[21px] text-cosmetics-pink">
                    Rp 28.540.000
                  </strong>
                  <div className="rounded-full bg-[#F6F6F8] px-[12px] py-[6px]">
                    <p className="text-sm font-semibold leading-[21px]">
                      22 qty
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      <section id="PaymentDetails" className="px-5">
        <div className="flex flex-col gap-5 rounded-3xl bg-white px-5 py-[30px]">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-[10px]">
              <img
                src="assets/images/icons/information.svg"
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
            <button
              type="button"
              className="shrink-0"
              data-expand="PaymentDetailsPendingJ"
            >
              <img
                src="assets/images/icons/bottom.svg"
                alt="icon"
                className="size-6 shrink-0"
              />
            </button>
          </div>
          <div id="PaymentDetailsPendingJ" className="flex flex-col gap-5">
            <div className="box h-[1px] w-full" />
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-[6px]">
                <img
                  src="assets/images/icons/list.svg"
                  alt="icon"
                  className="size-5 shrink-0"
                />
                <p>Status</p>
              </div>
              <span className="rounded-full bg-[#FF9D2A] px-[10px] py-1 text-xs font-semibold leading-[18px]">
                PENDING
              </span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-[6px]">
                <img
                  src="assets/images/icons/list.svg"
                  alt="icon"
                  className="size-5 shrink-0"
                />
                <p>Booking ID</p>
              </div>
              <strong className="font-semibold">SHAYNA9928</strong>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-[6px]">
                <img
                  src="assets/images/icons/list.svg"
                  alt="icon"
                  className="size-5 shrink-0"
                />
                <p>Total Quantity</p>
              </div>
              <strong className="font-semibold">198 Items</strong>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-[6px]">
                <img
                  src="assets/images/icons/list.svg"
                  alt="icon"
                  className="size-5 shrink-0"
                />
                <p>Sub Total</p>
              </div>
              <strong className="font-semibold">Rp 19.000.000</strong>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-[6px]">
                <img
                  src="assets/images/icons/list.svg"
                  alt="icon"
                  className="size-5 shrink-0"
                />
                <p>Tax 11%</p>
              </div>
              <strong className="font-semibold">Rp 8.380.391</strong>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-[6px]">
                <img
                  src="assets/images/icons/list.svg"
                  alt="icon"
                  className="size-5 shrink-0"
                />
                <p>Grand Total</p>
              </div>
              <strong className="text-[22px] font-bold leading-[33px] text-cosmetics-pink">
                Rp 58.380.391
              </strong>
            </div>
          </div>
        </div>
      </section>
      <section
        id="ProgressBar"
        className="relative flex items-center gap-5 px-5"
      >
        <div className="progress-bar flex flex-col justify-center">
          <div className="relative z-10 flex w-4 flex-col items-center">
            <div className="absolute top-0 size-4 -translate-y-1/2 rounded-full bg-[#360CAC]" />
            <div className="h-[105px] w-1 rounded-full bg-[#360CAC]" />
          </div>
          <div className="relative z-10 flex w-4 flex-col items-center">
            <div className="absolute top-0 size-4 -translate-y-1/2 rounded-full bg-[#360CAC]" />
            <div className="box2 h-[110px] w-1 rounded-full" />
          </div>
          <div className="relative z-10 flex w-4 flex-col items-center">
            <div className="absolute top-0 size-4 -translate-y-1/2 rounded-full bg-[#E0E0EC]" />
          </div>
        </div>
        <div className="flex w-full flex-col gap-5">
          <div className="flex items-center gap-[10px] rounded-3xl bg-white p-5">
            <img
              src="assets/images/icons/guarantee.svg"
              alt="icon"
              className="size-[38px] shrink-0"
            />
            <div className="flex flex-col gap-1">
              <h3 className="font-semibold">Booking Created</h3>
              <p className="text-sm leading-[21px] text-cosmetics-grey">
                Lorem dolor si amet data order
              </p>
            </div>
          </div>
          <div className="flex items-center gap-[10px] rounded-3xl bg-white p-5">
            <img
              src="assets/images/icons/banktf.svg"
              alt="icon"
              className="size-[38px] shrink-0"
            />
            <div className="flex flex-col gap-1">
              <h3 className="font-semibold">Verifying Payment</h3>
              <p className="text-sm leading-[21px] text-cosmetics-grey">
                Sedang mastiin uang masuk
              </p>
            </div>
          </div>
          <div className="flex items-center gap-[10px] rounded-3xl bg-white p-5">
            <img
              src="assets/images/icons/shippingto.svg"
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
      <section id="PersonalInformations" className="px-5">
        <div className="flex flex-col gap-5 rounded-3xl bg-white px-5 py-[30px]">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-[10px]">
              <img
                src="assets/images/icons/information.svg"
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
            <button
              type="button"
              className="shrink-0"
              data-expand="PersonalInformationsPendingJ"
            >
              <img
                src="assets/images/icons/bottom.svg"
                alt="icon"
                className="size-6 shrink-0"
              />
            </button>
          </div>
          <div
            id="PersonalInformationsPendingJ"
            className="flex flex-col gap-5"
          >
            <div className="box h-[1px] w-full" />
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-[6px]">
                <img
                  src="assets/images/icons/profil.svg"
                  alt="icon"
                  className="size-5 shrink-0"
                />
                <p>Name</p>
              </div>
              <strong className="font-semibold">Shayna Putri</strong>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-[6px]">
                <img
                  src="assets/images/icons/phone.svg"
                  alt="icon"
                  className="size-5 shrink-0"
                />
                <p>Phone</p>
              </div>
              <strong className="font-semibold">0821938293812</strong>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-[6px]">
                <img
                  src="assets/images/icons/mail.svg"
                  alt="icon"
                  className="size-5 shrink-0"
                />
                <p>Email</p>
              </div>
              <strong className="font-semibold">shayna@gmail.com</strong>
            </div>
            <div className="box h-[1px] w-full" />
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-[6px]">
                <img
                  src="assets/images/icons/city.svg"
                  alt="icon"
                  className="size-5 shrink-0"
                />
                <p>City</p>
              </div>
              <strong className="font-semibold">Jakarta Selatan</strong>
            </div>
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-[6px]">
                <img
                  src="assets/images/icons/apartment.svg"
                  alt="icon"
                  className="size-5 shrink-0"
                />
                <p>Home Address</p>
              </div>
              <strong className="font-semibold">
                Jalan berbakti kepada orang tua dan bekerja keras setiap harinya
                no 102
              </strong>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-[6px]">
                <img
                  src="assets/images/icons/location.svg"
                  alt="icon"
                  className="size-5 shrink-0"
                />
                <p>Post Code</p>
              </div>
              <strong className="font-semibold">1803948</strong>
            </div>
          </div>
        </div>
      </section>
      <a href="" className="px-5">
        <div className="flex w-full items-center justify-between rounded-full bg-cosmetics-gradient-pink-white px-5 py-[14px] transition-all duration-300 hover:shadow-[0px_6px_22px_0px_#FF4D9E82]">
          <strong className="font-semibold text-white">
            Call Service Center
          </strong>
          <img
            src="assets/images/icons/tel.svg"
            alt="icon"
            className="size-[24px] shrink-0"
          />
        </div>
      </a>
    </div>
    <div id="Success" className="flex flex-col gap-5">
      <section id="ProductPurchased" className="px-5">
        <div className="flex flex-col gap-5 rounded-3xl bg-white px-5 py-[30px]">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-[10px]">
              <img
                src="assets/images/icons/guarantee.svg"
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
            <button
              type="button"
              data-expand="ProductPurchasedSuccessJ"
              className="shrink-0"
            >
              <img
                src="assets/images/icons/bottom.svg"
                alt="icon"
                className="size-6 shrink-0"
              />
            </button>
          </div>
          <div id="ProductPurchasedSuccessJ" className="flex flex-col gap-5">
            <div className="box h-[1px] w-full" />
            <div className="flex h-[143px] items-center justify-center rounded-3xl bg-cosmetics-greylight p-px transition-all duration-300 hover:bg-cosmetics-gradient-purple-pink hover:p-[2px]">
              <div className="flex h-full w-full flex-col justify-center gap-[12px] rounded-[23px] bg-white px-4 transition-all duration-300 hover:rounded-[22px]">
                <div className="flex items-center gap-4">
                  <div className="flex size-[60px] shrink-0 items-center justify-center">
                    <img
                      src="assets/images/thumbnails/lipstick.png"
                      alt="image"
                      className="h-full w-full object-contain"
                    />
                  </div>
                  <div className="flex flex-col gap-[6px]">
                    <h4 className="text-xs leading-[18px] text-cosmetics-purple">
                      MAYBELINA
                    </h4>
                    <h3 className="line-clamp-2 h-[42px] w-full text-sm font-semibold leading-[21px]">
                      Lipstick Golden Pinky Oil Without Amet Dolor Sii
                    </h3>
                  </div>
                </div>
                <div className="flex w-full items-center justify-between">
                  <strong className="text-sm font-semibold leading-[21px] text-cosmetics-pink">
                    Rp 28.540.000
                  </strong>
                  <div className="rounded-full bg-[#F6F6F8] px-[12px] py-[6px]">
                    <p className="text-sm font-semibold leading-[21px]">
                      199 qty
                    </p>
                  </div>
                </div>
              </div>
            </div>
            <div className="flex h-[143px] items-center justify-center rounded-3xl bg-cosmetics-greylight p-px transition-all duration-300 hover:bg-cosmetics-gradient-purple-pink hover:p-[2px]">
              <div className="flex h-full w-full flex-col justify-center gap-[12px] rounded-[23px] bg-white px-4 transition-all duration-300 hover:rounded-[22px]">
                <div className="flex items-center gap-4">
                  <div className="flex size-[60px] shrink-0 items-center justify-center">
                    <img
                      src="assets/images/thumbnails/coverblur.png"
                      alt=""
                      className="h-full w-full object-contain"
                    />
                  </div>
                  <div className="flex flex-col gap-[6px]">
                    <h4 className="text-xs leading-[18px] text-cosmetics-purple">
                      SOOMETHINK
                    </h4>
                    <h3 className="line-clamp-2 h-[42px] w-full text-sm font-semibold leading-[21px]">
                      Bedak Halus Anti Acnes
                    </h3>
                  </div>
                </div>
                <div className="flex w-full items-center justify-between">
                  <strong className="text-sm font-semibold leading-[21px] text-cosmetics-pink">
                    Rp 28.540.000
                  </strong>
                  <div className="rounded-full bg-[#F6F6F8] px-[12px] py-[6px]">
                    <p className="text-sm font-semibold leading-[21px]">
                      22 qty
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      <section id="PaymentDetails" className="px-5">
        <div className="flex flex-col gap-5 rounded-3xl bg-white px-5 py-[30px]">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-[10px]">
              <img
                src="assets/images/icons/information.svg"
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
            <button
              type="button"
              className="shrink-0"
              data-expand="PaymentDetailsSuccessJ"
            >
              <img
                src="assets/images/icons/bottom.svg"
                alt="icon"
                className="size-6 shrink-0"
              />
            </button>
          </div>
          <div id="PaymentDetailsSuccessJ" className="flex flex-col gap-5">
            <div className="box h-[1px] w-full" />
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-[6px]">
                <img
                  src="assets/images/icons/list.svg"
                  alt="icon"
                  className="size-5 shrink-0"
                />
                <p>Status</p>
              </div>
              <span className="rounded-full bg-[#099954] px-[10px] py-1 text-xs font-semibold leading-[18px] text-white">
                SUCCESFUL
              </span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-[6px]">
                <img
                  src="assets/images/icons/list.svg"
                  alt="icon"
                  className="size-5 shrink-0"
                />
                <p>Booking ID</p>
              </div>
              <strong className="font-semibold">SHAYNA9928</strong>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-[6px]">
                <img
                  src="assets/images/icons/list.svg"
                  alt="icon"
                  className="size-5 shrink-0"
                />
                <p>Total Quantity</p>
              </div>
              <strong className="font-semibold">198 Items</strong>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-[6px]">
                <img
                  src="assets/images/icons/list.svg"
                  alt="icon"
                  className="size-5 shrink-0"
                />
                <p>Sub Total</p>
              </div>
              <strong className="font-semibold">Rp 19.000.000</strong>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-[6px]">
                <img
                  src="assets/images/icons/list.svg"
                  alt="icon"
                  className="size-5 shrink-0"
                />
                <p>Tax 11%</p>
              </div>
              <strong className="font-semibold">Rp 8.380.391</strong>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-[6px]">
                <img
                  src="assets/images/icons/list.svg"
                  alt="icon"
                  className="size-5 shrink-0"
                />
                <p>Grand Total</p>
              </div>
              <strong className="text-[22px] font-bold leading-[33px] text-cosmetics-pink">
                Rp 58.380.391
              </strong>
            </div>
          </div>
        </div>
      </section>
      <section
        id="ProgressBar"
        className="relative flex items-center gap-5 px-5"
      >
        <div className="progress-bar flex flex-col justify-center">
          <div className="relative z-10 flex w-4 flex-col items-center">
            <div className="absolute top-0 size-4 -translate-y-1/2 rounded-full bg-[#360CAC]" />
            <div className="h-[105px] w-1 rounded-full bg-[#360CAC]" />
          </div>
          <div className="relative z-10 flex w-4 flex-col items-center">
            <div className="absolute top-0 size-4 -translate-y-1/2 rounded-full bg-[#360CAC]" />
            <div className="h-[110px] w-1 rounded-full bg-[#360CAC]" />
          </div>
          <div className="relative z-10 flex w-4 flex-col items-center">
            <div className="absolute top-0 size-4 -translate-y-1/2 rounded-full bg-[#360CAC]" />
          </div>
        </div>
        <div className="flex w-full flex-col gap-5">
          <div className="flex items-center gap-[10px] rounded-3xl bg-white p-5">
            <img
              src="assets/images/icons/guarantee.svg"
              alt="icon"
              className="size-[38px] shrink-0"
            />
            <div className="flex flex-col gap-1">
              <h3 className="font-semibold">Booking Created</h3>
              <p className="text-sm leading-[21px] text-cosmetics-grey">
                Lorem dolor si amet data order
              </p>
            </div>
          </div>
          <div className="flex items-center gap-[10px] rounded-3xl bg-white p-5">
            <img
              src="assets/images/icons/banktf.svg"
              alt="icon"
              className="size-[38px] shrink-0"
            />
            <div className="flex flex-col gap-1">
              <h3 className="font-semibold">Verifying Payment</h3>
              <p className="text-sm leading-[21px] text-cosmetics-grey">
                Sedang mastiin uang masuk
              </p>
            </div>
          </div>
          <div className="flex items-center gap-[10px] rounded-3xl bg-white p-5">
            <img
              src="assets/images/icons/shippingto.svg"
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
      <section id="PersonalInformations" className="px-5">
        <div className="flex flex-col gap-5 rounded-3xl bg-white px-5 py-[30px]">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-[10px]">
              <img
                src="assets/images/icons/information.svg"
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
            <button
              type="button"
              className="shrink-0"
              data-expand="PersonalInformationsSuccessJ"
            >
              <img
                src="assets/images/icons/bottom.svg"
                alt="icon"
                className="size-6 shrink-0"
              />
            </button>
          </div>
          <div
            id="PersonalInformationsSuccessJ"
            className="flex flex-col gap-5"
          >
            <div className="box h-[1px] w-full" />
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-[6px]">
                <img
                  src="assets/images/icons/profil.svg"
                  alt="icon"
                  className="size-5 shrink-0"
                />
                <p>Name</p>
              </div>
              <strong className="font-semibold">Shayna Putri</strong>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-[6px]">
                <img
                  src="assets/images/icons/phone.svg"
                  alt="icon"
                  className="size-5 shrink-0"
                />
                <p>Phone</p>
              </div>
              <strong className="font-semibold">0821938293812</strong>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-[6px]">
                <img
                  src="assets/images/icons/mail.svg"
                  alt="icon"
                  className="size-5 shrink-0"
                />
                <p>Email</p>
              </div>
              <strong className="font-semibold">shayna@gmail.com</strong>
            </div>
            <div className="box h-[1px] w-full" />
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-[6px]">
                <img
                  src="assets/images/icons/city.svg"
                  alt="icon"
                  className="size-5 shrink-0"
                />
                <p>City</p>
              </div>
              <strong className="font-semibold">Jakarta Selatan</strong>
            </div>
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-[6px]">
                <img
                  src="assets/images/icons/apartment.svg"
                  alt="icon"
                  className="size-5 shrink-0"
                />
                <p>Home Address</p>
              </div>
              <strong className="font-semibold">
                Jalan berbakti kepada orang tua dan bekerja keras setiap harinya
                no 102
              </strong>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-[6px]">
                <img
                  src="assets/images/icons/location.svg"
                  alt="icon"
                  className="size-5 shrink-0"
                />
                <p>Post Code</p>
              </div>
              <strong className="font-semibold">1803948</strong>
            </div>
          </div>
        </div>
      </section>
      <a href="" className="px-5">
        <div className="flex w-full items-center justify-between rounded-full bg-cosmetics-gradient-pink-white px-5 py-[14px] transition-all duration-300 hover:shadow-[0px_6px_22px_0px_#FF4D9E82]">
          <strong className="font-semibold text-white">
            Call Service Center
          </strong>
          <img
            src="assets/images/icons/tel.svg"
            alt="icon"
            className="size-[24px] shrink-0"
          />
        </div>
      </a>
    </div>
  </div>
</main>

  );
}
