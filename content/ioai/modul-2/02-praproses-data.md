---
moduleId: "modul-2"
chapterSlug: "02-praproses-data"
chapterNumber: 2
title: "Praproses Data"
authors: "Tim Pembina IOAI Indonesia"
edition: "Juli 2025"
language: "id"
estimatedMinutes: 11
sourcePdfUrl: "https://ioai.toki.id/assets/modul/Modul_2_IOAI__Pengenalan_Machine_Learning__ML_.pdf"
---

# Bab 2: Praproses Data

Pendahuluan Dalam machine learning, kualitas hasil sangat bergantung pada kualitas data yang digunakan. Istilah umum yang sering digunakan adalah: "garbage in, garbage out" , jika data yang digunakan buruk, maka model yang dihasilkan juga tidak akan akurat atau dapat diandalkan. Sebelum sebuah dataset digunakan untuk melatih model, perlu dilakukan proses pembersihan, penyesuaian, dan transformasi data agar sesuai dengan kebutuhan model. Proses ini disebut praproses data (data preprocessing), dan mencakup berbagai tahapan seperti deteksi pencilan (outlier), imputasi data hilang, normalisasi skala fitur, dan transformasi bentuk data. Tahapan ini sangat penting untuk meningkatkan performa dan generalisasi model yang dilatih.

## 2.1 Normalisasi Data

Mengapa Normalisasi Diperlukan? Dalam machine learning, banyak algoritma bekerja dengan asumsi bahwa data memiliki skala yang seragam. Jika terdapat fitur dengan skala berbeda (misalnya tinggi badan dalam sentimeter dan penghasilan dalam juta rupiah), maka fitur dengan skala besar bisa mendominasi proses pembelajaran. Contoh: Jika satu fitur memiliki nilai antara 0-1 dan fitur lain 0-10.000, maka fitur kedua akan lebih memengaruhi hasil model, walaupun secara logika belum tentu lebih penting. Untuk menghindari hal ini, diperlukan proses normalisasi atau standarisasi. Jenis Normalisasi

1. Min-Max Scaling Menyusun ulang nilai agar berada dalam rentang tertentu, biasanya [0, 1]: x' = x -xmin xmax -xmin Min-max scaling sensitif terhadap outlier karena menggunakan nilai ekstrem.

2. Z-score Normalization (Standarisasi) Mengubah data agar memiliki rata-rata 0 dan standar deviasi 1: z = x -\mu \sigma Cocok untuk data yang mengikuti distribusi normal atau hampir simetris. Contoh Implementasi Normalisasi dengan Python

```python
import numpy as np
from sklearn.preprocessing import MinMaxScaler, StandardScaler
# Contoh data
data = np.array([[150], [160], [170], [180], [190]])
# Min-Max Normalisasi ke [0,1]
min_max = MinMaxScaler()
data_minmax = min_max.fit_transform(data)
print("Min-Max:\n", data_minmax)
# Z-score Normalisasi (Standarisasi)
z_scaler = StandardScaler()
data_zscore = z_scaler.fit_transform(data)
print("Z-score:\n", data_zscore)
```

Kapan Menggunakan Masing-masing? ⋄ Gunakan Min-Max ketika data tidak memiliki outlier ekstrem dan Anda ingin mempertahankan bentuk distribusi asli. ⋄ Gunakan Z-score jika data memiliki distribusi normal atau ada potensi outlier yang perlu diseimbangkan pengaruhnya. Kesimpulan Normalisasi adalah tahap penting agar model machine learning bekerja optimal. Ini memastikan bahwa semua fitur memiliki kontribusi yang seimbang dalam proses pembelajaran, terutama pada algoritma berbasis jarak atau gradien seperti KNN, SVM, dan neural network.

## 2.2 Deteksi dan Penanganan Outlier

Apa Itu Outlier? Outlier adalah nilai yang jauh berbeda dari sebagian besar data lainnya. Outlier dapat muncul karena kesalahan pengukuran, pencatatan, atau memang merupakan kejadian

langka yang valid. Keberadaan outlier dapat sangat mempengaruhi rata-rata, standar deviasi, atau performa model, terutama model berbasis regresi. Contoh: Dalam dataset tinggi badan siswa SMA, jika terdapat satu nilai 250 cm, maka nilai tersebut patut dicurigai sebagai outlier. Metode Deteksi Outlier Beberapa metode umum untuk mendeteksi outlier antara lain:

1. Z-score (Standard Score) Digunakan untuk mengukur seberapa jauh suatu data dari rata-ratanya dalam satuan standar deviasi. Formula: z = x -\mu \sigma Di mana: ⋄ x = nilai data ⋄ \mu = rata-rata ⋄ \sigma = standar deviasi Data dianggap outlier jika |z| > 3 (atau sesuai ambang batas yang ditentukan).

2. IQR (Interquartile Range) IQR adalah selisih antara kuartil ketiga (Q3) dan kuartil pertama (Q1). Data dianggap outlier jika berada di luar rentang: [Q1 -1.5 \times IQR, Q3 + 1.5 \times IQR] Metode ini lebih tahan terhadap data yang tidak berdistribusi normal. Contoh Deteksi Outlier dengan Python Berikut contoh implementasi deteksi outlier menggunakan Z-score dan IQR:

```python
import numpy as np
from scipy.stats import zscore
# Contoh data
data = np.array([165, 170, 168, 171, 250, 169, 172, 167])
# Metode 1: Z-Score
z_scores = zscore(data)
outlier_z = data[np.abs(z_scores) > 3]
print("Outlier (Z-score):", outlier_z)

# Metode 2: IQR
Q1 = np.percentile(data, 25)
Q3 = np.percentile(data, 75)
IQR = Q3 - Q1
lower_bound = Q1 - 1.5 * IQR
upper_bound = Q3 + 1.5 * IQR
outlier_iqr = data[(data < lower_bound) | (data > upper_bound)]
print("Outlier (IQR):", outlier_iqr)
```

Visualisasi Outlier dengan Boxplot

```python
Outlier dapat divisualisasikan secara efektif menggunakan boxplot, yang menunjukkan:
```

⋄ Median dan kuartil data ⋄ Batas atas dan bawah (1.5 IQR dari Q1 dan Q3) ⋄ Titik-titik ekstrem (outlier) sebagai titik terpisah

```python
import seaborn as sns
import matplotlib . pyplot as
```

plt sns . boxplot (x=df [ " nilai_ujian " ] ) plt . t i t l e ( " Boxplot␣Nilai ␣Ujian " ) plt . show () Outlier terlihat sebagai titik-titik yang jauh dari box utama. Data ini dapat dianalisis lebih lanjut atau dibersihkan sesuai kebutuhan. Penanganan Outlier Setelah outlier terdeteksi, ada beberapa pendekatan untuk menanganinya: ⋄ Menghapus data outlier (jika dianggap sebagai noise atau kesalahan input). ⋄ Mengganti dengan nilai median atau nilai yang dibatasi (clipping). ⋄ Membiarkan outlier (jika dianggap penting, misalnya dalam deteksi anomali). Contoh penghapusan outlier:

```python
# Hapus outlier dengan IQR
cleaned_data = data[(data >= lower_bound) & (data <= upper_bound)]
print("Data bersih:", cleaned_data)
```

Kesimpulan Outlier dapat memengaruhi hasil pelatihan model secara signifikan. Oleh karena itu, mendeteksi dan menangani outlier merupakan salah satu langkah penting dalam praproses data.

Hilang

## 2.3 Imputasi dan Penanganan Data Hilang

Apa Itu Data Hilang? Dalam praktik nyata, dataset sering kali mengandung nilai yang hilang (missing values) karena berbagai alasan, seperti kesalahan pencatatan, sensor gagal membaca, atau responden tidak menjawab. Kehadiran data hilang dapat mengganggu pelatihan model dan harus ditangani sebelum digunakan. Tipe Data Hilang ⋄ MCAR (Missing Completely at Random): Hilangnya data tidak tergantung pada nilai mana pun. ⋄ MAR (Missing at Random): Hilang tergantung pada kolom lain, tapi tidak pada nilai yang hilang itu sendiri. ⋄ MNAR (Missing Not at Random): Hilangnya data bergantung pada nilainya sendiri (lebih sulit ditangani). Strategi Penanganan Data Hilang Ada beberapa pendekatan untuk menangani data hilang:

1. Menghapus baris atau kolom yang mengandung nilai hilang Cocok jika proporsi data hilang sangat kecil. Namun, berisiko mengurangi informasi penting.

2. Imputasi: Mengisi nilai hilang dengan nilai pengganti Beberapa metode umum: ⋄ Mean Imputation: Mengisi dengan rata-rata kolom ⋄ Median Imputation: Mengisi dengan nilai tengah ⋄ Mode Imputation: Untuk data kategorikal, diisi dengan nilai yang paling sering muncul ⋄ Model-based Imputation: Menggunakan algoritma ML untuk memprediksi nilai yang hilang (tidak dibahas di sini) Contoh Implementasi dengan Python

```python
import numpy as np
import pandas as pd
from sklearn.impute import SimpleImputer
# Contoh dataset
df = pd.DataFrame({
'Usia': [15, 16, np.nan, 17, 16],
'Nilai': [80, np.nan, 78, 90, 85]
})

print("Data awal:\n", df)
# Imputasi mean untuk data numerik
imputer = SimpleImputer(strategy='mean')
df[['Usia', 'Nilai']] = imputer.fit_transform(df[['Usia', 'Nilai']])
print("\nSetelah imputasi:\n", df)
```

Catatan Penting Imputasi meningkatkan kelengkapan data, namun perlu hati-hati agar tidak menambahkan bias. Misalnya, mengganti semua nilai kosong dengan rata-rata bisa menyamarkan pola sebenarnya jika data awal sangat bervariasi.

```python
Untuk data kategorikal, strategi umum adalah menggunakan 'strategy='most_frequent''
pada SimpleImputer.
```

Kesimpulan Penanganan data hilang merupakan langkah penting dalam proses praproses. Pilihan antara menghapus atau mengisi nilai tergantung pada jumlah data hilang dan konteks penggunaannya. Imputasi sederhana seperti rata-rata atau median sering digunakan sebagai solusi cepat dan cukup efektif dalam banyak kasus.

## 2.4 Transformasi Data

Apa Itu Transformasi Data? Transformasi data adalah proses mengubah data dari satu bentuk ke bentuk lain agar lebih sesuai untuk dianalisis atau digunakan dalam model machine learning. Transformasi dapat membantu: ⋄ Memperbaiki distribusi data (misalnya agar lebih simetris) ⋄ Mengurangi pengaruh outlier ⋄ Menyesuaikan skala atau rentang data ⋄ Meningkatkan performa model Jenis-Jenis Transformasi Umum

1. Transformasi Logaritma Cocok untuk data dengan rentang besar atau distribusi miring ke kanan (right-skewed). x' = log (x + c) dengan c adalah konstanta untuk menghindari log(0)

2. Transformasi Akar Kuadrat Cocok untuk data dengan nilai kecil namun varians

tinggi. x' = \sqrt{}x

3. Transformasi Pangkat (Power Transform) Termasuk Box-Cox dan Yeo-Johnson, yang secara otomatis mencari transformasi terbaik agar distribusi mendekati normal.

4. One-Hot Encoding (untuk data kategorikal) Mengubah kategori menjadi vektor biner (0/1) agar dapat digunakan oleh model ML yang hanya mengenali nilai numerik. Contoh Transformasi Numerik dengan Python

```python
import numpy as np
import pandas as pd
from sklearn.preprocessing import PowerTransformer
# Data yang skewed
data = np.array([[1], [2], [5], [20], [50]])
# Transformasi log
log_data = np.log1p(data)
# log(x + 1)
print("Log transform:\n", log_data)
# Power Transform (Box-Cox)
pt = PowerTransformer(method='yeo-johnson')
power_data = pt.fit_transform(data)
print("Power transform:\n", power_data)
```

> **Contoh Transformasi Kategorikal:** One-Hot Encoding

```python
df = pd.DataFrame({
'warna': ['merah', 'biru', 'merah', 'kuning']
})
# One-hot encoding
encoded = pd.get_dummies(df, columns=['warna'])
print(encoded)
```

Kapan Transformasi Perlu Dilakukan? Tidak semua model memerlukan transformasi distribusi. Model berbasis pohon (decision tree, random forest) biasanya tidak sensitif terhadap skala atau bentuk distribusi. Namun, model linear, SVM, atau neural network sering kali mendapatkan performa yang lebih baik dengan data yang tertransformasi secara tepat. Kesimpulan Transformasi data membantu menjadikan data lebih siap untuk dianalisis dan dimodelkan. Pemilihan jenis transformasi sangat tergantung pada jenis data, model yang

Component Analysis (PCA) digunakan, serta tujuan dari analisis atau prediksi.

## 2.5 Reduksi Dimensi dengan Principal Component Ana-

lysis (PCA) Principal Component Analysis (PCA) adalah teknik reduksi dimensi yang bertujuan untuk mengurangi jumlah variabel dalam data tanpa kehilangan terlalu banyak informasi. PCA bekerja dengan mengubah representasi data ke dalam basis baru yang disebut komponen utama (principal components). Mengapa Reduksi Dimensi Diperlukan? ⋄ Data berdimensi tinggi dapat menyebabkan overfitting (curse of dimensionality). ⋄ Visualisasi data berdimensi tinggi menjadi sulit. ⋄ Banyak fitur dalam data sering kali bersifat redundant (berkorelasi). Prinsip Dasar PCA Secara Aljabar Linear Secara umum, PCA mencari arah (vektor) dalam ruang fitur yang memiliki variansi terbesar dan saling ortogonal. Proyeksi data ke arah-arah ini disebut komponen utama. Prinsip Dasar PCA secara Aljabar Linear Principal Component Analysis (PCA) adalah teknik reduksi dimensi yang mencari arah (vektor) dalam ruang fitur dengan variansi data terbesar dan saling ortogonal. Proyeksi data ke arah-arah tersebut disebut komponen utama. Berikut adalah langkah-langkah utama PCA beserta formulasi matematisnya:

1. Standarisasi Data Setiap fitur xj dari data X (dengan n data dan d fitur) dikurangi rata-rata dan dibagi simpangan baku: zij = xij -xj sj , untuk i = 1, . . . , n Dengan: ⋄ xj = 1 n Pn i=1 xij: rata-rata fitur ke-j ⋄ sj: simpangan baku fitur ke-j Hasilnya adalah matriks data terstandarisasi Z \in Rn\times d

2. Hitung Matriks Kovarians Matriks kovarians C adalah:

Component Analysis (PCA) C = n -1Z⊤Z Di mana C \in Rd\times d adalah simetris dan merepresentasikan kovarians antar fitur.

3. Hitung Eigenvalue dan Eigenvector Temukan pasangan (\lambdak,⃗vk) dari persamaan: C⃗vk = \lambdak⃗vk Di mana: ⋄ vk: eigenvector ke-k (arah komponen utama) ⋄ \lambdak: eigenvalue ke-k (variansi yang dijelaskan oleh komponen ke-k)

4. Urutkan Eigenvector Urutkan pasangan (\lambdak,⃗vk) dari \lambda terbesar ke terkecil: \lambda1 \ge \lambda2 \ge . . . \ge \lambdad

5. Pilih k Eigenvector Terbesar Ambil k eigenvector pertama dan bentuk matriks proyeksi W \in Rd\times k: W = [⃗v1⃗v2 . . .⃗vk]

6. Proyeksikan Data Data baru dalam dimensi lebih rendah diperoleh dengan: Zbaru = ZW Di mana Zbaru \in Rn\times k adalah representasi data hasil proyeksi ke ruang berdimensi k. Catatan: ⋄ Eigenvector dari matriks kovarians menentukan arah komponen utama (principal directions). ⋄ Eigenvalue menunjukkan besarnya variansi yang ditangkap oleh masing-masing komponen. ⋄ Karena C adalah matriks simetris positif semi-definit, semua eigenvalue \lambdak \ge 0.

Component Analysis (PCA) Makna Principal Component

- Principal component ke-1 adalah arah di ruang data dengan variansi maksimum.

- Komponen selanjutnya menjelaskan variansi maksimum yang tersisa dan ortogonal terhadap yang sebelumnya. - Total variansi yang dijelaskan oleh PCA dapat dihitung sebagai rasio dari jumlah eigenvalue. Menentukan Jumlah Komponen (k) Umumnya jumlah komponen dipilih berdasarkan: ⋄ Cumulative explained variance: Memilih k sehingga komponen tersebut menjelaskan minimal 90-95% dari total variansi. ⋄ Visualisasi grafik scree plot atau elbow method pada eigenvalue. Contoh Implementasi PCA dengan Python

```python
from sklearn.datasets import load_iris
from sklearn.preprocessing import StandardScaler
from sklearn.decomposition import PCA
import matplotlib.pyplot as plt
# Muat dan standarisasi data
X, y = load_iris(return_X_y=True)
X_scaled = StandardScaler().fit_transform(X)
# PCA
pca = PCA(n_components=2)
X_pca = pca.fit_transform(X_scaled)
print("Proporsi variansi:", pca.explained_variance_ratio_)
print("Total variansi yang dijelaskan:",
sum(pca.explained_variance_ratio_))
# Visualisasi
plt.scatter(X_pca[:, 0], X_pca[:, 1], c=y)
plt.xlabel("PC1")
plt.ylabel("PC2")
plt.title("PCA Iris Dataset")
plt.show()
```

> **Catatan:** PCA bersifat linear. Untuk pola non-linear, bisa digunakan metode seperti Kernel PCA atau t-SNE.

Component Analysis (PCA) Referensi dan Bahan Bacaan Lanjutan ⋄ Hands-On Machine Learning with Scikit-Learn, Keras, and TensorFlow oleh Aurélien Géron , Bab tentang data preprocessing sangat aplikatif dan mudah diikuti. Cocok bagi pemula yang sudah mulai coding Python. ⋄ Python Data Science Handbook oleh Jake VanderPlas Buku ini menyediakan penjelasan lengkap dan praktis tentang manipulasi data menggunakan NumPy, Pandas, dan visualisasi dengan Matplotlib.

```python
Tersedia juga versi online: https:
//jakevdp.github.io/PythonDataScienceHandbook/
```

⋄ Scikit-learn: Data Preprocessing Guide (resmi) Dokumentasi resmi Scikit-

```python
learn bagian preprocessing, lengkap dengan contoh dan kode Python. https://
scikit-learn.org/stable/modules/preprocessing.html
```

⋄ Kaggle: Data Cleaning Course (Free) Kursus interaktif untuk pemula, dengan

```python
latihan langsung menggunakan Python dan Pandas. https://www.kaggle.com/
learn/data-cleaning
```

⋄ Towards Data Science (Medium Blog) Artikel populer yang menjelaskan konsep seperti missing values, normalization, encoding, dsb. dengan ilustrasi visual.

```python
https://towardsdatascience.com/tagged/data-preprocessing
```
