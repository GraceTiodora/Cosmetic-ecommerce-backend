import { Link } from "react-router-dom";

export default function HelpsPage() {
  return (
    <main className="mx-auto min-h-screen max-w-[640px] bg-[#F6F6F8] flex flex-col items-center pt-10 pb-20">
      <section className="w-full flex flex-col items-center gap-6">
        <div className="flex flex-col items-center gap-2">
          <img src="/assets/images/icons/help.svg" alt="Help Icon" className="size-16" />
          <h1 className="text-2xl font-bold text-cosmetics-purple">Bantuan & Layanan</h1>
          <p className="text-cosmetics-grey text-center max-w-xs">
            Ada pertanyaan atau butuh bantuan? Tim kami siap membantu kamu 24/7. Temukan jawaban atau hubungi kami langsung!
          </p>
        </div>
        <div className="w-full flex flex-col gap-4 mt-6">
          <div className="rounded-2xl bg-white p-5 flex items-center gap-4 shadow-sm">
            <img src="/assets/images/icons/faq.svg" alt="FAQ" className="size-10" />
            <div>
              <h2 className="font-semibold text-cosmetics-pink">FAQ</h2>
              <p className="text-sm text-cosmetics-grey">Lihat pertanyaan yang sering diajukan seputar layanan kami.</p>
            </div>
          </div>
          <div className="rounded-2xl bg-white p-5 flex items-center gap-4 shadow-sm">
            <img src="/assets/images/icons/chat.svg" alt="Live Chat" className="size-10" />
            <div>
              <h2 className="font-semibold text-cosmetics-purple">Live Chat</h2>
              <p className="text-sm text-cosmetics-grey">Chat langsung dengan customer service kami kapan saja.</p>
            </div>
          </div>
          <div className="rounded-2xl bg-white p-5 flex items-center gap-4 shadow-sm">
            <img src="/assets/images/icons/tel.svg" alt="Call Center" className="size-10" />
            <div>
              <h2 className="font-semibold text-cosmetics-pink">Call Center</h2>
              <p className="text-sm text-cosmetics-grey">Hubungi kami di <a href="tel:+6281234567890" className="text-cosmetics-purple underline">+62 812-3456-7890</a></p>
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
