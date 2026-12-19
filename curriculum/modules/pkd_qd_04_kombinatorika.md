# Question Drill 4: Kombinatorika & Kaidah Pencacahan

> **Sesi Latihan Intensif:** Pertemuan 4 Question Drill OSN Informatika  
> **Topik Inti:** Permutasi, Kombinasi, Stars and Bars, dan Pigeonhole Principle  
> **Jalur:** OSN Informatika (Bagian 5: Question Drill)

---

## Ringkasan Sesi
Strategi pencacahan rute kisi, partisi bilangan bulat non-negatif, pemilihan delegasi berkondisi, dan pembuktian batas bawah dengan prinsip sarang merpati.

---

## Pokok Bahasan Pertemuan 4
1. **Rumus Permutasi dan Kombinasi:**
   $$P(n, r) = \frac{n!}{(n - r)!}, \quad C(n, r) = \binom{n}{r} = \frac{n!}{r!(n - r)!}$$
2. **Metode Stars and Bars (Bintang dan Sekat):**
   Jumlah cara membagi $n$ objek identik ke dalam $k$ wadah berbeda:
   - Wadah boleh kosong ($x_i \ge 0$): $\binom{n + k - 1}{k - 1}$
   - Wadah tidak boleh kosong ($x_i \ge 1$): $\binom{n - 1}{k - 1}$
3. **Pigeonhole Principle (PHP):**
   Jika $N$ item ditempatkan ke dalam $k$ kotak, maka setidaknya ada satu kotak yang memuat $\lceil N / k \rceil$ item.


---

## Rekaman Kelas & Video Pembahasan
Materi ini terhubung dengan rekaman sesi kelas Zoom bahasa Indonesia dan video suplemen resmi untuk memperdalam teknik penyelesaian soal secara interaktif.
