# Question Drill 2: Teori Bilangan & Teori Himpunan

> **Sesi Latihan Intensif:** Pertemuan 2 Question Drill OSN Informatika  
> **Topik Inti:** Sifat Keterbagian, FPB/KPK Euclidean, Faktorisasi Prima, dan Prinsip Inklusi-Eksklusi  
> **Jalur:** OSN Informatika (Bagian 5: Question Drill)

---

## Ringkasan Sesi
Pembahasan mendalam penentuan faktor persekutuan terbesar, algoritma Euclid $\mathcal{O}(\log(\min(a,b)))$, sieve of Eratosthenes, dan penghitungan kardinalitas gabungan himpunan.

---

## Pokok Bahasan Pertemuan 2
1. **Algoritma Euclidean untuk $\gcd(a, b)$:**
   $$\gcd(a, b) = \gcd(b, a \bmod b), \quad \gcd(a, 0) = a$$
2. **Hubungan FPB dan KPK:**
   $$\text{lcm}(a, b) = \frac{a \times b}{\gcd(a, b)}$$
3. **Banyaknya Pembagi Positif:**
   Jika faktorisasi prima dari $N = p_1^{a_1} p_2^{a_2} \dots p_k^{a_k}$, maka:
   $$d(N) = (a_1 + 1)(a_2 + 1) \dots (a_k + 1)$$
4. **Prinsip Inklusi-Eksklusi (PIE):**
   $$|A \cup B \cup C| = |A| + |B| + |C| - (|A \cap B| + |A \cap C| + |B \cap C|) + |A \cap B \cap C|$$

### Contoh Kode Efisien $\gcd$ dalam C++:
```cpp
#include <iostream>
using namespace std;
long long gcd(long long a, long long b) {
    while (b != 0) {
        long long temp = b;
        b = a % b;
        a = temp;
    }
    return a;
}
long long lcm(long long a, long long b) {
    return (a / gcd(a, b)) * b;
}
```


---

## Rekaman Kelas & Video Pembahasan
Materi ini terhubung dengan rekaman sesi kelas Zoom bahasa Indonesia dan video suplemen resmi untuk memperdalam teknik penyelesaian soal secara interaktif.
