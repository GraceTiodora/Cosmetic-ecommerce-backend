import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import type { Category, Cosmetic } from "../types/type";
import apiClient from "../services/apiService";

export default function CategoryPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();

  const [category, setCategory] = useState<Category | null>(null);
  const [cosmetics, setCosmetics] = useState<Cosmetic[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiClient
      .get(`/category/${slug}`)
      .then((response) => {
        setCategory(response.data.data);
        setCosmetics(response.data.data.cosmetics || []);
        setLoading(false);
      })
      .catch((error) => {
        setError(error?.response?.data?.message || error?.message || 'Failed to load category');
        setLoading(false);
      });
  }, [slug]);

  if (loading) {
    return <p>Loading...</p>;
  }

  if (error) {
    return <p>Error loading: {error}</p>;
  }

  if (!category) {
    return <p>Category not found</p>;
  }

  const BASEURL = import.meta.env.VITE_REACT_STORAGE_URL;

  return (
<main className="mx-auto flex min-h-screen max-w-[640px] flex-col gap-5 bg-[#F6F6F8] pb-[102px]">
  <section id="NavTop" className="mt-5 px-5">
    <div className="flex w-full flex-col gap-5 rounded-3xl bg-white px-3 pb-5 pt-3">
      <div className="flex items-center justify-between">
        {/* FIXED: Back button */}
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
            Category
          </h1>
          <p className="text-center text-sm leading-[21px] text-cosmetics-grey">
            You deserve beauty life
          </p>
        </div>
        {/* FIXED: Cart link */}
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
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex size-[70px] shrink-0 items-center justify-center overflow-hidden rounded-full">
            <img
              src={category.photo?.startsWith('http') ? category.photo : BASEURL + category.photo}
              alt={category.name}
              className="h-full w-full object-cover"
            />
          </div>
          <div className="flex flex-col gap-1">
            <h2 className="text-lg font-bold leading-[27px]">{category.name}</h2>
            <p className="text-sm leading-[21px] text-cosmetics-grey">
              {category.cosmetics_count}
            </p>
          </div>
        </div>
        <div className="stars flex items-center">
          <img
            src="/assets/images/icons/star-big.svg"
            alt="icon"
            className="size-5 shrink-0"
          />
          <img
            src="/assets/images/icons/star-big.svg"
            alt="icon"
            className="size-5 shrink-0"
          />
          <img
            src="/assets/images/icons/star-big.svg"
            alt="icon"
            className="size-5 shrink-0"
          />
          <img
            src="/assets/images/icons/star-big.svg"
            alt="icon"
            className="size-5 shrink-0"
          />
          <img
            src="/assets/images/icons/star-big.svg"
            alt="icon"
            className="size-5 shrink-0"
          />
        </div>
      </div>
      <div className="box w-full h-[1px]" />
      <div className="grid grid-cols-2 gap-[24px]">
        <div className="flex items-center gap-[10px]">
          <img
            src="/assets/images/icons/guarantee.svg"
            alt="icon"
            className="size-[32px] shrink-0"
          />
          <div>
            <h3 className="text-sm font-semibold leading-[21px] text-[#030504]">
              Guarantee
            </h3>
            <p className="text-sm leading-[21px] text-[#43484C]">
              BPOM Certified
            </p>
          </div>
        </div>
        <div className="flex items-center gap-[10px]">
          <img
            src="/assets/images/icons/top-service.svg"
            alt="icon"
            className="size-[32px] shrink-0"
          />
          <div>
            <h3 className="text-sm font-semibold leading-[21px] text-[#030504]">
              Top Service
            </h3>
            <p className="text-sm leading-[21px] text-[#43484C]">Guarantee</p>
          </div>
        </div>
      </div>
    </div>
  </section>
  <section id="ListItems"> 
    <div className="flex flex-col gap-4 px-5">
{cosmetics.length > 0 ? (
  cosmetics.map((cosmetic) => (
    /* FIXED: Product detail link */
    <Link key={cosmetic.id} to={`/product/${cosmetic.slug}`}>
      <div className="flex h-[130px] items-center justify-center rounded-3xl transition-all duration-300 hover:bg-cosmetics-gradient-purple-pink">
        <div className="flex h-full w-full hover:h-[calc(100%_-_4px)] hover:w-[calc(100%_-_4px)] transtion-all duration-300 gap-4 rounded-[23px] hover:rounded-[22px] items-center bg-white px-4">
          <div className="flex size-[90px] shrink-0 items-center justify-center p-2">
            {cosmetic.thumbnail ? (
              <img
                src={cosmetic.thumbnail?.startsWith('http') ? cosmetic.thumbnail : BASEURL + cosmetic.thumbnail}
                alt={cosmetic.name}
                className="h-full w-full object-contain"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-gray-200">
                <span className="text-xs text-gray-500">No Image</span>
              </div>
            )}
          </div>
          <div className="flex w-full flex-col gap-[2px]">
            <h4 className="text-xs leading-[18px] text-cosmetics-purple">
              {cosmetic.brand ? (typeof cosmetic.brand === "string" ? cosmetic.brand : cosmetic.brand.name) : ""}
            </h4>
            <h3 className="line-clamp-2 h-[48px] w-full font-semibold">
              {cosmetic.name}
            </h3>
            <div className="flex items-center justify-between">
              <strong className="font-semibold text-cosmetics-pink">
                Rp {cosmetic.price.toLocaleString('id-ID')}
              </strong>
              <div className="flex items-center justify-center gap-[2px]">
                <img
                  src="/assets/images/icons/star.svg"
                  alt="icon"
                  className="size-4 shrink-0"
                />
                <p className="text-xs font-bold leading-[18px]">4.8</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Link>
  ))
) : (
  <p>belum ada data category</p>
)}
    </div>
  </section>
  <nav className="fixed bottom-5 left-0 right-0 z-30 mx-auto w-full">
    <div className="mx-auto max-w-[640px]">
      <button
        type="button"
        className="mx-auto flex items-center gap-[10px] rounded-full bg-cosmetics-gradient-pink-white px-5 py-[14px] transition-all duration-300 hover:shadow-[0px_6px_22px_0px_#FF4D9E82]"
      >
        <p className="font-semibold text-white">Item Filters</p>
        <img
          src="/assets/images/icons/filter.svg"
          alt="icon"
          className="size-[24px] shrink-0"
        />
      </button>
    </div>
  </nav>
</main>
  );
}