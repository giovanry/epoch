---
moduleId: "modul-4"
chapterSlug: "01-pengenalan-pengolahan-citra-digital"
chapterNumber: 1
title: "Pengenalan Pengolahan Citra Digital"
authors: "Tim Pembina IOAI Indonesia"
edition: "Juli 2025"
language: "id"
estimatedMinutes: 11
sourcePdfUrl: "https://ioai.toki.id/assets/modul/Modul_4_IOAI__Pengenalan_Computer_Vision__CV_.pdf"
---

# Bab 1: Pengenalan Pengolahan Citra Digital

## 1.1 Apa itu Citra Digital?

Citra digital (digital image) adalah representasi visual dari objek nyata yang disimpan dalam bentuk matriks nilai-nilai numerik. Setiap nilai tersebut disebut piksel (picture element), dan merepresentasikan intensitas cahaya atau warna di suatu titik koordinat pada citra. Citra berwarna biasanya disimpan dalam format RGB, di mana setiap piksel memiliki tiga komponen: R (Red), G (Green), dan B (Blue), masing-masing dengan nilai antara 0 hingga 255. Sebaliknya, citra hitam-putih atau grayscale hanya memiliki satu channel intensitas. Citra digital dapat disimpan dalam berbagai format, antara lain: ⋄ JPEG/JPG: format kompresi lossy, umum digunakan untuk fotografi. ⋄ PNG: format lossless, mendukung transparansi. ⋄ BMP, TIFF: format tidak terkompresi, digunakan dalam aplikasi profesional. Secara teknis, citra digital merupakan sebuah array 2D (untuk grayscale) atau 3D (untuk RGB), dengan dimensi: ⋄

```python
(tinggi, lebar) untuk grayscale.
```

⋄

```python
(tinggi, lebar, 3) untuk RGB.
```

Sebagai contoh, citra berukuran 128x128 piksel dengan 3 channel warna memiliki total 128 \times 128 \times 3 = 49.152 nilai piksel. , Contoh Representasi Piksel:

```python
Pixel RGB (45, 120, 200)
Artinya: Merah = 45, Hijau = 120, Biru = 200
```

Contoh representasi grayscale:

```python
Pixel intensitas: 180
Artinya: Piksel agak terang (dalam skala 0-255)
```

## 1.2 Membaca dan Menampilkan Citra

Dalam pengolahan citra digital, langkah pertama yang umum dilakukan adalah membaca (load) citra dari file dan menampilkannya agar dapat divisualisasi dan dianalisis. Kita dapat menggunakan beberapa pustaka Python untuk tujuan ini, seperti: ⋄

```python
OpenCV - pustaka populer untuk Computer Vision yang efisien dan cepat.
```

⋄

```python
Matplotlib - pustaka visualisasi umum, juga dapat digunakan untuk menampilkan
```

gambar. Membaca Citra dengan OpenCV Berikut contoh kode untuk membaca dan menampilkan citra: Listing 1.1. Membaca dan menampilkan citra dengan OpenCV dan Matplotlib

```python
import cv2
import matplotlib . pyplot as
```

plt

```python
# Membaca c i t r a
```

( dalam format BGR secara d e f a u l t oleh OpenCV) img = cv2 . imread ( ' gambar . jpg ' )

```python
# Konversi ke RGB untuk
```

ditampilkan dengan m a t p l o t l i b img_rgb = cv2 . cvtColor (img , cv2 .COLOR_BGR2RGB)

```python
# Menampilkan
```

c i t r a plt . imshow( img_rgb ) plt . t i t l e ( ' Contoh␣Citra ' ) plt . axis ( ' o f f ' ) plt . show () Catatan: OpenCV secara default membaca gambar dalam format BGR, bukan RGB,

```python
sehingga perlu dikonversi sebelum ditampilkan dengan matplotlib.
```

Membaca Citra dalam Grayscale Jika ingin membaca citra dalam mode hitam-putih (grayscale), kita bisa menggunakan parameter tambahan: Listing 1.2. Membaca citra grayscale gray = cv2 . imread ( 'gambar . jpg ' , cv2 .IMREAD_GRAYSCALE) plt . imshow( gray , cmap=' gray ' ) plt . t i t l e ( ' Citra ␣Grayscale ' ) plt . axis ( ' o f f ' ) plt . show ()

Pengenalan Pengolahan Citra Digital Dimensi dan Informasi Dasar Citra Setelah membaca citra, kita bisa melihat bentuk dan tipe datanya: print ( img . shape )

```python
# Output :
```

( tinggi , lebar , 3) print ( gray . shape )

```python
# Output :
```

( tinggi , lebar ) print ( img . dtype )

```python
# Biasanya :
```

uint8 ( n i l a i 0-255) Hal ini penting untuk memahami bagaimana data citra direpresentasikan dalam array numpy.

## 1.3 Operasi Dasar pada Citra

Operasi dasar pada citra digital meliputi transformasi bentuk, ukuran, dan orientasi citra. Transformasi ini penting dalam tahap awal pemrosesan atau praproses data visual sebelum diterapkan ke model machine learning atau deep learning.

1. Resize (Ubah Ukuran) Mengubah ukuran citra sering dilakukan agar seluruh dataset memiliki dimensi seragam. Listing 1.3. Resize citra ke ukuran tertentu img_resized = cv2 . r e s i z e (img , (100 , 100))

```python
# width x height
```

plt . imshow( cv2 . cvtColor ( img_resized , cv2 .COLOR_BGR2RGB)) plt . t i t l e ( ' Citra ␣setelah ␣Resize ' ) plt . axis ( ' o f f ' ) plt . show ()

2. Crop (Potong Citra) Memotong bagian tertentu dari citra dilakukan dengan slicing array NumPy. Listing 1.4. Crop citra (bagian tengah) height , width = img . shape [ : 2 ] crop_img = img [ height //4:3∗height //4 , width //4:3∗width //4] plt . imshow( cv2 . cvtColor ( crop_img , cv2 .COLOR_BGR2RGB)) plt . t i t l e ( ' Citra ␣setelah ␣Crop ' ) plt . axis ( ' o f f ' ) plt . show ()

3. Rotate (Rotasi) Rotasi dilakukan menggunakan transformasi affine. Kita bisa menentukan titik pusat dan sudut rotasi. Listing 1.5. Rotasi 45 derajat

Pengenalan Pengolahan Citra Digital (h , w) = img . shape [ : 2 ] center = (w // 2 , h // 2)

```python
# Tentukan matriks
```

r o t a s i M = cv2 . getRotationMatrix2D ( center , 45 , 1.0) rotated = cv2 . warpAffine (img , M, (w, h )) plt . imshow( cv2 . cvtColor ( rotated , cv2 .COLOR_BGR2RGB)) plt . t i t l e ( ' Citra ␣setelah ␣Rotasi ' ) plt . axis ( ' o f f ' ) plt . show ()

4. Flip (Cermin) OpenCV memungkinkan pembalikan citra secara horizontal atau vertikal. ⋄

```python
flipCode = 0 \to vertical
```

⋄

```python
flipCode = 1 \to horizontal
```

⋄

```python
flipCode = -1 \to horizontal + vertical
```

Listing 1.6. Flip horizontal f l i p p e d = cv2 . f l i p (img , 1) plt . imshow( cv2 . cvtColor ( flipped , cv2 .COLOR_BGR2RGB)) plt . t i t l e ( ' Citra ␣setelah ␣Flip ␣Horizontal ' ) plt . axis ( ' o f f ' ) plt . show ()

5. Flatten (Meratakan Citra ke Vektor) Flatten digunakan untuk mengubah citra menjadi vektor 1D, misalnya sebagai input MLP. Listing 1.7. Flatten citra RGB ke vektor 1D f l a t t e n e d = img . f l a t t e n () print ( f l a t te n ed . shape )

```python
# Output :
```

( t i n g g i X lebar X channel , ) , Transformasi-transformasi dasar ini akan sangat sering digunakan dalam preprocessing dataset citra atau augmentasi data sebelum model dilatih.

## 1.4 Transformasi Warna dan Histogram

Dalam pengolahan citra, representasi warna dan intensitas sangat memengaruhi bagaimana informasi visual ditangkap oleh algoritma. Transformasi warna dan histogram sering

Pengenalan Pengolahan Citra Digital digunakan untuk meningkatkan kontras, menyederhanakan citra, atau menyesuaikan representasi ke dalam bentuk yang lebih berguna untuk klasifikasi.

1. Konversi Warna (RGB ke Grayscale) Salah satu transformasi paling umum adalah konversi dari citra berwarna (RGB) ke citra grayscale (hitam putih). Grayscale menyederhanakan perhitungan dan mengurangi dimensi data, sangat berguna untuk deteksi tepi, segmentasi, dan preprocessing sederhana. Listing 1.8. Konversi RGB ke Grayscale gray = cv2 . cvtColor (img , cv2 .COLOR_BGR2GRAY) plt . imshow( gray , cmap=' gray ' ) plt . t i t l e ( ' Citra ␣Grayscale ' ) plt . axis ( ' o f f ' ) plt . show () Grayscale disusun berdasarkan intensitas, biasanya menggunakan rumus: I = 0.2989 \cdot R + 0.5870 \cdot G + 0.1140 \cdot B Rumus ini menyesuaikan dengan persepsi manusia terhadap terang-gelap warna.

2. Histogram Citra Histogram citra merepresentasikan distribusi intensitas piksel. Ini adalah alat penting untuk analisis kontras dan pencahayaan citra. Listing 1.9. Menampilkan histogram citra grayscale plt . h i s t ( gray . ravel () , bins =256, range =[0 ,256]) plt . t i t l e ( ' Histogram␣I n t e n s i t a s ␣Citra ␣Grayscale ' ) plt . xlabel ( ' I n t e n s i t a s ␣Piksel ' ) plt . ylabel ( ' Jumlah␣Piksel ' ) plt . show ()

3. Histogram Equalization Equalization adalah teknik peningkatan kontras dengan mendistribusikan ulang nilai intensitas agar merata. Ini berguna untuk citra dengan kontras rendah atau pencahayaan tidak merata. Listing 1.10. Histogram Equalization equalized = cv2 . equalizeHist ( gray )

```python
# Bandingkan sebelum dan sesudah
```

plt . subplot (1 ,2 ,1) plt . imshow( gray , cmap=' gray ' ) plt . t i t l e ( ' Original ' )

Pengenalan Pengolahan Citra Digital plt . subplot (1 ,2 ,2) plt . imshow( equalized , cmap=' gray ' ) plt . t i t l e ( ' Equalized ' ) plt . show ()

4. Konversi Warna Lain (HSV, LAB) Dalam beberapa kasus, representasi warna seperti HSV (Hue, Saturation, Value) atau LAB (Lightness, A-B channels) lebih berguna untuk segmentasi warna atau augmentasi. Listing 1.11. Konversi ke HSV dan LAB hsv = cv2 . cvtColor (img , cv2 .COLOR_BGR2HSV) lab = cv2 . cvtColor (img , cv2 .COLOR_BGR2LAB) , Transformasi warna dan histogram merupakan bagian penting dari tahap praproses dan eksplorasi awal citra. Kombinasi konversi warna dan histogram equalization sering digunakan untuk meningkatkan kualitas data sebelum diproses lebih lanjut.

## 1.5 Praproses Citra

Praproses citra merupakan tahap penting dalam pipeline computer vision. Tujuannya adalah menyederhanakan informasi visual, mengurangi noise, dan menyesuaikan format citra agar sesuai dengan kebutuhan algoritma yang akan digunakan. Berikut adalah beberapa teknik praproses yang umum:

1. Normalisasi Nilai Piksel Citra digital biasanya memiliki nilai piksel antara 0 hingga 255. Untuk mempercepat konvergensi model dan mencegah eksplosif nilai dalam pembelajaran mesin, nilai-nilai ini biasanya dinormalisasi ke rentang [0,1] atau memiliki rata-rata nol. Listing 1.12. ]Normalisasi nilai piksel ke rentang [0,1] img_normalized = img / 255.0 Untuk normalisasi z-score (mean 0 dan standar deviasi 1), kita bisa gunakan: mean = img . mean() std = img . std () img_standardized = (img -mean) / std

2. Denoising (Penghilangan Noise) Noise bisa berasal dari sensor atau kompresi citra. OpenCV menyediakan metode denoising yang cukup efektif. Listing 1.13. Gaussian Blur untuk meredam noise blurred = cv2 . GaussianBlur (img , (5 , 5) , 0)

Pengenalan Pengolahan Citra Digital Alternatif lain adalah median blur yang lebih efektif untuk noise salt-and-pepper: denoised = cv2 . medianBlur (img , 5)

3. Thresholding Thresholding mengubah citra grayscale menjadi citra biner berdasarkan ambang tertentu. Ini berguna untuk segmentasi sederhana atau deteksi tepi awal. Listing 1.14. Thresholding sederhana _, binary = cv2 . threshold ( gray , 128 , 255 , cv2 .THRESH_BINARY) plt . imshow( binary , cmap=' gray ' ) plt . t i t l e ( ' Citra ␣Biner ' ) plt . axis ( ' o f f ' ) plt . show ()

4. Adaptive Thresholding Digunakan ketika pencahayaan dalam citra tidak merata, sehingga ambang global tidak cukup baik. Listing 1.15. Adaptive Thresholding adaptive = cv2 . adaptiveThreshold ( gray , 255 , cv2 .ADAPTIVE_THRESH_GAUSSIAN_C, cv2 .THRESH_BINARY, 11 , 2 )

5. Morphological Operations Operasi morfologi digunakan untuk memperbaiki bentuk objek, mengisi lubang, atau menghilangkan noise kecil. Listing 1.16. Operasi morfologi: dilasi dan erosi kernel = np . ones ((5 ,5) , np . uint8 ) dilated = cv2 . d i l a t e ( binary , kernel , i t e r a t i o n s =1) eroded = cv2 . erode ( binary , kernel , i t e r a t i o n s =1) , Tahapan praproses ini sangat krusial untuk memastikan citra yang digunakan dalam training model bebas dari gangguan dan berada dalam format optimal untuk pembelajaran. Referensi dan Bahan Bacaan Lanjutan Untuk mempelajari lebih lanjut tentang pengolahan citra digital dan dasar-dasar computer vision, berikut beberapa sumber yang disarankan:

1. PyImageSearch - Computer Vision and OpenCV Tutorials Situs ini menyediakan banyak tutorial praktis dan penjelasan konsep dasar hingga lanjutan.

```python
https://pyimagesearch.com/
```

2. OpenCV Documentation Dokumentasi resmi OpenCV mencakup fungsi-fungsi penting dalam pemrosesan citra.

```python
https://docs.opencv.org/
```

3. Digital Image Processing (3rd Edition) oleh Rafael C. Gonzalez dan Richard E. Woods Buku klasik yang menjelaskan konsep dasar secara teoritis. Cocok untuk pembaca yang ingin pemahaman lebih formal.

4. Practical Python and OpenCV + Case Studies (by Adrian Rosebrock) Buku pemula yang aplikatif untuk memahami pemrosesan citra menggunakan Python.

```python
https://www.pyimagesearch.com/practical-python-opencv/
```

5. Kaggle: Python Image Processing Notebooks Kaggle menyediakan banyak contoh notebook interaktif yang bisa dijalankan di browser tanpa instalasi.

```python
https://www.kaggle.com/search?q=image+processing+notebook
```
