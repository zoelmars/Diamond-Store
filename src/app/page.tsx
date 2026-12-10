import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Banknote,
  CheckCircle2,
  Clock3,
  CreditCard,
  Gem,
  History,
  LockKeyhole,
  PackageCheck,
  ShieldCheck,
  ShoppingCart,
  Sparkles,
  UserRoundCheck,
  Zap,
} from "lucide-react";
import type { OrderStatus } from "@prisma/client";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { OrderStatusBadge } from "@/components/orders/order-status-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  MLBB_GAME,
  ORDER_STATUS_META,
  ORDER_STATUS_VALUES,
  PRICE_PER_DIAMOND,
  QUICK_AMOUNTS,
} from "@/lib/constants";
import { formatIDR, formatNumber } from "@/lib/utils";
import { getSessionUser } from "@/server/guards";

const features = [
  {
    icon: Gem,
    title: "Harga Tetap Rp1.000 / Diamond",
    description:
      "Tidak ada harga bertingkat atau biaya tersembunyi. Total selalu nominal diamond dikali Rp1.000.",
  },
  {
    icon: UserRoundCheck,
    title: "Akun Wajib Login",
    description:
      "Setiap pesanan terhubung ke akun customer sehingga riwayat dan status transaksi selalu bisa dilacak.",
  },
  {
    icon: ShieldCheck,
    title: "Validasi di Server",
    description:
      "Nominal, harga, dan total dihitung ulang di backend dengan Zod. Data dari browser tidak pernah dipercaya.",
  },
  {
    icon: Banknote,
    title: "Pembayaran Manual",
    description:
      "Transfer bank atau e-wallet, lalu unggah bukti pembayaran langsung dari halaman pesanan.",
  },
  {
    icon: Clock3,
    title: "Verifikasi Admin",
    description:
      "Status pembayaran hanya berubah menjadi terverifikasi setelah admin memeriksa bukti secara manual.",
  },
  {
    icon: History,
    title: "Transaksi Tercatat",
    description:
      "Setiap perubahan status tersimpan di database beserta jejak audit siapa yang melakukannya.",
  },
];

const steps = [
  {
    icon: ShoppingCart,
    title: "Daftar & masuk",
    description:
      "Buat akun customer lalu masuk. Kamu perlu akun untuk membuat pesanan dan memantau status.",
  },
  {
    icon: Sparkles,
    title: "Isi nominal diamond",
    description:
      "Masukkan User ID, Server ID, dan nominal diamond dalam bilangan bulat. Total muncul otomatis.",
  },
  {
    icon: CreditCard,
    title: "Bayar & unggah bukti",
    description:
      "Transfer sesuai total pesanan, lalu unggah bukti pembayaran agar diperiksa admin.",
  },
  {
    icon: PackageCheck,
    title: "Verifikasi & kirim",
    description:
      "Setelah admin memverifikasi, diamond dikirim manual ke akun Mobile Legends kamu.",
  },
];

const faqs = [
  {
    question: "Berapa harga satu diamond?",
    answer:
      "Harga satu diamond adalah Rp1.000. Total pembayaran dihitung dari jumlah diamond dikali Rp1.000 dan divalidasi ulang di server saat pesanan dibuat.",
  },
  {
    question: "Metode pembayaran apa yang tersedia?",
    answer:
      "Pembayaran dilakukan manual melalui transfer bank atau e-wallet. Detail nomor rekening tampil di halaman pesanan setelah kamu membuat order.",
  },
  {
    question: "Kapan status pembayaran berubah?",
    answer:
      "Status pembayaran hanya berubah menjadi terverifikasi setelah admin memeriksa bukti pembayaran secara manual. Sistem tidak pernah menandai lunas secara otomatis.",
  },
  {
    question: "Apakah harus punya akun?",
    answer:
      "Ya. Customer wajib memiliki akun dan login agar pesanan, bukti pembayaran, dan riwayat transaksi tercatat dengan aman atas nama akun tersebut.",
  },
  {
    question: "Bagaimana diamond dikirim?",
    answer:
      "Admin mengirim diamond secara manual ke User ID dan Server ID yang kamu masukkan. Pastikan datanya benar sebelum membuat pesanan.",
  },
  {
    question: "Apakah transaksi saya tercatat?",
    answer:
      "Semua pesanan, pembayaran, verifikasi, dan pengiriman tersimpan di database beserta riwayat status lengkap.",
  },
];

const priceExamples = [100, 500, 1000, 5000, 10000];

export default async function HomePage() {
  const user = await getSessionUser();
  const topupHref = user ? "/topup" : "/register";

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader user={user} />

      <main className="flex-1">
        <section className="relative overflow-hidden">
          <div className="hero-grid absolute inset-0" aria-hidden />
          <div className="glow-orb -top-24 left-1/2 h-72 w-[36rem] -translate-x-1/2 opacity-40" aria-hidden />
          <div className="container relative grid items-center gap-14 py-16 lg:grid-cols-[1.05fr_0.95fr] lg:py-24">
            <div className="animate-in-up">
              <Badge
                variant="outline"
                className="mb-5 gap-2 border-primary/30 bg-primary/5 px-3 py-1 text-primary"
              >
                <span className="relative flex h-1.5 w-1.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-75" />
                  <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-primary" />
                </span>
                {MLBB_GAME.shortName} · Harga Tetap
              </Badge>

              <h1 className="font-display text-4xl font-bold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">
                Top Up Diamond
                <br />
                Mobile Legends,{" "}
                <span className="text-gradient">Rp1.000</span>
                <br />
                per diamond.
              </h1>

              <p className="mt-6 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
                Pilih nominal diamond dalam bilangan bulat, bayar secara manual,
                dan biarkan admin memverifikasi serta mengirim diamond langsung
                ke akunmu. Transparan dari checkout sampai selesai.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Button asChild variant="gradient" size="lg">
                  <Link href={topupHref}>
                    Top Up Sekarang <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
                <Button asChild variant="outline" size="lg">
                  <Link href="/#cara-kerja">Lihat Cara Kerja</Link>
                </Button>
              </div>

              <ul className="mt-8 grid gap-2.5 text-sm text-muted-foreground sm:grid-cols-2">
                {[
                  "Harga dihitung & divalidasi backend",
                  "Verifikasi pembayaran oleh admin",
                  "Pengiriman diamond manual",
                  "Semua transaksi tercatat di database",
                ].map((item) => (
                  <li key={item} className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-primary" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <div className="relative mx-auto w-full max-w-md">
              <div className="glow-orb -right-10 top-10 h-56 w-56 opacity-40" aria-hidden />
              <div className="relative rounded-3xl border border-white/10 bg-card/80 p-6 shadow-2xl ring-glow backdrop-blur-xl sm:p-7">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-cta shadow-glow-sm">
                      <Gem className="h-5 w-5 text-white" />
                    </span>
                    <div>
                      <p className="text-sm font-semibold">Kalkulator Diamond</p>
                      <p className="text-xs text-muted-foreground">
                        Harga tetap, tanpa biaya tambahan
                      </p>
                    </div>
                  </div>
                  <Badge variant="success" className="gap-1">
                    <BadgeCheck className="h-3 w-3" /> Resmi
                  </Badge>
                </div>

                <div className="mt-6 rounded-2xl border border-white/5 bg-black/30 p-5 text-center">
                  <p className="text-xs uppercase tracking-widest text-muted-foreground">
                    Contoh 500 Diamond
                  </p>
                  <p className="mt-2 font-display text-4xl font-bold text-gradient">
                    {formatIDR(500 * PRICE_PER_DIAMOND)}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {formatIDR(PRICE_PER_DIAMOND)} × 500 diamond
                  </p>
                </div>

                <div className="mt-5 grid grid-cols-3 gap-2">
                  {QUICK_AMOUNTS.slice(0, 3).map((amount) => (
                    <Link
                      key={amount}
                      href={`${topupHref}${user ? `?amount=${amount}` : ""}`}
                      className="rounded-lg border border-border/70 bg-secondary/40 px-2 py-2.5 text-center text-xs font-semibold transition-colors hover:border-primary/50 hover:bg-primary/10"
                    >
                      {formatNumber(amount)}
                      <span className="mt-0.5 block text-[10px] font-normal text-muted-foreground">
                        {formatIDR(amount * PRICE_PER_DIAMOND)}
                      </span>
                    </Link>
                  ))}
                </div>

                <div className="mt-5 flex items-start gap-2 rounded-lg border border-amber-500/20 bg-amber-500/5 p-3 text-xs leading-relaxed text-amber-100/90">
                  <LockKeyhole className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
                  Pembayaran manual — status berhasil hanya setelah admin
                  memverifikasi bukti transfer.
                </div>

                <Button asChild variant="gradient" className="mt-5 w-full">
                  <Link href={topupHref}>
                    Mulai Top Up <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
              </div>

              <div className="absolute -left-5 top-24 hidden animate-in-up items-center gap-2 rounded-xl border border-white/10 bg-card/95 px-3 py-2 text-xs shadow-xl backdrop-blur sm:flex">
                <ShieldCheck className="h-4 w-4 text-emerald-400" />
                Pembayaran diverifikasi admin
              </div>
              <div className="absolute -bottom-5 -right-3 hidden items-center gap-2 rounded-xl border border-white/10 bg-card/95 px-3 py-2 text-xs shadow-xl backdrop-blur sm:flex">
                <Zap className="h-4 w-4 text-violet-400" />
                Diamond terkirim manual
              </div>
            </div>
          </div>
        </section>

        <section className="border-y border-white/5 bg-white/[0.015]">
          <div className="container grid grid-cols-2 gap-6 py-8 lg:grid-cols-4">
            {[
              { value: formatIDR(PRICE_PER_DIAMOND), label: "Harga per diamond" },
              { value: "100%", label: "Pembayaran diverifikasi manual" },
              { value: "Manual", label: "Pengiriman oleh admin" },
              { value: "Real-time", label: "Status pesanan tersimpan" },
            ].map((stat) => (
              <div key={stat.label}>
                <p className="font-display text-2xl font-bold text-gradient-purple">
                  {stat.value}
                </p>
                <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="container py-20" id="fitur">
          <div className="mx-auto max-w-2xl text-center">
            <Badge variant="primary" className="mb-3">
              Kenapa Diamond Store
            </Badge>
            <h2 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
              Dibangun untuk transaksi yang{" "}
              <span className="text-gradient">jelas dan aman</span>
            </h2>
            <p className="mt-4 text-muted-foreground">
              Tanpa payment gateway otomatis dan tanpa klaim palsu. Setiap
              langkah transaksi dilakukan secara nyata dan tercatat.
            </p>
          </div>

          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => {
              const Icon = feature.icon;
              return (
                <div
                  key={feature.title}
                  className="group rounded-2xl border border-border/70 bg-card/60 p-6 transition-all hover:-translate-y-0.5 hover:border-primary/30 hover:bg-card"
                >
                  <span className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary ring-1 ring-primary/20 transition-colors group-hover:bg-primary/15">
                    <Icon className="h-5 w-5" />
                  </span>
                  <h3 className="font-display text-base font-semibold">
                    {feature.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        <section className="border-y border-white/5 bg-black/20" id="cara-kerja">
          <div className="container py-20">
            <div className="mx-auto max-w-2xl text-center">
              <Badge variant="primary" className="mb-3">
                Cara Kerja
              </Badge>
              <h2 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
                Empat langkah, tanpa kebingungan
              </h2>
              <p className="mt-4 text-muted-foreground">
                Alur transaksi manual yang dirancang supaya kamu selalu tahu
                pesanan sedang berada di tahap mana.
              </p>
            </div>

            <div className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              {steps.map((step, index) => {
                const Icon = step.icon;
                return (
                  <div
                    key={step.title}
                    className="relative rounded-2xl border border-border/70 bg-card/60 p-6"
                  >
                    <span className="absolute right-5 top-5 font-display text-4xl font-bold text-white/5">
                      0{index + 1}
                    </span>
                    <span className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-cta/90 text-white shadow-glow-sm">
                      <Icon className="h-5 w-5" />
                    </span>
                    <h3 className="font-display text-base font-semibold">
                      {step.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                      {step.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <section className="container py-20" id="harga">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <div>
              <Badge variant="primary" className="mb-3">
                Harga Transparan
              </Badge>
              <h2 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
                Satu harga untuk semua nominal
              </h2>
              <p className="mt-4 text-muted-foreground">
                Berapa pun nominal yang kamu pilih, harga per diamond tetap
                Rp1.000. Total dihitung otomatis dan divalidasi ulang di server.
              </p>

              <ul className="mt-6 space-y-3 text-sm">
                {[
                  "Nominal bebas dalam bilangan bulat",
                  "Minimal 1 diamond, maksimal 100.000 diamond per pesanan",
                  "Total = nominal × Rp1.000",
                  "Tidak ada biaya admin tambahan",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                    <span className="text-muted-foreground">{item}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Button asChild variant="gradient">
                  <Link href={topupHref}>
                    Hitung Nominal Kamu <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
                <Button asChild variant="outline">
                  <Link href="/#faq">Baca FAQ</Link>
                </Button>
              </div>
            </div>

            <div className="overflow-hidden rounded-2xl border border-border/70 bg-card/70">
              <div className="flex items-center justify-between border-b border-border/70 bg-white/[0.02] px-6 py-4">
                <div className="flex items-center gap-2">
                  <Gem className="h-4 w-4 text-primary" />
                  <p className="text-sm font-semibold">Contoh Harga</p>
                </div>
                <Badge variant="outline">{formatIDR(PRICE_PER_DIAMOND)} /</Badge>
              </div>
              <div className="divide-y divide-border/50">
                {priceExamples.map((amount) => (
                  <div
                    key={amount}
                    className="flex items-center justify-between px-6 py-3.5 text-sm"
                  >
                    <span className="flex items-center gap-2 text-muted-foreground">
                      <Gem className="h-3.5 w-3.5 text-violet-400" />
                      {formatNumber(amount)} diamond
                    </span>
                    <span className="font-semibold">
                      {formatIDR(amount * PRICE_PER_DIAMOND)}
                    </span>
                  </div>
                ))}
              </div>
              <div className="border-t border-border/70 px-6 py-4 text-xs text-muted-foreground">
                Nominal lain tetap bisa dimasukkan pada form top up.
              </div>
            </div>
          </div>
        </section>

        <section className="border-y border-white/5 bg-black/20">
          <div className="container py-20">
            <div className="mx-auto max-w-2xl text-center">
              <Badge variant="primary" className="mb-3">
                Status Transaksi
              </Badge>
              <h2 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
                Selalu tahu posisi pesananmu
              </h2>
              <p className="mt-4 text-muted-foreground">
                Setiap status memiliki arti yang jelas dan hanya berubah melalui
                aksi yang sah di backend.
              </p>
            </div>

            <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {ORDER_STATUS_VALUES.map((status: OrderStatus) => (
                <div
                  key={status}
                  className="rounded-xl border border-border/70 bg-card/60 p-5"
                >
                  <OrderStatusBadge status={status} />
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                    {ORDER_STATUS_META[status].description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="container py-20" id="faq">
          <div className="mx-auto max-w-3xl">
            <div className="text-center">
              <Badge variant="primary" className="mb-3">
                FAQ
              </Badge>
              <h2 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
                Pertanyaan yang sering diajukan
              </h2>
            </div>

            <div className="mt-10 space-y-3">
              {faqs.map((faq) => (
                <details
                  key={faq.question}
                  className="group rounded-xl border border-border/70 bg-card/60 px-5 py-4 open:border-primary/30 open:bg-card"
                >
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-semibold">
                    {faq.question}
                    <span className="text-lg leading-none text-muted-foreground transition-transform group-open:rotate-45">
                      +
                    </span>
                  </summary>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                    {faq.answer}
                  </p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="container pb-20">
          <div className="relative overflow-hidden rounded-3xl border border-primary/25 bg-cta px-6 py-12 text-center sm:px-12">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.18),transparent_55%)]" aria-hidden />
            <div className="relative">
              <h2 className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
                Siap top up diamond hari ini?
              </h2>
              <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-white/80 sm:text-base">
                Buat akun, masukkan nominal, dan selesaikan pembayaran manual.
                Admin akan memverifikasi dan mengirim diamond ke akunmu.
              </p>
              <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
                <Button
                  asChild
                  size="lg"
                  className="bg-white text-violet-900 hover:bg-white/90"
                >
                  <Link href={topupHref}>
                    Mulai Top Up <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
                {!user && (
                  <Button
                    asChild
                    size="lg"
                    variant="outline"
                    className="border-white/40 bg-transparent text-white hover:bg-white/10 hover:text-white"
                  >
                    <Link href="/login">Sudah punya akun?</Link>
                  </Button>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
