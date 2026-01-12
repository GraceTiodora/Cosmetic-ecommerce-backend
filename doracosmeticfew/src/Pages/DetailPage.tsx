import { useParams, useNavigate, Link } from "react-router-dom";
import { useState, useEffect } from "react";
import type { Cosmetic, CartItem } from "../types/type";
import apiClient from "../services/apiService";

export default function DetailsPage() {

  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();

  const [cosmetic, setCosmetic] = useState<Cosmetic | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [cart, setCart] = useState<CartItem[]>([]);

  const [isAdding, setIsAdding] = useState(false);

  const [mainImage, setMainImage] = useState<string>("");
  const [zoomPosition, setZoomPosition] = useState({ x: 0, y: 0 });
  const [isHovering, setIsHovering] = useState(false);
  
  useEffect(() => {
  const savedCart = localStorage.getItem("cart");
  if (savedCart) {
    setCart(JSON.parse(savedCart));
  }
}, []);

useEffect(() => {
  console.log('DetailPage mounted - slug:', slug);
  apiClient
    .get(`/cosmetic/${slug}`)
    .then((response) => {
      console.log('API response:', response.data.data);
      setCosmetic(response.data.data);
      const BASE_URL = import.meta.env.VITE_REACT_STORAGE_URL;
      const thumbnailUrl = response.data.data.thumbnail?.startsWith('http') 
        ? response.data.data.thumbnail 
        : BASE_URL + '/' + response.data.data.thumbnail;
      setMainImage(thumbnailUrl);
      setLoading(false);
    })
    .catch((error) => {
      console.error('API error:', error);
      setError(error);
      setLoading(false);
    });
}, [slug]);
if (loading) {
    return <p>Loading...</p>;
  }

  if (error) {
    const isErrorObject = typeof error === "object" && error !== null && "message" in error;
    return <p>Error loading: {isErrorObject ? (error as Error).message : String(error)}</p>;
  }

  if (!cosmetic) {
    return <p>cosmetic not found</p>;
  }

  const handleImageZoom = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setZoomPosition({ x, y });
  };

  const handleImageEnter = () => {
    setIsHovering(true);
  };

  const handleImageLeave = () => {
    setIsHovering(false);
    setZoomPosition({ x: 50, y: 50 });
  };

  const handleAddToCart = () => {
    if (cosmetic) {
      setIsAdding(true);
      const itemExists = cart.find((item) => item.cosmetic_id === cosmetic.id);
      
      if (itemExists) {
        alert("Produk sudah tersedia di dalam Cart");
        setIsAdding(false);
      } else {
        const newCartItem: CartItem = {
          cosmetic_id: cosmetic.id,
          slug: cosmetic.slug,
          quantity: 1,
        };
        
        const updatedCart = [...cart, newCartItem];
        setCart(updatedCart);
        
        localStorage.setItem("cart", JSON.stringify(updatedCart));
        
        alert("Produk berhasil ditambahkan ke Cart");
        setIsAdding(false);
      }
    }
  };

  const BASE_URL = import.meta.env.VITE_REACT_STORAGE_URL;

  console.log('DetailPage - Cosmetic:', cosmetic);
  console.log('DetailPage - mainImage:', mainImage);

  return (
<main className="mx-auto flex min-h-screen max-w-[640px] flex-col gap-5 bg-[#F6F6F8]">
  <section id="NavTop">
    <div className="relative mt-5 px-5">
      <div className="flex w-full items-center justify-between rounded-3xl bg-white px-3 py-3">
        <button onClick={() => navigate(-1)}>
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
            Product Details
          </h1>
          <p className="text-center text-sm leading-[21px] text-cosmetics-grey">
            You deserve beauty life
          </p>
        </div>
        <Link to="/cart">
          <div className="flex size-[44px] shrink-0 items-center justify-center rounded-full border border-cosmetics-greylight">
            <img
              src="/assets/images/icons/cart.svg"
              alt="icon"
              className="size-5 shrink-0"
            />
          </div>
        </Link>
      </div>
    </div>
  </section>
  <form onSubmit={(e) => { e.preventDefault(); navigate('/cart'); }}>
    <div className="flex flex-col gap-5">
      <section id="HeroSlider" className="px-5 pb-4">
        <div className="flex w-full flex-col items-center gap-[30px] rounded-[30px] bg-white px-[24.5px] py-[30px]">
          <div 
            className="flex size-[250px] shrink-0 items-center justify-center overflow-hidden rounded-2xl cursor-zoom-in bg-gray-50"
            onMouseMove={handleImageZoom}
            onMouseEnter={handleImageEnter}
            onMouseLeave={handleImageLeave}
          >
            <img
              src={mainImage}
              alt="image"
              className="h-full w-full object-contain transition-transform duration-200"
              style={{
                transform: isHovering ? `scale(1.5)` : `scale(1)`,
                transformOrigin: `${zoomPosition.x}% ${zoomPosition.y}%`,
              }}
              onError={(e) => console.error('Main image error:', mainImage, e)}
            />
          </div>
          <div className="flex items-center justify-center gap-[4px]">
            {cosmetic?.photos && Array.isArray(cosmetic.photos) && cosmetic.photos.length > 0 ? (
              cosmetic.photos.map((photo) => (
                <button
                  key={photo.id}
                  type="button"
                  onClick={() => {
                    const photoUrl = photo.photo?.startsWith('http') ? photo.photo : BASE_URL + '/' + photo.photo;
                    setMainImage(photoUrl);
                  }}
                  title="Click to view image"
                  className="group h-[72px] w-[72px] rounded-full bg-cosmetics-gradient-purple-pink p-[2px] transition-all duration-300 hover:scale-110 hover:opacity-100 cursor-zoom-in"
                >
                  <div className="flex h-full w-full items-center justify-center rounded-full bg-white">
                    <div className="flex h-[60px] w-[60px] items-center justify-center overflow-hidden rounded-full relative">
                      <img
                        src={photo.photo?.startsWith('http') ? photo.photo : BASE_URL + '/' + photo.photo}
                        alt="thumbnail"
                        className="size-[45px] object-cover group-hover:scale-125 transition-transform duration-300"
                      />
                      <div className="absolute inset-0 rounded-full bg-black opacity-0 group-hover:opacity-10 transition-opacity duration-300"></div>
                    </div>
                  </div>
                </button>
              ))
            ) : null}
          </div>
        </div>
      </section>
      {cosmetic?.is_popular ? (
        <section id="Ads" className="px-5">
          <div className="relative flex items-center gap-[10px] rounded-[20px] bg-[linear-gradient(87deg,_#360CAC_16.85%,_#FF4D9F_81.08%)] px-5 py-[19px]">
            <img
              src="/assets/images/icons/popular.svg"
              alt="icon "
              className="size-[32px] shrink-0"
            />
            <h5 className="text-[18px] font-semibold leading-[27px] text-white">
              Popular This Year
            </h5>
            <img
              src="/assets/images/icons/3-star.svg"
              alt="icon"
              className="absolute bottom-[3px] right-[21px] h-[68px] w-[132px] shrink-0"
            />
          </div>
        </section>
      ) : null}
      <header>
        <div className="flex items-center justify-between px-5">
          <div className="flex flex-col gap-1">
            <h4 className="font-semibold text-cosmetics-purple">
              {cosmetic?.brand ? (typeof cosmetic.brand === "string" ? cosmetic.brand : cosmetic.brand.name) : ""}
            </h4>
            <h1 className="text-[20px] font-bold leading-[30px]">
              {cosmetic?.name}
            </h1>
          </div>
          <div className="rounded-[16px] bg-cosmetics-purple px-[12px] py-2">
            <img
              src="/assets/images/icons/star.svg"
              alt="icon"
              className="mx-auto size-5 shrink-0"
            />
            <p className="font-bold text-white">4.8</p>
          </div>
        </div>
      </header>
      <section id="ImportantPoints">
        <div className="grid grid-cols-2 gap-[14px] px-5">
          <div className="flex items-center gap-[10px] rounded-[20px] bg-white pb-[14px] pl-[14px] pt-[14px]">
            <img
              src="/assets/images/icons/calender.svg"
              alt="icon"
              className="size-[32px] shrink-0"
            />
            <div>
              <h5 className="text-sm font-semibold leading-[21px] text-[#030504]">
                Category
              </h5>
              <p className="text-sm leading-[21px] text-[#43484C]">
                {cosmetic?.category?.name || "N/A"}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-[10px] rounded-[20px] bg-white pb-[14px] pl-[14px] pt-[14px]">
            <img
              src="/assets/images/icons/guarantee.svg"
              alt="icon"
              className="size-[32px] shrink-0"
            />
            <div>
              <h5 className="text-sm font-semibold leading-[21px] text-[#030504]">
                Guarantee
              </h5>
              <p className="text-sm leading-[21px] text-[#43484C]">
                BPOM Certified
              </p>
            </div>
          </div>
          <div className="flex items-center gap-[10px] rounded-[20px] bg-white pb-[14px] pl-[14px] pt-[14px]">
            <img
              src="/assets/images/icons/clock.svg"
              alt="icon"
              className="size-[32px] shrink-0"
            />
            <div>
              <h5 className="text-sm font-semibold leading-[21px] text-[#030504]">
                Duration
              </h5>
              <p className="text-sm leading-[21px] text-[#43484C]">
                {cosmetic?.duration ? `${cosmetic.duration} Days` : "N/A"}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-[10px] rounded-[20px] bg-white pb-[14px] pl-[14px] pt-[14px]">
            <img
              src="/assets/images/icons/top-service.svg"
              alt="icon"
              className="size-[32px] shrink-0"
            />
            <div>
              <h5 className="text-sm font-semibold leading-[21px] text-[#030504]">
                Top Service
              </h5>
              <p className="text-sm leading-[21px] text-[#43484C]">Guaranteed</p>
            </div>
          </div>
        </div>
      </section>
      <section id="AboutProduct">
        <div className="flex flex-col gap-2 px-5">
          <h3 className="font-bold">About Product</h3>
          <p className="leading-[28px]">
            {cosmetic?.about}
          </p>
        </div>
      </section>
      <section id="Reviews">
        <div id="ReviewsSlider" className="swiper w-full overflow-x-hidden">
          <div className="swiper-wrapper">
            {cosmetic?.testimonials && cosmetic.testimonials.length > 0 ? (
              cosmetic.testimonials.map((testimonial) => (
                <div key={testimonial.id} className="swiper-slide !w-fit">
                  <div className="relative flex w-[330px] flex-col gap-4 rounded-3xl bg-white p-[20px]">
                    <img
                      src="/assets/images/icons/coma.svg"
                      alt="icon"
                      className="absolute left-[17px] top-[16px]"
                    />
                    <p className="relative leading-[28px] text-[#030504]">
                      {testimonial.message}
                    </p>
                    <div className="relative flex items-center justify-between">
                      <div className="flex items-center gap-[12px]">
                        <div className="flex size-[48px] shrink-0 items-center justify-center overflow-hidden rounded-full">
                          <img
                            src={testimonial.photo?.startsWith('http') ? testimonial.photo : BASE_URL + testimonial.photo}
                            alt={testimonial.name}
                            className="h-full w-full object-cover"
                          />
                        </div>
                        <div>
                          <h5 className="font-semibold text-[#030504]">{testimonial.name}</h5>
                          <p className="text-sm leading-[21px] text-cosmetics-grey">
                            {testimonial.rating}/5
                          </p>
                        </div>
                      </div>
                      <div className="stars flex items-center">
                        {Array.from({ length: Math.round(parseFloat(testimonial.rating)) }).map((_, i) => (
                          <img
                            key={i}
                            src="/assets/images/icons/star-big.svg"
                            alt="icon"
                            className="size-[20px] shrink-0"
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="swiper-slide !w-fit">
                <div className="flex w-[330px] flex-col gap-4 rounded-3xl bg-[#F5F5F5] p-[20px]">
                  <div className="flex flex-col items-center justify-center gap-3 py-8">
                    <svg className="size-[48px] text-cosmetics-grey" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 8h10M7 12h10m-10 4h10M5 3a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2V5a2 2 0 00-2-2H5z" />
                    </svg>
                    <p className="text-center text-cosmetics-grey">
                      Belum ada testimoni untuk produk ini
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
      <section id="NaturalBenefits">
        <div className="flex flex-col gap-[14px] px-5 pb-[125px]">
          <h3 className="font-bold">Natural Benefits</h3>
          {cosmetic?.benefits && cosmetic.benefits.length > 0 ? (
            cosmetic.benefits.map((benefit, index) => (
              <div key={benefit.id}>
                <div className="flex items-center gap-3">
                  <img
                    src="/assets/images/icons/benefit.svg"
                    alt="icon"
                    className="size-[32px] shrink-0"
                  />
                  <p className="leading-[28px]">
                    {benefit.name}
                  </p>
                </div>
                {index < cosmetic.benefits.length - 1 && <hr className="border-[#E3E3E4]" />}
              </div>
            ))
          ) : (
            <p>No benefits available</p>
          )}
        </div>
      </section>
    </div>
    <nav className="fixed bottom-0 left-0 right-0 z-30">
      <div className="relative mx-auto flex max-w-[640px] items-center gap-[55px] bg-white p-5">
        <div className="flex flex-col gap-1 text-start">
          <strong className="whitespace-nowrap text-xl font-bold leading-[30px]">
            Rp {cosmetic?.price.toLocaleString('id-ID')}
          </strong>
          <p className="text-sm leading-[21px] text-cosmetics-grey">
            /quantity
          </p>
        </div>
        <button
          type="button"
          onClick={handleAddToCart}
          disabled={isAdding}
          className="flex w-full items-center justify-center gap-[10px] rounded-full bg-cosmetics-gradient-pink-white py-[14px] transition-all duration-300 hover:shadow-[0px_6px_22px_0px_#FF4D9E82] disabled:opacity-50"
        >
          <p className="font-semibold text-white">{isAdding ? "Adding..." : "Add to Cart"}</p>
          <img
            src="/assets/images/icons/cart-white.svg"
            alt="icon"
            className="size-[24px] shrink-0"
          />
        </button>
      </div>
    </nav>
  </form>
</main>

  );
}
