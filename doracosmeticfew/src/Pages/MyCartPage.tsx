import { useNavigate, Link } from "react-router-dom";
import { useState, useEffect } from "react";
import type { CartItem, Cosmetic } from "../types/type";
import apiClient from "../services/apiService";

export default function MyCartPage() {
  const navigate = useNavigate();
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartDetails, setCartDetails] = useState<(Cosmetic & { cartQuantity: number })[]>([]);
  const [loading, setLoading] = useState(false);
  const [discountCode, setDiscountCode] = useState("");
  const [discountAmount, setDiscountAmount] = useState(0);
  const [discountError, setDiscountError] = useState("");
  const [applyingDiscount, setApplyingDiscount] = useState(false);

  const BASE_URL = import.meta.env.VITE_REACT_STORAGE_URL;

  // Load cart from localStorage
  useEffect(() => {
    const savedCart = localStorage.getItem("cart");
    if (savedCart) {
      setCart(JSON.parse(savedCart));
    }
  }, []);

  // Fetch cosmetic details for each cart item
  useEffect(() => {
    const loadCartDetails = async () => {
      if (cart.length === 0) {
        setCartDetails([]);
        return;
      }

      setLoading(true);
      try {
        const details = await Promise.all(
          cart.map(async (item) => {
            const response = await apiClient.get(`/cosmetic/${item.slug}`);
            return {
              ...response.data.data,
              cartQuantity: item.quantity,
            };
          })
        );
        setCartDetails(details);
      } catch (error) {
        console.error("Error loading cart details:", error);
      } finally {
        setLoading(false);
      }
    };

    loadCartDetails();
  }, [cart]);

  const handleRemoveItem = (slug: string) => {
    const updatedCart = cart.filter((item) => item.slug !== slug);
    setCart(updatedCart);
    localStorage.setItem("cart", JSON.stringify(updatedCart));
  };

  const handleQuantityChange = (slug: string, quantity: number) => {
    if (quantity <= 0) {
      handleRemoveItem(slug);
      return;
    }
    const updatedCart = cart.map((item) =>
      item.slug === slug ? { ...item, quantity } : item
    );
    setCart(updatedCart);
    localStorage.setItem("cart", JSON.stringify(updatedCart));
  };

  const totalQuantity = cart.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = cartDetails.reduce(
    (sum, item) => sum + item.price * item.cartQuantity,
    0
  );
  const tax = (subtotal - discountAmount) * 0.11;
  const grandTotal = subtotal - discountAmount + tax;

  const handleApplyDiscount = async () => {
    if (!discountCode.trim()) {
      setDiscountError("Silahkan masukkan kode diskon");
      return;
    }

    setApplyingDiscount(true);
    setDiscountError("");

    try {
      const response = await apiClient.post("/validate-discount", {
        code: discountCode.trim(),
        total: subtotal,
      });

      console.log("Discount response:", response.data);

      // Handle response format dari backend
      if (response.data.success) {
        const discountAmount = response.data.data?.discount_amount || 0;
        setDiscountAmount(discountAmount);
        setDiscountError("");
        // Save discount to localStorage for payment page
        localStorage.setItem("discountAmount", discountAmount.toString());
      } else {
        const errorMsg = response.data.message || "Kode diskon tidak valid";
        setDiscountError(errorMsg);
        setDiscountAmount(0);
      }
    } catch (error: any) {
      console.error("Discount error:", error);
      
      // Check error response from server
      if (error.response?.data?.message) {
        setDiscountError(error.response.data.message);
      } else if (error.response?.status === 404) {
        setDiscountError("Kode diskon tidak ditemukan");
      } else if (error.response?.status === 422) {
        setDiscountError(error.response.data.message || "Format kode diskon tidak valid");
      } else {
        setDiscountError("Gagal memvalidasi kode diskon");
      }
      
      setDiscountAmount(0);
    } finally {
      setApplyingDiscount(false);
    }
  };
  return (
<main className="mx-auto flex min-h-screen max-w-[640px] flex-col gap-5 bg-[#F6F6F8]">
  <section id="NavTop">
    <div className="px-5">
      <div className="relative mt-5 w-full rounded-3xl bg-white py-3">
        <button onClick={() => navigate(-1)} type="button" className="absolute left-3 top-1/2 -translate-y-1/2">
          <div className="flex size-[44px] shrink-0 items-center justify-center rounded-full border border-cosmetics-greylight">
            <img
              src="/assets/images/icons/left.svg"
              alt="icon"
              className="size-5 shrink-0"
            />
          </div>
        </button>
        <div className="flex flex-col gap-[2px]">
          <h1 className="text-center text-lg font-bold leading-[27px]">
            My Cart
          </h1>
          <p className="text-center text-sm leading-[21px] text-cosmetics-grey">
            You deserve beauty life
          </p>
        </div>
      </div>
    </div>
  </section>
  <div className="flex flex-col gap-[40px]">
    <section id="ListItems">
      <div className="flex flex-col gap-[16px] px-5">
        {loading ? (
          <p className="text-center py-10">Loading cart...</p>
        ) : cartDetails.length > 0 ? (
          cartDetails.map((item) => (
            <div
              key={item.id}
              className="flex h-[143px] items-center justify-center rounded-3xl transition-all duration-300 hover:bg-cosmetics-gradient-purple-pink hover:p-[2px]"
            >
              <div className="flex h-full w-full flex-col justify-center gap-[12px] rounded-[23px] bg-white px-4 hover:rounded-[22px]">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="flex size-[60px] shrink-0 items-center justify-center">
                      <img
                        src={item.thumbnail?.startsWith('http') ? item.thumbnail : BASE_URL + '/' + item.thumbnail}
                        alt="image"
                        className="h-full w-full object-contain"
                      />
                    </div>
                    <div className="flex flex-col gap-[6px]">
                      <h4 className="text-xs leading-[18px] text-cosmetics-purple">
                        {item.brand?.name || "N/A"}
                      </h4>
                      <h3 className="line-clamp-2 h-[42px] w-full text-sm font-semibold leading-[21px]">
                        {item.name}
                      </h3>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemoveItem(item.slug)}
                    className="shrink-0"
                  >
                    <img
                      src="/assets/images/icons/garbage.svg"
                      alt="icon"
                      className="size-5 shrink-0"
                    />
                  </button>
                </div>
                <div className="flex items-center justify-between">
                  <p className="text-sm leading-[21px] text-cosmetics-grey">
                    <strong className="text-sm font-semibold leading-[21px] text-cosmetics-pink">
                      Rp {item.price.toLocaleString("id-ID")}
                    </strong>
                    /qty
                  </p>
                  <div className="flex w-[89px] items-center justify-between gap-1 rounded-full bg-[#F6F6F8] px-2 py-[6px]">
                    <button
                      type="button"
                      onClick={() => handleQuantityChange(item.slug, item.cartQuantity - 1)}
                    >
                      <img
                        src="/assets/images/icons/min.svg"
                        alt="icon"
                        className="h-[21px] w-5 shrink-0"
                      />
                    </button>
                    <p className="text-center text-sm font-semibold leading-[21px]">
                      {item.cartQuantity}
                    </p>
                    <button
                      type="button"
                      onClick={() => handleQuantityChange(item.slug, item.cartQuantity + 1)}
                    >
                      <img
                        src="/assets/images/icons/plus.svg"
                        alt="icon"
                        className="h-[21px] w-5 shrink-0"
                      />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="text-center py-10">
            <p className="text-cosmetics-grey">Cart is empty</p>
            <Link to="/" className="text-cosmetics-pink font-semibold">
              Continue Shopping
            </Link>
          </div>
        )}
      </div>
    </section>
    <section id="BookingDetails">
      <form onSubmit={(e) => { e.preventDefault(); navigate('/booking'); }}>
        <div className="flex flex-col gap-5 rounded-t-[30px] bg-white px-5 pb-[30px] pt-[30px]">
          <h2 className="font-bold">Booking Details</h2>
          <div className="flex flex-col gap-[6px]">
            <div className="relative h-[49px]">
              <input
                placeholder="Enter your discount code"
                type="text"
                value={discountCode}
                onChange={(e) => setDiscountCode(e.target.value)}
                className="absolute w-full rounded-full bg-[#F6F6F8] py-[14px] pl-4 pr-[92px] font-semibold text-[#030504] placeholder:text-sm placeholder:font-normal placeholder:leading-[21px] placeholder:text-cosmetics-grey focus:outline-none"
              />
              <button
                type="button"
                onClick={handleApplyDiscount}
                disabled={applyingDiscount}
                className="absolute right-[6px] top-1/2 -translate-y-1/2 rounded-full bg-cosmetics-purple px-[14px] py-2 text-sm font-semibold leading-[21px] text-white disabled:opacity-50"
              >
                {applyingDiscount ? "..." : "Apply"}
              </button>
            </div>
            {discountError && (
              <p className="text-sm leading-[21px] text-[#E70011]">
                {discountError}
              </p>
            )}
            {discountAmount > 0 && (
              <p className="text-sm leading-[21px] text-green-600">
                ✓ Diskon berhasil diterapkan!
              </p>
            )}
          </div>
          <div className="box h-[1px] w-full" />
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-[6px]">
              <img
                src="/assets/images/icons/note.svg"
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
                src="/assets/images/icons/note.svg"
                alt="icon"
                className="size-5 shrink-0"
              />
              <p>Sub Total</p>
            </div>
            <strong className="font-semibold">Rp {subtotal.toLocaleString("id-ID")}</strong>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-[6px]">
              <img
                src="/assets/images/icons/note.svg"
                alt="icon"
                className="size-5 shrink-0"
              />
              <p>Discount Code</p>
            </div>
            <strong className="font-semibold">Rp {discountAmount.toLocaleString("id-ID")}</strong>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-[6px]">
              <img
                src="/assets/images/icons/note.svg"
                alt="icon"
                className="size-5 shrink-0"
              />
              <p>Tax 11%</p>
            </div>
            <strong className="font-semibold">Rp {Math.round(tax).toLocaleString("id-ID")}</strong>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-[6px]">
              <img
                src="/assets/images/icons/note.svg"
                alt="icon"
                className="size-5 shrink-0"
              />
              <p>Grand Total</p>
            </div>
            <strong className="text-[22px] font-bold leading-[33px] text-cosmetics-pink">
              Rp {Math.round(grandTotal).toLocaleString("id-ID")}
            </strong>
          </div>
          {cart.length !== 0 && (
            <button
              type="submit"
              className="flex w-full items-center justify-between rounded-full bg-cosmetics-gradient-pink-white px-5 py-[14px] transition-all duration-300 hover:shadow-[0px_6px_22px_0px_#FF4D9E82]"
            >
              <strong className="font-semibold text-white">
                Continue Booking
              </strong>
              <img
                src="/assets/images/icons/right.svg"
                alt="icon"
                className="size-[24px] shrink-0"
              />
            </button>
          )}
        </div>
      </form>
    </section>
  </div>
</main>

  );
}
