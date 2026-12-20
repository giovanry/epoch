---
moduleId: "modul-1"
chapterSlug: "03-dasar-dasar-statistika"
chapterNumber: 3
title: "Dasar-dasar Statistika"
authors: "Tim Pembina IOAI Indonesia"
edition: "Juli 2025"
language: "id"
estimatedMinutes: 19
sourcePdfUrl: "https://ioai.toki.id/assets/modul/Modul_1_IOAI__Materi_Dasar.pdf"
---

# Bab 3: Dasar-dasar Statistika

## 3.1 Pendahuluan: Data dan Variabel Acak

Statistika adalah ilmu yang berfokus pada pengumpulan, penyajian, analisis, dan interpretasi data. Dalam konteks machine learning, statistika sangat penting untuk memahami pola data, melakukan analisis awal (Exploratory Data Analysis/EDA), dan mengevaluasi performa model.

### 3.1.1 Apa itu Data dan Datum?

Datum adalah satuan terkecil dari informasi, yaitu satu pengamatan atau nilai tunggal. Sedangkan data adalah kumpulan dari banyak datum. Data dapat berbentuk angka, kategori, teks, atau simbol, tergantung pada konteks dan tujuan analisis. Contoh: ⋄ Datum: Suhu di Jakarta hari ini = 31°C ⋄ Data: Suhu harian di Jakarta selama seminggu = [31, 30, 29, 32, 33, 30, 28]

### 3.1.2 Variabel dan Variabel Acak

Dalam statistika, variabel adalah karakteristik atau atribut yang diukur atau diamati. ⋄ Variabel deterministik: nilainya tetap dan pasti. Contoh: jumlah sisi pada dadu = 6. ⋄ Variabel acak (random variable): nilainya tidak pasti, bergantung pada hasil dari suatu proses acak. Contoh: Lempar sebuah dadu, hasilnya bisa 1 sampai 6. Maka variabel X = hasil lemparan dadu adalah variabel acak diskret.

### 3.1.3 Jenis Data dan Variabel

Data dapat dibedakan berdasarkan jenisnya: ⋄ Data numerik (kuantitatif): - Diskret: bilangan bulat yang dihitung (contoh: jumlah anak)

- Kontinu: nilai dari pengukuran (contoh: tinggi badan, suhu) ⋄ Data kategorikal (kualitatif): - Nominal: tidak memiliki urutan (contoh: warna, jenis kelamin) - Ordinal: memiliki urutan, tetapi jarak antar nilai tidak bermakna (contoh: tingkat kepuasan: rendah, sedang, tinggi)

### 3.1.4 Contoh Ilustratif: Dataset Mahasiswa

Misalkan kita memiliki dataset mahasiswa dengan atribut berikut: ⋄ Nama (string, kategorikal) ⋄ Umur (angka, numerik kontinu) ⋄ Jurusan (kategorikal nominal) ⋄ IPK (angka, numerik kontinu) ⋄ Tingkat kepuasan terhadap perkuliahan (ordinal: rendah, sedang, tinggi) Dalam machine learning, penting untuk mengetahui jenis setiap variabel karena: ⋄ Menentukan metode statistik yang tepat untuk analisis ⋄ Menentukan jenis encoding yang digunakan saat pemrosesan data ⋄ Menentukan distribusi peluang yang sesuai untuk pemodelan

### 3.1.5 Representasi Variabel Acak

Variabel acak biasanya dinotasikan dengan huruf kapital (X, Y , dll), dan nilainya berasal dari suatu ruang sampel. Contoh: Jika X adalah jumlah kepala dalam dua kali lempar koin, maka nilai-nilai yang mungkin dari X adalah: Ruang sampel = {HH, HT, TH, TT}, X \in {0, 1, 2} Nilai X tergantung pada hasil proses acak. Kita bisa menetapkan distribusi peluang ke setiap nilai yang mungkin dari X, yang akan dibahas lebih lanjut dalam bab ini.

## 3.2 Peluang dan Kombinatorika

### 3.2.1 Apa itu Peluang?

Peluang (probabilitas) adalah ukuran kemungkinan terjadinya suatu kejadian acak. Nilai peluang selalu berada antara 0 dan 1: 0 \le P (A) \le 1

dengan: ⋄ P (A) = 0: kejadian A pasti tidak terjadi. ⋄ P (A) = 1: kejadian A pasti terjadi. ⋄ P (A) = 0.5: kejadian A dan komplementernya sama-sama mungkin terjadi.

### 3.2.2 Ruang Sampel dan Kejadian

Ruang sampel (S) adalah himpunan semua hasil yang mungkin dari suatu percobaan acak. Kejadian (A) adalah himpunan bagian dari ruang sampel. Contoh: Melempar satu dadu. S = {1, 2, 3, 4, 5, 6}, A = {angka genap} = {2, 4, 6} Maka peluang munculnya angka genap: P (A) = |A| |S| = 3 6 = 0.5

### 3.2.3 Aturan Penjumlahan Peluang

Jika dua kejadian A dan B saling lepas (tidak bisa terjadi bersamaan), maka: P (A ∪B) = P (A) + P (B) Contoh: Melempar dadu, berapa peluang keluar angka 2 atau 5? P ({2}) = 1 6, P ({5}) = 1 6 \Rightarrow P (2 atau 5) = 1 6 + 1 6 = 2 6 = 1 Jika A dan B tidak saling lepas: P (A ∪B) = P (A) + P (B) -P (A ∩B)

### 3.2.4 Aturan Perkalian Peluang

Untuk dua kejadian A dan B yang independen: P (A ∩B) = P (A) \cdot P (B) Contoh: Peluang mendapat "kepala" dua kali berturut-turut saat melempar koin dua kali: P (HH) = P (H) \cdot P (H) = 1 2 \cdot 1 2 = 1 Untuk kejadian bersyarat (dependent), digunakan: P (A ∩B) = P (A) \cdot P (B|A)

### 3.2.5 Kombinatorika Dasar

Kombinatorika membantu menghitung jumlah kemungkinan dalam situasi kompleks tanpa harus menuliskan semua kasus.

1. Aturan Perkalian (Multiplikasi) Jika suatu proses terdiri dari dua langkah, dan langkah pertama memiliki m kemungkinan, dan langkah kedua memiliki n kemungkinan, maka total kombinasi = m \cdot n. Contoh: Memilih 1 minuman dari 3 jenis dan 1 makanan dari 4 jenis \to total = 3 \cdot 4 = 12 kombinasi.

2. Aturan Penjumlahan Jika ada dua kejadian yang tidak dapat terjadi bersamaan, dan masing-masing memiliki m dan n cara, maka total cara = m + n.

3. Permutasi dan Kombinasi ⋄ Permutasi: pengurutan penting P (n, r) = n! (n -r)! Contoh: Susunan 3 dari 5 peserta lomba. ⋄ Kombinasi: urutan tidak penting C (n, r) = n r

= n! r! (n -r)! Contoh: Memilih 2 dari 4 siswa untuk maju tanpa memperhatikan urutan. Contoh Kombinasi:

= 4! 2!2! = 24 4 = 6 Contoh Soal: Dari 3 koin dilempar sekaligus, berapa peluang mendapatkan tepat 2 kepala?

- Ruang sampel: {HHH, HHT, HTH, HTT, THH, THT, TTH, TTT} \to 8 total - Kejadian = {HHT, HTH, THH} \to 3 kasus P (2 kepala) = 3 Contoh 1: Memilih Tim dari Sekelompok Orang Dari 10 siswa, akan dipilih 3 orang secara acak untuk membentuk tim. Berapa peluang bahwa siswa bernama A termasuk dalam tim? Langkah 1: Hitung total cara memilih 3 orang dari 10: Total kombinasi =

= 120 Langkah 2: Hitung jumlah cara memilih tim yang mencakup A:

- Kita sudah memilih A (1 orang), tinggal memilih 2 orang lagi dari 9 siswa lainnya: Kombinasi dengan A =

= 36 Hasil: P (A terpilih) = 36 120 = 0.3 Contoh 2: Menyusun Kata dari Huruf

```python
Dari huruf-huruf dalam kata STATISTIK, akan dibentuk kata baru sepanjang 5 huruf.
```

Berapa peluang bahwa huruf pertama adalah 'S'? Langkah 1: Hitung total kemungkinan kata 5 huruf dari huruf-huruf tersebut. Huruf-huruf dalam "STATISTIK" terdiri dari: - S: 2 buah - T: 3 buah - A, I, K: masing-masing 1 buah Karena huruf ada yang berulang, kita harus gunakan teknik permutasi dengan pengulangan. Tapi karena kombinatorika eksak dari multiset ini cukup rumit, kita sederhanakan dengan asumsi: - Kita ambil 5 huruf secara acak dari huruf-huruf tersebut (tanpa memperhatikan urutan duplikat) - Kita hitung total kemungkinan permutasi dari 5 huruf (tanpa duplikat) Langkah 2: Hitung jumlah cara memilih dan menyusun kata dengan huruf pertama adalah S:

- Pilih 4 huruf lainnya dari huruf selain S - Hitung permutasinya (dengan mempertimbangkan pengulangan jika ada) Untuk mempermudah, kita bisa jadikan ini contoh konseptual saja dan bahas idenya: Ide penyelesaian: ⋄ Total kemungkinan = jumlah semua permutasi 5 huruf dari huruf-huruf di kata "STATISTIK" ⋄ Hasil yang diinginkan = jumlah permutasi 5 huruf yang dimulai dengan 'S' ⋄ Maka: P (huruf pertama S) = jumlah permutasi yang dimulai dengan S jumlah semua permutasi 5 huruf Catatan: Untuk kasus seperti ini, aturan kombinatorika sering digunakan sebagai teknik penghitungan ruang sampel, terutama jika enumerasi eksplisit terlalu besar atau tidak praktis.

## 3.3 Statistika Deskriptif

Statistika deskriptif digunakan untuk meringkas dan menyajikan data agar lebih mudah dipahami. Teknik ini membantu kita mengenali pola umum, penyebaran, dan karakteristik utama dari kumpulan data sebelum melakukan analisis lebih lanjut. Statistika deskriptif biasanya dibagi menjadi tiga kelompok utama:

1. Ukuran pemusatan (central tendency)

2. Ukuran penyebaran (dispersion)

3. Ukuran posisi (position)

### 3.3.1 Ukuran Pemusatan

Mean (Rataan): Jumlah seluruh nilai dibagi banyaknya data. x = 1 n n i=1 xi Median: Nilai tengah dari data yang sudah diurutkan. Modus: Nilai yang paling sering muncul. Contoh: Diberikan data tinggi badan (dalam cm): {160, 165, 170, 165, 180, 170, 165} ⋄ Rataan = 160+165+170+165+180+170+165 = 1175 \approx 167.86 ⋄ Median = 165 (data tengah dari urutan: 160, 165, 165, 165, 170, 170, 180) ⋄ Modus = 165 (muncul 3 kali)

### 3.3.2 Ukuran Penyebaran

Range: Selisih nilai maksimum dan minimum. Variansi (s2): Rata-rata kuadrat selisih antara nilai data dan mean-nya. s2 = 1 n n i=1 (xi -x)2 Standar Deviasi (s): Akar kuadrat dari variansi. Contoh: Data nilai ujian: {80, 85, 90, 95, 100} ⋄ Rataan = 90 ⋄ Variansi = (80-90)2+(85-90)2+(90-90)2+... = 250 5 = 50 ⋄ Standar deviasi = \sqrt{} 50 \approx 7.07

### 3.3.3 Ukuran Posisi

Kuartil: Membagi data menjadi empat bagian sama besar. - Q1 (kuartil pertama): batas 25- Q2 = median (50- Q3: batas 75 Interquartile Range (IQR): Selisih antara Q3 dan Q1, mengukur rentang tengah IQR = Q3 -Q1 Persentil: Membagi data menjadi 100 bagian. Persentil ke-k menunjukkan batas bawah dari k% data terendah. Contoh: Data pendapatan bulanan (juta rupiah): {3, 3, 4, 5, 6, 7, 9, 10, 11}

⋄ Median (Q2) = 6 ⋄ Q1 = 4, Q3 = 9 ⋄ IQR = 9 - 4 = 5

### 3.3.4 Kegunaan dalam Machine Learning

Statistika deskriptif digunakan untuk: ⋄ Mengetahui apakah data mengandung pencilan (outlier) ⋄ Membandingkan distribusi antar fitur ⋄ Melakukan normalisasi atau scaling (berbasis rataan dan deviasi) ⋄ Menyaring fitur yang tidak relevan (misalnya, fitur dengan variansi sangat kecil)

## 3.4 Outlier (Pencilan)

Outlier adalah nilai yang secara signifikan berbeda dari sebagian besar data lainnya. Outlier dapat muncul karena kesalahan pengukuran, variasi alami, atau fenomena langka. Dalam analisis data dan machine learning, penting untuk mengidentifikasi outlier karena mereka dapat: ⋄ Mempengaruhi rataan dan standar deviasi secara ekstrem ⋄ Mempengaruhi distribusi data dan hasil model regresi ⋄ Menyebabkan model overfitting pada kasus yang tidak representatif

### 3.4.1 Contoh Sederhana

Misalkan data tinggi badan (dalam cm): {160, 162, 161, 159, 158, 163, 185} Mayoritas data berkisar antara 158-163 cm, tetapi 185 cm tampak jauh lebih tinggi dari yang lain , kemungkinan merupakan outlier.

### 3.4.2 Metode Deteksi Outlier

1. Z-Score (Standar Deviasi) Z-score mengukur berapa banyak standar deviasi sebuah nilai berbeda dari rataan. z = x -x s Jika |z| > 2 atau 3, maka nilai tersebut sering dianggap sebagai outlier (tergantung konteks). Contoh: Untuk data: {10, 12, 11, 13, 90}

- Rataan = 27.2, Standar deviasi = 32 - Z-score dari 90: \approx (90 -27.2) /32 = 1.96 Tidak terlalu ekstrem, tapi dalam konteks data kecil ini 90 mungkin tetap dipertimbangkan sebagai pencilan.

2. Metode IQR (Interquartile Range) Outlier bisa juga dideteksi dengan rumus: Batas bawah = Q1 -1.5 \cdot IQR, Batas atas = Q3 + 1.5 \cdot IQR Nilai di luar rentang ini dianggap sebagai outlier. Contoh: Data pendapatan (juta rupiah): {3, 4, 5, 6, 7, 8, 20}

- Q1 = 4.5, Q3 = 7.5, IQR = 3 - Batas bawah = 4.5 - 4.5 = 0 - Batas atas = 7.5 + 4.5 = 12 Maka 20 > 12 \to dianggap outlier.

### 3.4.3 Penanganan Outlier

Beberapa pendekatan: ⋄ Dihapus: Jika diyakini sebagai kesalahan atau sangat langka. ⋄ Diubah (capping/winsorizing): Dibatasi ke nilai ambang tertentu. ⋄ Dianalisis terpisah: Jika relevan untuk insight atau anomaly detection. ⋄ Dipertahankan: Jika memang mewakili fenomena nyata yang penting (misalnya transaksi besar dalam data keuangan).

### 3.4.4 Outlier (pencilan) dalam Machine Learning

Dalam machine learning, outlier (pencilan) dapat: ⋄ Menurunkan akurasi model regresi ⋄ Memengaruhi hasil clustering dan PCA ⋄ Menyebabkan konvergensi training lebih lambat atau tidak stabil Karena itu, deteksi dan penanganan outlier merupakan bagian penting dari proses eksplorasi dan praproses data.

## 3.5 Distribusi Variabel Acak

Distribusi probabilitas menggambarkan bagaimana nilai-nilai dari sebuah variabel acak tersebar. Dalam statistika dan machine learning, memahami bentuk distribusi sangat penting untuk memilih model, teknik evaluasi, dan strategi transformasi data. Distribusi dibagi menjadi dua jenis utama:

⋄ Diskret: Variabel acak mengambil nilai terbatas atau terhitung (contoh: jumlah pelanggan, jumlah keberhasilan) ⋄ Kontinu: Variabel acak dapat mengambil nilai dari rentang kontinu (contoh: tinggi badan, suhu)

### 3.5.1 Distribusi Uniform (Seragam)

> **Definisi:** Semua nilai dalam rentang tertentu memiliki peluang yang sama. ⋄ Diskret: peluang melempar dadu (1-6) \to semua hasil punya P = 1 ⋄ Kontinu: nilai acak antara 0 dan 1, dengan densitas konstan Ciri khas: - Tidak ada nilai yang lebih "umum" daripada yang lain.

- Bentuk grafiknya datar (konstan). Contoh: ⋄ Random sampling: memilih angka acak antara 0 dan 1. ⋄ Pemodelan noise atau ketidakpastian awal. Distribusi seragam untuk variabel acak diskret dapat digambarkan pada Gambar 3.1 Gambar 3.1. Distribusi uniform (seragam) diskret

### 3.5.2 Distribusi Normal (Gaussian)

> **Definisi:** Nilai terdistribusi secara simetris di sekitar rataan. Paling sering dijumpai dalam fenomena alam dan sosial.

f (x) = \sqrt{} 2\pi\sigma2e-(x-\mu)2 2\sigma2 Ciri khas: - Simetris, berbentuk lonceng (bell-shaped curve) - Rataan = median = modus - Sekitar 68% data berada dalam 1 standar deviasi dari mean, 95% dalam 2 sd Contoh: ⋄ Tinggi badan manusia ⋄ Error dalam pengukuran ⋄ Noise dalam model regresi Kurva distribusi normal dengan berbagai kemungkinan nilai parameternya ditunjukkan pada Gambar 3.2. Gambar 3.2. Distribusi normal kontinyu Catatan: Banyak algoritma machine learning (misalnya linear regression, naive Bayes) mengasumsikan data berdistribusi normal.

### 3.5.3 Distribusi Binomial

> **Definisi:** Mengukur jumlah keberhasilan dalam n percobaan Bernoulli (ya/tidak) yang identik, dengan peluang sukses p pada setiap percobaan. P (k sukses) = n k

pk (1 -p)n-k Ciri khas: - Diskret - Cocok untuk percobaan dengan dua hasil: sukses/gagal Contoh: ⋄ Peluang mendapat 3 kepala dari 5 lemparan koin.

⋄ Peluang 7 dari 10 orang menjawab benar dalam kuis multiple choice. Kurva distribusi binomial dengan berbagai kemungkinan nilai p dan n ditunjukkan pada Gambar 3.3. Gambar 3.3. Distribusi normal kontinyu

### 3.5.4 Distribusi Poisson

> **Definisi:** Mengukur jumlah kejadian dalam suatu interval waktu atau ruang, jika kejadian tersebut terjadi secara acak namun dengan rata-rata tetap \lambda. P (k kejadian) = \lambdake-\lambda k! Ciri khas: - Diskret - Digunakan untuk kejadian langka dalam interval tetap - Tidak ada batas maksimum, meskipun nilai besar jadi makin jarang Contoh: ⋄ Jumlah pelanggan yang masuk ke toko per jam. ⋄ Jumlah error dalam 1 halaman cetak. ⋄ Jumlah gempa bumi kecil di satu daerah dalam sebulan.

### 3.5.5 Perbandingan Distribusi Diskret vs Kontinu

⋄ Binomial dan Poisson adalah distribusi diskret ⋄ Uniform dan Gaussian biasanya digunakan dalam bentuk kontinu ⋄ Banyak distribusi diskret menjadi semakin mirip distribusi normal jika jumlah percobaan/sampel data meningkat (misalnya: binomial -\to normal untuk n besar)

### 3.5.6 Distribusi Sampling dan Inferensi Sederhana

Distribusi Sampling Distribusi sampling adalah distribusi probabilitas dari suatu statistik (misalnya rataan) yang dihitung dari banyak sampel acak dari suatu populasi. Misalnya: ⋄ Kita memiliki populasi siswa SMA se-Indonesia. ⋄ Kita ambil 100 sampel acak, masing-masing berisi 30 siswa. ⋄ Dari setiap sampel, kita hitung rata-rata nilai matematika. ⋄ Distribusi dari rata-rata nilai tersebut (100 buah) disebut distribusi sampling. Distribusi sampling sangat penting untuk: ⋄ Mengestimasi parameter populasi dari sampel terbatas. ⋄ Menghitung seberapa besar ketidakpastian dari estimasi tersebut. Standard Error (SE) Standard error adalah ukuran seberapa menyebar rataan-rataan sampel dari distribusi sampling. SE = \sigma \sqrt{}n di mana: ⋄ \sigma = standar deviasi populasi ⋄ n = ukuran sampel Jika \sigma tidak diketahui, kita gunakan standar deviasi sampel s sebagai aproksimasi. Contoh: Diketahui bahwa nilai ujian siswa dalam populasi memiliki standar deviasi \sigma = 10. Jika kita mengambil sampel sebanyak n = 25, maka: SE = 10 \sqrt{} 25 = 2 Ini berarti, rata-rata nilai sampel kita memiliki simpangan sekitar 2 dari nilai rata-rata populasi. Confidence Interval (Interval Kepercayaan) Kita dapat membangun rentang estimasi untuk parameter populasi, misalnya rata-rata \mu. Untuk distribusi normal: CI95% = x ± 1.96 \cdot SE Artinya, kita 95% yakin bahwa rata-rata populasi \mu berada dalam rentang tersebut.

Variabel Contoh: Sebuah sampel menghasilkan x = 75, s = 12, n = 36: SE = 12 \sqrt{} 36 = 2 CI95% = 75 ± 1.96 \cdot 2 = 75 ± 3.92 \Rightarrow [71.08, 78.92] Aplikasi dalam Evaluasi Model Machine Learning Dalam machine learning, kita sering membagi data menjadi train/test split atau menggunakan cross-validation. Setiap pengujian dapat dianggap sebagai sampel dari performa model. Distribusi dari skor akurasi/kerugian pada banyak eksperimen tersebut membentuk distribusi sampling dari metrik model. Contoh: Akurasi model pada 5 fold cross-validation: [0.78, 0.82, 0.80, 0.79, 0.81] Rata-rata: x = 0.80, Standar deviasi sampel s = 0.0158, maka: SE = 0.0158 \sqrt{} \approx 0.00707 CI95% = 0.80 ± 1.96 \cdot 0.00707 \approx [0.786, 0.814] Dengan demikian, kita tidak hanya melaporkan nilai akurasi, tetapi juga ketidakpastian dari estimasi tersebut.

## 3.6 Korelasi dan Hubungan Antar Variabel

Dalam analisis data, kita sering tertarik untuk mengetahui apakah dua variabel memiliki hubungan. Salah satu cara mengukurnya adalah dengan korelasi, yaitu sejauh mana dua variabel berubah secara bersamaan.

### 3.6.1 Apa itu Korelasi?

Korelasi adalah ukuran statistik yang menyatakan kekuatan dan arah hubungan linear antara dua variabel numerik. ⋄ Jika dua variabel cenderung meningkat atau menurun bersama, disebut korelasi positif. ⋄ Jika satu meningkat sementara yang lain menurun, disebut korelasi negatif. ⋄ Jika tidak ada pola linier yang jelas, dikatakan tidak berkorelasi (korelasi mendekati nol).

### 3.6.2 Koefisien Korelasi Pearson

Koefisien korelasi Pearson (r) mengukur kekuatan hubungan linear antara dua variabel numerik.

Variabel r = P (xi -x) (yi -y) qP (xi -x)2 \cdot qP (yi -y)2 Nilai r selalu berada antara -1 dan +1: ⋄ r = +1: korelasi positif sempurna ⋄ r = -1: korelasi negatif sempurna ⋄ r = 0: tidak ada korelasi linier Contoh: Misalkan data tinggi badan dan berat badan: x = {160, 165, 170}, y = {55, 60, 65} Tinggi dan berat naik bersama \to r mendekati +1.

### 3.6.3 Visualisasi Korelasi

Hubungan antar dua variabel dapat divisualisasikan dengan: ⋄ Scatter plot: titik-titik data akan membentuk pola diagonal jika berkorelasi. ⋄ Heatmap korelasi: digunakan untuk banyak variabel sekaligus. Gambar 3.4 berikut memberikan contoh beberapa nilai korelasi dan visualisasi data yang menggambarkan korelasi tersebut.

### 3.6.4 Korelasi vs Kausalitas

Penting untuk diingat bahwa: Korelasi̸ \Rightarrow Kausalitas Contoh: ⋄ Korelasi antara konsumsi es krim dan tenggelam di laut: bukan sebab-akibat, melainkan faktor musiman (cuaca panas). Dalam machine learning dan statistik, kita harus berhati-hati agar tidak menyimpulkan bahwa satu variabel menyebabkan yang lain hanya karena mereka berkorelasi.

### 3.6.5 Korelasi dalam Machine Learning

Beberapa penggunaan dan perhatian dalam ML: ⋄ Seleksi fitur: fitur yang sangat berkorelasi bisa menyebabkan informasi berulang. ⋄ Multikolinearitas: dua atau lebih fitur berkorelasi tinggi \to bisa menyebabkan model regresi tidak stabil.

Gambar 3.4. Scatter plot korelasi ⋄ Diagnosis data: korelasi awal membantu menentukan apakah transformasi data diperlukan. Contoh Praktis: ⋄ Dalam regresi linier, dua fitur "umur" dan "pengalaman kerja" mungkin berkorelasi tinggi \to bisa mengganggu interpretasi koefisien. ⋄ Dalam NLP, korelasi antar fitur token (misalnya jumlah huruf kapital vs panjang kata) bisa mengungkap informasi tersembunyi.

## 3.7 Analisis Data Eksploratif (EDA)

Analisis Data Eksploratif (Exploratory Data Analysis / EDA) adalah proses sistematis untuk memahami struktur data, pola, anomali, dan hubungan antar variabel sebelum membangun model prediktif. EDA sangat penting dalam machine learning karena: ⋄ Membantu mengidentifikasi fitur yang relevan atau tidak relevan ⋄ Mengungkap outlier dan data yang hilang (missing values) ⋄ Memahami distribusi dan korelasi antar variabel ⋄ Menentukan transformasi data yang dibutuhkan (scaling, encoding, dll.)

### 3.7.1 Tahapan EDA Umum

1. Memahami struktur data: ⋄ Jumlah baris dan kolom ⋄ Tipe data setiap kolom ⋄ Jumlah nilai unik per fitur

2. Menyajikan statistik deskriptif: ⋄ Mean, median, modus ⋄ Variansi, standar deviasi, rentang

3. Deteksi nilai yang hilang: ⋄ Jumlah dan persentase missing values ⋄ Pola kemunculan nilai hilang

4. Identifikasi pencilan (outlier): ⋄ Menggunakan IQR atau z-score

5. Analisis hubungan antar variabel: ⋄ Korelasi numerik ⋄ Frekuensi kategorikal ⋄ Visualisasi interaksi fitur

### 3.7.2 Contoh Pertanyaan yang Dijawab dalam EDA

⋄ Fitur mana yang memiliki sebaran nilai paling bervariasi? ⋄ Adakah hubungan antara fitur A dan target? ⋄ Apakah ada fitur dengan dominasi satu nilai saja? ⋄ Apakah terdapat nilai yang tidak logis atau ekstrem? ⋄ Apakah distribusi data mendekati normal?

## 3.8 Visualisasi Data dalam EDA

Visualisasi data adalah bagian penting dalam proses eksplorasi data. Dengan visualisasi, kita dapat lebih mudah mengenali pola, anomali, hubungan antar variabel, serta distribusi data. Setiap jenis plot memiliki kegunaan dan keunggulan masing-masing, tergantung pada jenis data dan tujuan analisis.

### 3.8.1 Scatter Plot

Scatter plot digunakan untuk melihat hubungan antara dua variabel numerik. Masingmasing titik mewakili satu observasi dengan koordinat (x, y). Fungsi: ⋄ Menilai korelasi antara dua fitur numerik ⋄ Mendeteksi pola linier, non-linier, atau kelompok (clustering) ⋄ Menemukan outlier Contoh:

### 3.8.2 Line Plot

Line plot digunakan untuk menunjukkan perubahan nilai terhadap waktu atau urutan tertentu. Sering digunakan dalam data time series. Fungsi: ⋄ Menyajikan tren atau pergerakan data seiring waktu ⋄ Mengamati fluktuasi atau siklus musiman

Contoh:

### 3.8.3 Box Plot

Box plot (juga dikenal sebagai box-and-whisker plot) menunjukkan ringkasan statistik seperti median, kuartil, dan pencilan. Fungsi: ⋄ Menyajikan penyebaran data dan outlier ⋄ Membandingkan distribusi beberapa kelompok ⋄ Menyederhanakan visualisasi data yang tidak normal Contoh:

### 3.8.4 Bar Chart

Bar chart cocok untuk menyajikan data kategorikal (diskrit) dan membandingkan jumlah atau proporsi antar kategori. Fungsi: ⋄ Visualisasi frekuensi atau proporsi kategori ⋄ Membandingkan performa antar kelas atau kelompok Contoh:

### 3.8.5 Histogram

Histogram adalah sejenis barchart yang menyajikan distribusi frekuensi dari sebuah variabel numerik dengan membaginya menjadi interval (bin). Fungsi: ⋄ Mengetahui bentuk distribusi data (normal, miring, dll.) ⋄ Mendeteksi skewness, kurtosis, dan pencilan ⋄ Digunakan sebagai dasar untuk scaling atau transformasi Contoh:

### 3.8.6 Heatmap Korelasi

Heatmap korelasi digunakan untuk menampilkan korelasi antara banyak variabel numerik dalam bentuk matriks berwarna. Fungsi: ⋄ Mengidentifikasi fitur yang berkorelasi tinggi

⋄ Deteksi multikolinearitas sebelum modeling Contoh:

### 3.8.7 Pairplot (Multiplot)

Pairplot adalah kumpulan scatter plot antar semua pasangan fitur dalam dataset numerik, sering dipakai untuk eksplorasi awal. Fungsi: ⋄ Memahami interaksi antar fitur sekaligus ⋄ Digunakan untuk dataset kecil sampai sedang Contoh:

Referensi dan Bahan Bacaan Lanjutan Untuk memahami peluang, distribusi, dan statistika deskriptif lebih lanjut, pembaca dapat merujuk pada: ⋄ Diez, D. M., Barr, C. D., & Cetinkaya-Rundel, M. (2019). OpenIntro Statistics. [DBCR19] ⋄ Illowsky, B., & Dean, S. (2017). Introductory Statistics. OpenStax. [ID17] ⋄ James, G., Witten, D., Hastie, T., & Tibshirani, R. (2013). An Introduction to Statistical Learning. Springer. [JWHT13] ⋄ Wasserman, L. (2004). All of Statistics: A Concise Course in Statistical Inference. Springer. [Was04]
