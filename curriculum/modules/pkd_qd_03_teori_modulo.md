# Question Drill 3: Teori Modulo & Aritmetika Modular

> **Sesi Latihan Intensif:** Pertemuan 3 Question Drill OSN Informatika  
> **Topik Inti:** Kongruensi Modular, Fast Exponentiation, Modular Inverse, dan Teorema Fermat  
> **Jalur:** OSN Informatika (Bagian 5: Question Drill)

---

## Ringkasan Sesi
Teknik perhitungan angka raksasa di bawah modulo $10^9 + 7$, perpangkatan cepat bilangan bulat, dan penyelesaian invers perkalian modulo bilangan prima.

---

## Pokok Bahasan Pertemuan 3
1. **Sifat Aljabar Modular:**
   $$(a + b) \bmod m = ((a \bmod m) + (b \bmod m)) \bmod m$$
   $$(a \times b) \bmod m = ((a \bmod m) \times (b \bmod m)) \bmod m$$
2. **Teorema Kecil Fermat (*Fermat's Little Theorem*):**
   Jika $p$ bilangan prima dan $\gcd(a, p) = 1$, maka:
   $$a^{p-1} \equiv 1 \pmod p \implies a^{-1} \equiv a^{p-2} \pmod p$$
3. **Algoritma Binary Exponentiation $\mathcal{O}(\log b)$:**
   Menghitung $(a^b) \bmod m$ dalam waktu sub-milidetik untuk $b \le 10^{18}$.

```cpp
long long power_mod(long long base, long long exp, long long mod) {
    long long res = 1;
    base %= mod;
    while (exp > 0) {
        if (exp % 2 == 1) {res = (res * base) % mod;
        base = (base * base) % mod;
        exp /= 2;
    }
    return res;
}
```


---

## Rekaman Kelas & Video Pembahasan
Materi ini terhubung dengan rekaman sesi kelas Zoom bahasa Indonesia dan video suplemen resmi untuk memperdalam teknik penyelesaian soal secara interaktif.
