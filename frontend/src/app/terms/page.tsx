import React from "react";
import Link from "next/link";

export default function TermsOfServicePage() {
  return (
    <div className="mx-auto max-w-[820px] px-4 py-10 sm:px-6 space-y-8">
      <header className="space-y-2 border-b border-subtle pb-5">
        <p className="epoch-meta-tag text-forest-ink">Ketentuan Layanan Epoch</p>
        <h1 className="text-[34px] font-normal sm:text-[42px]">Terms of Service</h1>
        <p className="text-[14px] text-ink-muted">Panduan penggunaan platform belajar AI & Data Science Epoch.</p>
      </header>

      <section className="space-y-3 text-[15px] leading-relaxed text-ink-secondary">
        <h2 className="text-[22px] font-normal text-ink">1. Tujuan Pendidikan & Komputasi BYOC</h2>
        <p>
          Epoch disediakan sebagai lingkungan belajar interaktif kecerdasan buatan, pemrograman Python, dan sains data dengan prinsip Bring Your Own Compute (BYOC). Eksekusi kode dilakukan langsung oleh peramban pengguna (Pyodide) atau runtime lokal Epoch Companion App di perangkat pengguna.
        </p>

        <h2 className="pt-3 text-[22px] font-normal text-ink">2. Akun, Kepemilikan Notebook & Penghapusan Data</h2>
        <p>
          Seluruh catatan dan berkas notebook `.ipynb` yang disimpan melalui Google Drive menjadi hak milik penuh pengguna. Anda dapat mengekspor seluruh progres belajar dalam format JSON atau menghapus akun beserta datanya secara permanen kapan saja melalui halaman Profil (`/profile`).
        </p>

        <h2 className="pt-3 text-[22px] font-normal text-ink">3. Atribusi Sumber Terbuka</h2>
        <p>
          Kurikulum praktik, notebook `.ipynb`, dan video kuliah eksternal dalam pustaka Epoch mempertahankan atribusi penulis asli masing-masing repositori dan kanal pengajaran.
        </p>
      </section>

      <div className="border-t border-subtle pt-5 flex gap-3">
        <Link href="/privacy" className="epoch-btn-secondary px-4 py-2 text-[13px] no-underline">
          Kebijakan Privasi
        </Link>
        <Link href="/dashboard" className="epoch-btn-primary px-4 py-2 text-[13px] no-underline">
          Kembali ke Dashboard
        </Link>
      </div>
    </div>
  );
}
