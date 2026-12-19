import React from "react";
import Link from "next/link";

export default function PrivacyPolicyPage() {
  return (
    <div className="mx-auto max-w-[820px] px-4 py-10 sm:px-6 space-y-8">
      <header className="space-y-2 border-b border-subtle pb-5">
        <p className="epoch-meta-tag text-forest-ink">Kebijakan Privasi Epoch</p>
        <h1 className="text-[34px] font-normal sm:text-[42px]">Privacy Policy</h1>
        <p className="text-[14px] text-ink-muted">Berlaku untuk layanan web Epoch dan Epoch Companion App.</p>
      </header>

      <section className="space-y-3 text-[15px] leading-relaxed text-ink-secondary">
        <h2 className="text-[22px] font-normal text-ink">1. Data Profil Google OAuth</h2>
        <p>
          Saat Anda memilih masuk menggunakan Google SSO, Epoch hanya membaca identitas profil dasar (`openid`, `email`, dan `profile`) untuk menyimpan progres belajar, XP, riwayat latihan, serta tautan portofolio publik apabila Anda mengaktifkannya.
        </p>

        <h2 className="pt-3 text-[22px] font-normal text-ink">2. Ruang Lingkup Google Drive (`drive.file`)</h2>
        <p>
          Izin Google Drive bersifat opsional melalui otorisasi bertahap. Epoch hanya memakai scope <code className="font-mono text-ink">https://www.googleapis.com/auth/drive.file</code> untuk membuat serta memperbarui berkas `.ipynb` di dalam folder khusus <code className="font-mono text-ink">Epoch Workspace/</code>. Epoch tidak memiliki akses untuk membaca atau menghapus berkas Google Drive pribadi Anda di luar folder tersebut.
        </p>

        <h2 className="pt-3 text-[22px] font-normal text-ink">3. Eksekusi Kode di Perangkat Lokal</h2>
        <p>
          Kode Python dan dataset yang dijalankan melalui Epoch Companion App (<code className="font-mono text-ink">127.0.0.1:8765</code>) atau Pyodide WebAssembly diproses seluruhnya di perangkat Anda sendiri. Tidak ada dataset mentah pengguna yang diunggah ke server pusat Epoch.
        </p>
      </section>

      <div className="border-t border-subtle pt-5 flex gap-3">
        <Link href="/terms" className="epoch-btn-secondary px-4 py-2 text-[13px] no-underline">
          Ketentuan Layanan
        </Link>
        <Link href="/dashboard" className="epoch-btn-primary px-4 py-2 text-[13px] no-underline">
          Kembali ke Dashboard
        </Link>
      </div>
    </div>
  );
}
