# Question Drill 1: Logika Aritmatika & Penalaran Simbolik

> **Sesi Latihan Intensif:** Pertemuan 1 Question Drill OSN Informatika  
> **Topik Inti:** Logika Proposisi, Tabel Kebenaran, Hukum De Morgan, dan Kuantor  
> **Jalur:** OSN Informatika (Bagian 5: Question Drill)

---

## Ringkasan Sesi
Pembahasan intensif soal-soal penalaran analitik, relasi implikasi ($P \implies Q$), bi-implikasi ($P \iff Q$), hukum negasi logika, serta pemodelan skenario teka-teki logika OSN.

---

## Pokok Bahasan Pertemuan 1
1. **Logika Proposisi dan Operasi Dasar:** Konjungsi ($\land$), Disjungsi ($\lor$), Negasi ($\neg$), dan Eksklusif ATAU ($\oplus$).
2. **Implikasi dan Hubungannya:**
   - Pernyataan awal: $P \implies Q$
   - Konvers: $Q \implies P$
   - Invers: $\neg P \implies \neg Q$
   - Kontraposisi: $\neg Q \implies \neg P$ (selalu bernilai ekuivalen logis dengan $P \implies Q$).
3. **Hukum De Morgan untuk Himpunan dan Logika:**
   $$\neg(P \land Q) \equiv \neg P \lor \neg Q$$
   $$\neg(P \lor Q) \equiv \neg P \land \neg Q$$
4. **Analisis Teka-Teki Logika Kesatria dan Pembohong (*Knights and Knaves*):**
   - Menentukan status kebenaran dari pernyataan yang saling bergantung (self-referential).

### Contoh Soal OSN & Strategi Eliminasi
> **Soal:** Di suatu pulau terdapat dua jenis penduduk: Kesatria (selalu berkata jujur) dan Penipu (selalu berbohong). Seseorang bernama A berkata: "Saya adalah seorang penipu atau B adalah seorang kesatria." Tentukan identitas A dan B!
>
> **Pembahasan:**
> - Misalkan $P$: A adalah kesatria, $Q$: B adalah kesatria.
> - Pernyataan A adalah $\neg P \lor Q$.
> - Jika A penipu ($P = \text{False}$), maka pernyataannya harus bernilai salah. Namun jika $P = \text{False}$, maka $\neg P$ bernilai benar sehingga $\neg P \lor Q$ bernilai benar (kontradiksi).
> - Oleh karena itu, A **pasti seorang Kesatria** ($P = \text{True}$).
> - Karena A jujur, maka $\neg P \lor Q$ harus benar. Karena $\neg P$ salah, maka $Q$ **harus benar** (B adalah Kesatria).
> - Kesimpulan: **A dan B keduanya adalah Kesatria.**


---

## Rekaman Kelas & Video Pembahasan
Materi ini terhubung dengan rekaman sesi kelas Zoom bahasa Indonesia dan video suplemen resmi untuk memperdalam teknik penyelesaian soal secara interaktif.
