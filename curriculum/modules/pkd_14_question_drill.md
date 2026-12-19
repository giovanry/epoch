# Section 3: Question Drill OSN Informatika (Pertemuan 1 - 10)

> **Materi Kurikulum Intensif:** Pembahasan Soal Seleksi OSN Informatika & Pelatihan Kompetitif  
> Sumber: Rekaman Video Zoom & Arsip Pembahasan Soal OSN 2024 - 2025  
> Jalur: **OSN Informatika (Buku PKD & C++)**

---

## 1. Silabus Kurikulum Question Drill

Program Question Drill dirancang untuk mengasah intuisi pemecahan masalah (problem solving) pada tipe-tipe soal seleksi Olimpiade Sains Nasional (OSN) bidang Informatika, mencakup logika matematika, kombinatorika, teori modulo, teori graf, serta berpikir komputasional (*computational thinking*).

Setiap pertemuan dilengkapi dengan rekaman video kelas interaktif bahasa Indonesia, analisis komprehensif, dan strategi pengerjaan soal di bawah batasan waktu.

---

## 2. Struktur Pertemuan Question Drill

### Pertemuan 1: Logika Aritmatika & Penalaran Simbolik
- **Fokus Materi:** Proposisi logika, tabel kebenaran, hukum De Morgan, relasi ekuivalensi, dan penalaran induktif/deduktif.
- **Tipe Soal:** Analisis kondisi berantai, pembuktian kebenaran premis logika, dan optimasi percabangan logika dalam algoritma.
- **Video Pembahasan:** Zoom Pertemuan 1 (Bahasa Indonesia).

### Pertemuan 2: Teori Bilangan & Teori Himpunan
- **Fokus Materi:** Sifat keterbagian, faktorisasi prima, FPB & KPK (Algoritma Euclidean), prinsip inklusi-eksklusi himpunan, dan diagram Venn multi-variabel.
- **Tipe Soal:** Menghitung jumlah elemen irisan, menentukan kelipatan bersama dalam rentang $[1, N]$, dan analisis keterbagian bilangan besar.
- **Video Pembahasan:** Zoom Pertemuan 2 (Bahasa Indonesia).

### Pertemuan 3: Teori Modulo & Aritmetika Modular
- **Fokus Materi:** Kekongruenan modular $a \equiv b \pmod m$, sifat penjumlahan dan perkalian modulo, *modular inverse*, dan Teorema Kecil Fermat $a^{p-1} \equiv 1 \pmod p$.
- **Tipe Soal:** Menghitung sisa pembagian bilangan pangkat raksasa, *fast exponentiation* $\mathcal{O}(\log N)$, dan penyelesaian persamaan linear kongruensi.
- **Video Pembahasan:** Zoom Pertemuan 3 (Bahasa Indonesia).

### Pertemuan 4: Kombinatorika & Peluang
- **Fokus Materi:** Kaidah perkalian & penjumlahan, permutasi dengan unsur identik, kombinasi $_n C_r$, *stars and bars*, dan Pigeonhole Principle (Prinsip Sarang Burung Merpati).
- **Tipe Soal:** Menghitung jumlah rute kisi (*grid paths*), pengaturan objek bersebelahan, dan pembuktian keberadaan kondisi tertentu dengan PHP.
- **Video Pembahasan:** Zoom Pertemuan 4 (Bahasa Indonesia).

### Pertemuan 5: Teori Graf & Model Representasi
- **Fokus Materi:** Komponen terhubung, derajat simpul (*handshaking lemma*), graf planar, pohon (*tree*), dan pemodelan permasalahan dunia nyata ke dalam struktur graf.
- **Tipe Soal:** Menentukan jumlah edge minimum untuk konektivitas, deteksi siklus, dan traversal BFS/DFS untuk menentukan jarak terpendek graf unweighted.
- **Video Pembahasan:** Zoom Pertemuan 5 (Bahasa Indonesia).

### Pertemuan 6 & 7: Computational Thinking (Bagian 1 & 2)
- **Fokus Materi:** Dekomposisi masalah, pengenalan pola, abstraksi, dan perancangan langkah algoritma terstruktur (pseudocode & flowchart).
- **Tipe Soal:** Soal bertipe Bebras Task tingkat lanjut, simulasi eksekusi algoritma tumpukan kartu, dan penelusuran status automata/mesin status.
- **Video Pembahasan:** Zoom Pertemuan 6 & 7 (Bahasa Indonesia).

### Pertemuan 8 & 9: Bedah Soal OSN Informatika 2024 (Nomor 1 - 40)
- **Fokus Materi:** Pembahasan tuntas 40 butir soal seleksi resmi OSN 2024, analisis jebakan soal (*common pitfalls*), dan teknik eliminasi jawaban cepat.
- **Tipe Soal:** Campuran logika analitik, rekursi fungsi matematika, struktur data tumpukan/antrean, dan analisis efisiensi loop bersarang.
- **Video Pembahasan:** Zoom Pertemuan 8 & 9 (Bahasa Indonesia).

### Pertemuan 10: Bedah Soal OSN Informatika 2025 (Nomor 1 - 20)
- **Fokus Materi:** Prediksi tren dan pembahasan komprehensif paket soal seleksi terbaru, pengenalan teknik berpikir lateral, dan strategi alokasi waktu ujian 150 menit.
- **Tipe Soal:** Pemodelan skenario kompetitif terbaru, optimasi greedy analitis, dan penentuan invariant algoritma.
- **Video Pembahasan:** Zoom Pertemuan 10 (Bahasa Indonesia).

---

## 3. Strategi Menghadapi Ujian OSN Informatika

1. **Skimming Soal (10 Menit Pertama):** Baca cepat seluruh paket soal dan klasifikasikan ke dalam 3 kategori: Mudah (*pasti dapat poin*), Sedang (*butuh corat-coret rumus*), dan Sulit (*membutuhkan pembuktian panjang*).
2. **Kendalikan Waktu:** Jangan terjebak pada satu soal lebih dari 8 menit. Jika menemui jalan buntu, tandai dan lanjutkan ke soal berikutnya.
3. **Cari Invariant & Pola Kecil:** Buat tabel untuk kasus-kasus kecil ($N = 1, 2, 3, 4$) untuk menemukan keteraturan sebelum merumuskan formula umum.
4. **Validasi Jawaban:** Uji kembali solusi yang didapat terhadap contoh kasus ekstrem ($N = 0$, $N$ prima, $N$ bernilai ganjil/genap).


---

## 10 Soal Kuis Evaluasi OSN Informatika (Beserta Kunci Jawaban & Pembahasan)

Berikut adalah 10 butir soal kuis evaluasi komprehensif berstandar olimpiade sains nasional (OSN) bidang Informatika untuk menguji pemahaman teori matematika diskret, analisis algoritma, struktur data, dan strategi kompetitif:

### Soal 1: Sebuah algoritma memiliki kompleksitas waktu $O(N \log N)$. Jika batasan waktu eksekusi (Time Limit) pada judge kompetitif (TLX / Codeforces) adalah 1.0 detik, berapakah nilai $N$ maksimum yang umumnya masih aman dijalankan tanpa terkena Time Limit Exceeded (TLE)?

- **A.** $N \le 10^3$
- **B.** $N \le 2 \times 10^5$
- **C.** $N \le 10^7$
- **D.** $N \le 10^9$

> **Kunci Jawaban:** **B**  
> **Pembahasan:** Pada server judge modern, standar eksekusi aman adalah sekitar $10^8$ operasi dasar per detik. Untuk $N = 2 \times 10^5$, $N \log_2 N \approx 2 \times 10^5 \times 18 \approx 3.6 \times 10^6$ operasi, sangat aman di bawah $10^8$. Nilai $N = 10^7$ membutuhkan $\approx 2.3 \times 10^8$ operasi yang berisiko tinggi TLE.

### Soal 2: Diberikan bilangan prima $p = 10^9 + 7$ dan bilangan bulat $a$ dengan $\text{FPB}(a, p) = 1$. Berdasarkan Teorema Kecil Fermat (*Fermat's Little Theorem*), invers perkalian modular $a^{-1} \pmod p$ dapat dihitung sebagai:

- **A.** $a^p \pmod p$
- **B.** $a^{p - 2} \pmod p$
- **C.** $a^{p - 1} \pmod p$
- **D.** $a^{p + 1} \pmod p$

> **Kunci Jawaban:** **B**  
> **Pembahasan:** Fermat's Little Theorem menyatakan $a^{p-1} \equiv 1 \pmod p$. Kalikan kedua ruas dengan $a^{-1}$, diperoleh $a^{p-2} \equiv a^{-1} \pmod p$. Nilai ini dapat dihitung cepat dalam $O(\log p)$ menggunakan *fast exponentiation*.

### Soal 3: Syarat mutlak apa yang harus dipenuhi oleh fungsi predikat $P(x)$ agar teknik *Binary Search on Answer* (pencarian biner pada rentang solusi) dapat diaplikasikan dengan benar?

- **A.** $P(x)$ harus berupa fungsi kontinu kuadratik.
- **B.** $P(x)$ harus bersifat monotonik (misalnya `[true, true, ..., false, false]`).
- **C.** $P(x)$ harus dapat dihitung dalam waktu $O(1)$.
- **D.** $P(x)$ harus memiliki turunan pertama bernilai nol.

> **Kunci Jawaban:** **B**  
> **Pembahasan:** Binary search mensyaratkan monotonisitas (*monotonicity*): jika suatu nilai $k$ valid, maka seluruh $x \le k$ pasti valid (atau sebaliknya). Hal ini memungkinkan ruang pencarian dipotong setengah pada setiap langkah.

### Soal 4: Manakah di antara algoritma pengurutan berikut yang memiliki kompleksitas waktu kasus terburuk (*worst-case*) $O(N \log N)$ dan bersifat stabil (*stable sort*)?

- **A.** Quick Sort
- **B.** Heap Sort
- **C.** Merge Sort
- **D.** Selection Sort

> **Kunci Jawaban:** **C**  
> **Pembahasan:** Merge Sort membagi array menjadi dua secara konsisten sehingga worst-case tetap $O(N \log N)$, dan elemen bernilai sama tidak bertukar posisi relatif (*stable*). Quick Sort worst-case $O(N^2)$, Heap Sort tidak stabil.

### Soal 5: Pada permasalahan klasik *0/1 Knapsack* dengan $N$ barang dan kapasitas tas $W$, kompleksitas waktu dari pendekatan Dynamic Programming standar adalah:

- **A.** $O(2^N)$
- **B.** $O(N \log N)$
- **C.** $O(N \times W)$ (Pseudo-polinomial)
- **D.** $O(W^2)$

> **Kunci Jawaban:** **C**  
> **Pembahasan:** DP mengisi tabel $(N+1) \times (W+1)$ dengan transisi $dp[i][w] = \max(dp[i-1][w], dp[i-1][w - w_i] + v_i)$, sehingga total langkah adalah $O(NW)$. Kompleksitas ini disebut pseudo-polinomial karena bergantung pada besaran numerik $W$.

### Soal 6: Pada permasalahan *Fractional Knapsack* (barang boleh dipotong/diambil sebagian), strategi greedy optimal untuk memaksimalkan total nilai adalah memilih barang berdasarkan:

- **A.** Nilai mutlak barang ($v_i$) secara menurun.
- **B.** Berat barang ($w_i$) secara menaik.
- **C.** Rasio nilai per satuan berat ($\frac{v_i}{w_i}$) secara menurun.
- **D.** Hasil kali nilai dengan bobot ($v_i \times w_i$) secara menaik.

> **Kunci Jawaban:** **C**  
> **Pembahasan:** Mengambil barang dengan rasio densitas nilai per satuan bobot $\frac{v_i}{w_i}$ tertinggi terlebih dahulu memaksimalkan pertambahan nilai untuk setiap unit kapasitas tas yang terpakai.

### Soal 7: Struktur data Disjoint Set Union (DSU / Union-Find) yang dilengkapi optimasi *Path Compression* dan *Union by Rank / Size* memiliki rata-rata kompleksitas waktu per operasi sebesar:

- **A.** $O(\log N)$
- **B.** $O(\sqrt{N})$
- **C.** $O(\alpha(N))$ dengan $\alpha$ fungsi invers Ackermann (hampir konstan $\le 4$).
- **D.** $O(N)$

> **Kunci Jawaban:** **C**  
> **Pembahasan:** Kombinasi path compression dan union by rank mereduksi kedalaman pohon secara drastis sehingga waktu teramortisasi per operasi adalah $O(\alpha(N))$, yang bernilai $\le 4$ untuk semua nilai praktis di alam semesta ($N \le 10^{600}$).

### Soal 8: Mengapa algoritma Breadth-First Search (BFS) dijamin menemukan lintasan terpendek pada graf tak berbobot (*unweighted graph*)?

- **A.** Karena BFS mengevaluasi bobot simpul terlebih dahulu.
- **B.** Karena simpul dijelajahi lapis demi lapis berdasarkan kedalaman ($d = 0, 1, 2, \dots$) secara terurut monotonik menaik.
- **C.** Karena BFS memanfaatkan rekursi mendalam call-stack.
- **D.** Karena BFS membalikkan urutan edge list.

> **Kunci Jawaban:** **B**  
> **Pembahasan:** Sifat antrean FIFO pada BFS memastikan bahwa semua simpul pada jarak $k$ diekstraksi dan diproses sebelum simpul berjarak $k+1$, menjamin lintasan terpendek pada graf tak berbobot.

### Soal 9: Diberikan graf berarah dengan bobot sisi dapat bernilai negatif tetapi tidak memuat siklus berbobot negatif (*no negative weight cycle*). Algoritma manakah yang tepat digunakan untuk mencari lintasan terpendek dari satu titik asal (*single-source shortest path*)?

- **A.** Algoritma Dijkstra standar dengan Binary Heap
- **B.** Algoritma Bellman-Ford
- **C.** Algoritma Prim
- **D.** Algoritma Kruskal

> **Kunci Jawaban:** **B**  
> **Pembahasan:** Dijkstra mengasumsikan simpul yang sudah dikunjungi memiliki jarak permanen, asumsi greedy ini gugur jika ada edge bernilai negatif. Bellman-Ford merelaksasi seluruh $E$ edge sebanyak $V - 1$ kali sehingga benar menangani bobot negatif.

### Soal 10: Pada algoritma Kruskal untuk mencari *Minimum Spanning Tree* (MST), mengapa struktur data Disjoint Set Union (DSU) sangat krusial digunakan?

- **A.** Untuk mencari jarak terpendek antar dua simpul.
- **B.** Untuk mendeteksi apakah penambahan edge $(u, v)$ akan membentuk siklus dalam waktu $O(\alpha(V))$.
- **C.** Untuk melakukan topological sort pada graf.
- **D.** Untuk menghapus edge ganda pada graf terarah.

> **Kunci Jawaban:** **B**  
> **Pembahasan:** Penambahan edge $(u, v)$ akan membentuk siklus jika dan hanya jika $u$ dan $v$ sudah berada dalam komponen terhubung yang sama (`find(u) == find(v)`). DSU mengecek dan menggabungkan komponen ini secara instan.

