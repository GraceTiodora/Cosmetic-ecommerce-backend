import { Link } from "react-router-dom";

export default function PerksPage() {
  return (
    <main className="mx-auto min-h-screen max-w-[640px] bg-[#F6F6F8] flex flex-col items-center pt-10 pb-20">
      <section className="w-full flex flex-col items-center gap-6">
        <div className="flex flex-col items-center gap-2">
          <img src="/assets/images/icons/gift.svg" alt="Perks Icon" className="size-16" />
          <h1 className="text-2xl font-bold text-cosmetics-purple">Perks & Rewards</h1>
          <p className="text-cosmetics-grey text-center max-w-xs">
            Nikmati berbagai keuntungan dan rewards eksklusif untuk setiap transaksi dan aktivitas kamu di Dora Cosmetic!
          </p>
        </div>
        <div className="w-full flex flex-col gap-4 mt-6">
          <div className="rounded-2xl bg-white p-5 flex items-center gap-4 shadow-sm">
            <img src="/assets/images/icons/discount.svg" alt="Discount" className="size-10" />
            <div>
              <h2 className="font-semibold text-cosmetics-pink">Diskon Spesial Member</h2>
              <p className="text-sm text-cosmetics-grey">Dapatkan diskon khusus untuk member setiap bulan.</p>
            </div>
          </div>
          <div className="rounded-2xl bg-white p-5 flex items-center gap-4 shadow-sm">
            <img src="/assets/images/icons/point.svg" alt="Points" className="size-10" />
            <div>
              <h2 className="font-semibold text-cosmetics-purple">Point Setiap Transaksi</h2>
              <p className="text-sm text-cosmetics-grey">Kumpulkan point dan tukarkan dengan hadiah menarik.</p>
            </div>
          </div>
          <div className="rounded-2xl bg-white p-5 flex items-center gap-4 shadow-sm">
            <img src="/assets/images/icons/gift.svg" alt="Birthday Gift" className="size-10" />
            <div>
              <h2 className="font-semibold text-cosmetics-pink">Birthday Gift</h2>
              <p className="text-sm text-cosmetics-grey">Hadiah spesial di hari ulang tahunmu.</p>
            </div>
          </div>
        </div>
      </section>
      <div className="mt-10">
        <Link to="/" className="rounded-full bg-cosmetics-gradient-pink-white px-8 py-3 text-white font-semibold shadow-md hover:shadow-lg transition-all">Kembali ke Beranda</Link>
      </div>
    </main>
  );
}
