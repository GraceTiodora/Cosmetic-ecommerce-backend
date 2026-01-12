import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import apiClient from "../services/apiService";

export default function MyOrdersPage() {
  const navigate = useNavigate();
  const [bookingId, setBookingId] = useState("");
  const [email, setEmail] = useState("");
  const [errors, setErrors] = useState({ bookingId: "", email: "" });
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Reset errors
    setErrors({ bookingId: "", email: "" });

    // Validation
    if (!bookingId.trim()) {
      setErrors(prev => ({ ...prev, bookingId: "Booking ID wajib diisi" }));
      return;
    }
    
    if (!email.trim()) {
      setErrors(prev => ({ ...prev, email: "Email wajib diisi" }));
      return;
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setErrors(prev => ({ ...prev, email: "Format email tidak valid" }));
      return;
    }

    setIsLoading(true);

    try {
      // Call API to verify booking ID and email
      console.log("Calling API:", `/booking-transaction/${bookingId}`, { email });
      const response = await apiClient.get(`/booking-transaction/${bookingId}`, {
        params: { email: email }
      });

      console.log("API Response:", response.data);

      if (response.data && response.data.data) {
        // Save booking data to localStorage
        localStorage.setItem("currentBooking", JSON.stringify(response.data.data));
        
        // Navigate to booking details page
        navigate(`/my-booking-details?booking_id=${bookingId}&email=${email}`);
      } else {
        setErrors({ 
          bookingId: "Booking ID atau Email tidak valid", 
          email: "" 
        });
      }
    } catch (error: any) {
      console.error("Error verifying booking:", error);
      console.error("Error response:", error.response);
      
      let errorMsg = "Terjadi kesalahan. Silakan coba lagi.";
      
      if (error.response) {
        // Server responded with error
        if (error.response.status === 404) {
          errorMsg = "Booking ID tidak ditemukan atau Email tidak sesuai. Silakan periksa kembali.";
        } else if (error.response.status === 500) {
          errorMsg = "Terjadi kesalahan pada server. Silakan coba beberapa saat lagi.";
        } else {
          errorMsg = error.response.data?.message || "Booking ID atau Email tidak ditemukan. Silakan cek kembali.";
        }
      } else if (error.request) {
        // Request was made but no response
        errorMsg = "Tidak dapat terhubung ke server. Pastikan backend sudah berjalan.";
      }
      
      setErrors({ 
        bookingId: errorMsg, 
        email: "" 
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
<main className="relative mx-auto flex min-h-screen max-w-[640px] flex-col gap-5 bg-[#F6F6F8] pb-[162px]">
  <div id="Background" className="absolute left-0 right-0 top-0">
    <img
      src="/assets/images/backgorunds/cosmetic-equipment.png"
      alt="image"
      className="h-[421px] w-full object-cover object-bottom"
    />
  </div>
  <div className="mt-[155px] flex flex-col gap-[30px] px-5">
    <header className="relative flex flex-col gap-1">
      <img
        src="/assets/images/icons/car-black.svg"
        alt="icon"
        className="mx-auto size-[70px] shrink-0"
      />
      <h1 className="text-center text-[26px] font-bold leading-[39px]">
        Track Your Orders
      </h1>
      <p className="text-center">
        Gunakan informasi di bawah agar anda dapat melihat status pemesanannya
      </p>
    </header>
    <form
      id="Information"
      className="relative"
      onSubmit={handleSubmit}
    >
      <div className="flex w-full flex-col gap-5 rounded-3xl bg-white px-[14px] py-5">
        <label className="flex flex-col gap-[6px]">
          <h4 className="font-semibold text-[#030504]">Booking TRX ID</h4>
          <div className="group relative flex h-[54px] items-center justify-center rounded-full bg-[#E0E0EC] transition-all duration-300 focus-within:bg-cosmetics-gradient-purple-pink">
            <input
              required
              type="text"
              value={bookingId}
              onChange={(e) => setBookingId(e.target.value)}
              className="absolute h-[calc(100%_-_2px)] w-[calc(100%_-_2px)] rounded-full bg-[#F6F6F8] pl-[57px] pr-[13px] font-semibold text-[#030504] transition-all duration-300 placeholder:font-normal placeholder:leading-[24px] placeholder:text-[#ACACB9] focus:h-[calc(100%_-_4px)] focus:w-[calc(100%_-_4px)] focus:outline-none"
              placeholder="Enter your Booking ID"
            />
            <div className="absolute left-[14px] top-1/2 flex w-[35px] -translate-y-1/2 justify-between">
              <img
                src="/assets/images/icons/booking-trx-id.svg"
                alt="icon"
                className="size-[24px] shrink-0"
              />
              <span className="h-[26px] w-px bg-[#E0E0EC] transition-all duration-300 group-focus-within:bg-cosmetics-gradient-purple-pink" />
            </div>
          </div>
          {errors.bookingId && (
            <p className="text-sm leading-[21px] text-[#E70011]">
              {errors.bookingId}
            </p>
          )}
        </label>
        <label className="flex flex-col gap-[6px]">
          <h4 className="font-semibold text-[#030504]">Email Address</h4>
          <div className="group relative flex h-[54px] items-center justify-center rounded-full bg-[#E0E0EC] transition-all duration-300 focus-within:bg-cosmetics-gradient-purple-pink">
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="absolute h-[calc(100%_-_2px)] w-[calc(100%_-_2px)] rounded-full bg-[#F6F6F8] pl-[57px] pr-[13px] font-semibold text-[#030504] transition-all duration-300 placeholder:font-normal placeholder:leading-[24px] placeholder:text-[#ACACB9] focus:h-[calc(100%_-_4px)] focus:w-[calc(100%_-_4px)] focus:outline-none"
              placeholder="Write your complete email"
            />
            <div className="absolute left-[14px] top-1/2 flex w-[35px] -translate-y-1/2 justify-between">
              <img
                src="/assets/images/icons/mail.svg"
                alt="icon"
                className="size-[24px] shrink-0"
              />
              <span className="h-[26px] w-px bg-[#E0E0EC] transition-all duration-300 group-focus-within:bg-cosmetics-gradient-purple-pink" />
            </div>
          </div>
          {errors.email && (
            <p className="text-sm leading-[21px] text-[#E70011]">
              {errors.email}
            </p>
          )}
        </label>
        <button
          type="submit"
          disabled={isLoading}
          className="flex w-full justify-center rounded-full bg-cosmetics-gradient-pink-white py-[14px] font-semibold text-white transition-all duration-300 hover:shadow-[0px_6px_22px_0px_#FF4D9E82] disabled:opacity-50"
        >
          {isLoading ? "Mencari Booking..." : "Find My Booking"}
        </button>
      </div>
    </form>
  </div>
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
