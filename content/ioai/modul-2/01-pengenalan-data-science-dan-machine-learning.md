---
moduleId: "modul-2"
chapterSlug: "01-pengenalan-data-science-dan-machine-learning"
chapterNumber: 1
title: "Pengenalan Data Science dan Machine Learning"
authors: "Tim Pembina IOAI Indonesia"
edition: "Juli 2025"
language: "id"
estimatedMinutes: 9
sourcePdfUrl: "https://ioai.toki.id/assets/modul/Modul_2_IOAI__Pengenalan_Machine_Learning__ML_.pdf"
---

# Bab 1: Pengenalan Data Science dan Machine Learning

## 1.1 Jenis-jenis Machine Learning

Machine Learning (ML) atau pembelajaran mesin adalah cabang dari kecerdasan buatan yang memungkinkan komputer belajar dari data dan membuat keputusan atau prediksi berdasarkan pola yang ditemukan. Ada beberapa paradigma pembelajaran utama dalam ML, yang diklasifikasikan berdasarkan jenis data yang digunakan dan tujuan dari proses pembelajaran. Dalam subbab ini, kita akan membahas tiga pendekatan utama: supervised learning, unsupervised learning, dan reinforcement learning. Gambar 1.1. Ilustrasi Machine Learning

### 1.1.1 Supervised Learning

Supervised learning adalah pendekatan di mana mesin belajar dari data yang telah diberi label. Artinya, setiap contoh data dilengkapi dengan jawaban atau keluaran yang benar. Proses pembelajaran bertujuan untuk menemukan hubungan antara input (fitur) dan output (label) agar bisa digunakan untuk memprediksi hasil pada data baru yang belum pernah dilihat sebelumnya. Karakteristik:

| Aspek | Klasifikasi | Regresi |
| --- | --- | --- |
| Jenis output | Label kategori diskret | Nilai kontinu (bilangan riil) |
| Contoh target | "spam" / "not spam", "A" / "B" / "C" | Harga rumah, suhu udara, berat badan |
| Model umum | Logistic Regression, KNN, SVM, Decision Tree | Linear Regression, Random Forest Regressor, LASSO |
| Contoh visualisasi | Pemisahan area berdasark- an kelas (boundary) | Garis atau kurva yang men- dekati titik data |
| Metrik evaluasi | Akurasi, Precision, Recall, F1-Score | Mean Squared Error (MSE), Mean Absolute Error (MAE), R2 Score |
| Kasus umum | Deteksi email spam, klasifi- kasi citra, diagnosis penya- kit | Prediksi harga, estimasi ni- lai ujian, peramalan suhu |

Pengenalan Data Science dan Machine Learning ⋄ Data pelatihan memiliki pasangan input-output. ⋄ Tujuan model adalah mempelajari fungsi pemetaan dari input ke output. ⋄ Digunakan ketika kita memiliki pengetahuan eksplisit tentang apa yang ingin diprediksi. Contoh tugas dalam supervised learning: ⋄ Memprediksi harga rumah berdasarkan ukuran dan lokasi. ⋄ Memprediksi apakah email termasuk spam atau bukan. ⋄ Memprediksi kemungkinan seorang pasien memiliki suatu penyakit berdasarkan hasil tes medis. Supervised learning banyak digunakan dalam situasi dunia nyata di mana data historis tersedia dan dapat digunakan sebagai contoh pembelajaran. Ada dua jenis pendekatan utama dalam supervised learning, yaitu Classification dan Regression. Classification (klasifikasi) adalah model machine learning yang bertujuan memprediksi kelas (kelompok) yang bersifat diskret, misalnya: sehat vs sakit, orang vs mobil vs motor, dan seterusnya. Sedangkan regresi bertujuan untuk memprediksi sebuah nilai yang bersifat numerik, misalnya: prediksi curah hujan, suhu, berat/tinggi badan, dan seterusnya. Perbandingan Klasifikasi dan Regresi Dalam machine learning supervised, tugas dibedakan menjadi dua kelompok utama: klasifikasi dan regresi. Keduanya mempelajari pola dari data yang memiliki label, namun jenis label dan tujuannya berbeda. Pemahaman tentang perbedaan ini penting karena akan menentukan: ⋄ Jenis model yang digunakan

Pengenalan Data Science dan Machine Learning ⋄ Proses evaluasi model ⋄ Interpretasi hasil Contohnya, jika kita ingin memprediksi apakah pasien akan mengalami diabetes

```python
(ya/tidak), maka itu adalah masalah klasifikasi. Namun jika ingin memprediksi ka-
```

dar gula darah secara numerik, maka itu adalah masalah regresi.

### 1.1.2 Unsupervised Learning

Berbeda dengan supervised learning, pendekatan unsupervised learning digunakan ketika data tidak memiliki label. Mesin hanya diberikan data mentah dan harus menemukan struktur atau pola tersembunyi secara mandiri tanpa arahan eksplisit. Tujuannya bisa berupa pengelompokan, pengurangan dimensi, atau eksplorasi hubungan antar data. Karakteristik: ⋄ Data pelatihan tidak memiliki label. ⋄ Fokus pada eksplorasi dan penemuan pola internal dalam data. ⋄ Tidak ada "jawaban benar" yang diketahui sejak awal. Contoh tugas dalam unsupervised learning: ⋄ Mengelompokkan pelanggan berdasarkan kebiasaan belanja mereka. ⋄ Mengidentifikasi topik-topik utama dari kumpulan dokumen. ⋄ Mengurangi jumlah fitur dari data untuk mempermudah visualisasi atau analisis lanjutan. Unsupervised learning sangat berguna dalam tahap eksplorasi data, ketika kita belum tahu secara pasti apa struktur atau informasi yang tersembunyi di balik data.

### 1.1.3 Reinforcement Learning

Reinforcement learning merupakan pendekatan pembelajaran berdasarkan pengalaman, di mana agen (komputer atau sistem) belajar melalui interaksi langsung dengan lingkungan. Agen diberikan imbalan (reward) atau hukuman (penalti) berdasarkan tindakan yang diambil, dan bertujuan untuk memaksimalkan total imbalan dalam jangka panjang. Karakteristik: ⋄ Agen belajar dari trial-and-error. ⋄ Tidak ada data pelatihan eksplisit, melainkan umpan balik dari lingkungan. ⋄ Pembelajaran berlangsung secara bertahap dan berorientasi pada keputusan jangka panjang. Contoh tugas dalam reinforcement learning:

Pengenalan Data Science dan Machine Learning Learning ⋄ Melatih agen untuk bermain gim papan seperti catur atau Go. ⋄ Mengontrol robot agar bisa berjalan atau menyeimbangkan diri. ⋄ Mengatur strategi penawaran harga dalam sistem lelang otomatis. Reinforcement learning sering digunakan pada situasi dinamis dan interaktif, di mana sistem harus mengambil keputusan secara adaptif dan belajar dari konsekuensi keputusannya sendiri.

## 1.2 Tugas-Tugas dalam Machine Learning

Setelah memahami jenis-jenis pendekatan pembelajaran dalam machine learning, penting juga untuk mengenal bentuk-bentuk tugas atau permasalahan yang biasa dihadapi. Tugas-tugas ini mencerminkan jenis output yang ingin dipelajari atau diprediksi oleh model berdasarkan data yang tersedia.

### 1.2.1 Klasifikasi (Classification)

Klasifikasi adalah tugas di mana model bertujuan untuk mengelompokkan data ke dalam kategori atau kelas yang telah ditentukan. Setiap contoh data memiliki satu label dari sekumpulan label yang terbatas. Contoh aplikasi: ⋄ Mendeteksi apakah email adalah spam atau bukan. ⋄ Memprediksi jenis tanaman berdasarkan ciri-ciri morfologinya. ⋄ Menentukan diagnosis penyakit berdasarkan gejala yang dilaporkan.

### 1.2.2 Regresi (Regression)

Berbeda dengan klasifikasi, pada tugas regresi model mencoba memprediksi nilai kontinu atau numerik. Hasil prediksi bisa berupa angka yang tidak terbatas jumlahnya. Contoh aplikasi: ⋄ Memprediksi harga rumah berdasarkan ukuran, lokasi, dan kondisi fisik. ⋄ Memperkirakan suhu udara di hari esok. ⋄ Menghitung estimasi waktu pengiriman barang.

### 1.2.3 Clustering

Clustering merupakan tugas dalam unsupervised learning yang bertujuan mengelompokkan data ke dalam grup-grup berdasarkan kemiripan atau pola yang serupa, tanpa adanya label. Contoh aplikasi: ⋄ Mengelompokkan pelanggan berdasarkan perilaku belanja.

Learning Pengenalan Data Science dan Machine Learning ⋄ Menyusun artikel berita berdasarkan topik-topik yang tersembunyi. ⋄ Mengelompokkan wilayah berdasarkan pola sebaran penyakit.

### 1.2.4 Deteksi Anomali (Anomaly Detection)

Tugas ini berfokus pada identifikasi data yang tidak biasa atau menyimpang dari pola umum. Sangat penting untuk deteksi kejadian langka atau berbahaya. Contoh aplikasi: ⋄ Mendeteksi transaksi penipuan dalam sistem perbankan. ⋄ Menemukan cacat pada produk pabrikasi berdasarkan sensor. ⋄ Mengidentifikasi aktivitas tidak wajar dalam jaringan komputer.

### 1.2.5 Rekomendasi (Recommendation)

Sistem rekomendasi bertujuan memprediksi preferensi atau pilihan pengguna berdasarkan data historis. Contoh aplikasi: ⋄ Menyediakan daftar film atau lagu yang disukai pengguna. ⋄ Menyusun produk yang relevan dalam e-commerce. ⋄ Mengarahkan konten berita yang sesuai dengan minat pembaca.

### 1.2.6 Prediksi Urutan (Sequence Prediction)

Beberapa tugas ML melibatkan data yang memiliki urutan atau ketergantungan waktu, seperti teks, deret waktu, atau sinyal. Contoh aplikasi: ⋄ Memprediksi harga saham berdasarkan data historis. ⋄ Melanjutkan kalimat dalam sistem penulisan otomatis. ⋄ Menerjemahkan kalimat dari satu bahasa ke bahasa lain.

### 1.2.7 Penguatan (Reinforcement Learning Tasks)

Dalam pembelajaran penguatan, tugas yang dihadapi umumnya berupa pengambilan keputusan bertahap dalam lingkungan yang terus berubah. Tugas ini khas karena melibatkan tindakan, keadaan, dan imbalan yang dipelajari dari waktu ke waktu. Contoh aplikasi: ⋄ Mengembangkan agen permainan video yang mampu bermain dan menang. ⋄ Mengontrol pergerakan robot dalam ruangan dinamis. ⋄ Menyusun strategi penjadwalan atau perencanaan jangka panjang.

Pengenalan Data Science dan Machine Learning Mesin Tugas-tugas ini menunjukkan keragaman masalah yang dapat dipecahkan dengan machine learning. Setiap jenis tugas memiliki karakteristik dan tantangan tersendiri, dan pemilihan pendekatan yang tepat sangat bergantung pada konteks dan data yang tersedia.

## 1.3 Fondasi Teoritis dalam Pembelajaran Mesin

Machine learning tidak hanya sekadar mengatur data dan menjalankan algoritma , di balik semua itu terdapat fondasi teoritis yang kuat dari berbagai bidang ilmu, khususnya matematika dan statistika. Pemahaman terhadap dasar-dasar ini tidak hanya memperkuat intuisi, tetapi juga sangat penting untuk mengembangkan algoritma baru, memahami perilaku model, serta menganalisis hasil dengan benar. Beberapa cabang utama yang menjadi dasar teori dalam machine learning antara lain: ⋄ Aljabar Linear: Digunakan untuk merepresentasikan data dan operasi-operasi dalam bentuk vektor dan matriks. Sangat penting dalam representasi fitur, transformasi data, dan perhitungan dalam jaringan saraf. ⋄ Kalkulus (Turunan): Berperan penting dalam proses pembelajaran model, terutama saat mengoptimalkan fungsi biaya melalui algoritma seperti gradient descent. ⋄ Statistika dan Teori Peluang: Menjadi dasar dalam memahami distribusi data, inferensi, evaluasi model, dan estimasi ketidakpastian dalam prediksi. ⋄ Optimasi: Digunakan untuk menemukan parameter terbaik dari model, dengan teknik yang memanfaatkan turunan, seperti penurunan paling curam (steepest descent) atau metode lainnya. ⋄ Matematika Diskret dan Teori Graf: Berguna dalam representasi struktur data seperti pohon keputusan, jaringan, dan hubungan antar-entitas, serta penting dalam bidang seperti NLP dan algoritma komputasi. Dengan memahami fondasi-fondasi ini, kita tidak hanya mampu menggunakan alat dan pustaka AI secara efektif, tetapi juga memiliki kemampuan untuk membangun, menganalisis, dan memperbaiki model secara ilmiah. Bab berikutnya akan membahas secara khusus beberapa dasar matematika yang paling relevan dalam pengembangan sistem AI modern.

## 1.4 Penutup

Pada bab ini, kita telah mengenal dasar-dasar penting dalam data science dan machine learning. Kita memahami bahwa data merupakan fondasi utama bagi kecerdasan buatan, dan bahwa machine learning adalah salah satu metode utama untuk memanfaatkan data guna membuat prediksi atau keputusan. Kita telah mempelajari tiga pendekatan utama dalam machine learning: ⋄ Supervised Learning: Belajar dari data berlabel untuk membuat prediksi yang

Pengenalan Data Science dan Machine Learning akurat. ⋄ Unsupervised Learning: Mengeksplorasi struktur tersembunyi dalam data tanpa label. ⋄ Reinforcement Learning: Belajar dari pengalaman melalui interaksi dengan lingkungan. Selain itu, kita juga membahas berbagai bentuk tugas pembelajaran yang umum dijumpai, seperti klasifikasi, regresi, clustering, deteksi anomali, sistem rekomendasi, dan prediksi urutan. Masing-masing tugas ini dapat ditemukan dalam berbagai aplikasi nyata, mulai dari pengenalan wajah hingga kendaraan otonom. Referensi dan Bahan Bacaan Lanjutan Untuk memahami lebih dalam mengenai topik pada bab ini, pembaca dapat merujuk pada: ⋄ Deisenroth, M. P., Faisal, A. A., & Ong, C. S. (2020). Mathematics for Machine Learning. Cambridge University Press. [DFO20] ⋄

```python
Google Developers. Machine Learning Crash Course. https://developers.google.
com/machine-learning/crash-course [Dev23]
```
