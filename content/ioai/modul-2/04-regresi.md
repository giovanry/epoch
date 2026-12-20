---
moduleId: "modul-2"
chapterSlug: "04-regresi"
chapterNumber: 4
title: "Regresi"
authors: "Tim Pembina IOAI Indonesia"
edition: "Juli 2025"
language: "id"
estimatedMinutes: 14
sourcePdfUrl: "https://ioai.toki.id/assets/modul/Modul_2_IOAI__Pengenalan_Machine_Learning__ML_.pdf"
---

# Bab 4: Regresi

## 4.1 Pengantar Regresi

Dalam machine learning, regresi adalah metode untuk memprediksi nilai kontinu dari suatu variabel target berdasarkan satu atau lebih fitur (input). Ini berbeda dengan klasifikasi, yang bertujuan memetakan input ke dalam kelas-kelas tertentu. Contoh perbedaan: ⋄ Klasifikasi: Apakah email ini spam atau bukan? ⋄ Regresi: Berapa harga rumah berdasarkan ukurannya? Aplikasi umum regresi: ⋄ Memprediksi harga (rumah, mobil, saham) ⋄ Perkiraan suhu atau curah hujan ⋄ Prediksi berat badan berdasarkan tinggi dan umur ⋄ Proyeksi penjualan di masa depan Visualisasi Regresi vs Klasifikasi Pada regresi, model mempelajari pola hubungan antar variabel input dan output berupa garis atau kurva kontinu, bukan batas kelas seperti pada klasifikasi. Contoh: Jika kita memiliki data tentang banyaknya kamar/ruangan dalam sebuah rumah dan harganya, maka model regresi akan mencoba menemukan garis yang paling

Gambar 4.1. Contoh regresi linear (sumber: livebook.manning.com) cocok untuk memetakan dari jumlah kamar/ruangan ke harga (Gambar 4.1). Tujuan Model Regresi Tujuan model regresi adalah menghasilkan sebuah model prediksi yang meminimalkan perbedaan antara nilai prediksi dan nilai sebenarnya (disebut error atau residual). Kita akan membahas metrik error ini pada subbab berikutnya.

## 4.2 Metrik Evaluasi Regresi

Dalam model regresi, kita perlu mengukur seberapa baik model mampu memprediksi nilai output yang mendekati nilai sebenarnya. Berbeda dengan klasifikasi (yang menggunakan akurasi atau confusion matrix), regresi menggunakan ukuran error atau selisih antara nilai prediksi dan nilai aktual. Beberapa metrik umum dalam regresi adalah:

### 4.2.1 Mean Absolute Error (MAE)

MAE mengukur rata-rata dari nilai absolut perbedaan antara nilai sebenarnya (yi) dan nilai prediksi (ˆyi). MAE = 1 n n i=1 |yi -ˆyi| Ciri: ⋄ Lebih mudah dipahami ⋄ Tidak terlalu sensitif terhadap outlier

### 4.2.2 Mean Squared Error (MSE)

MSE menggunakan kuadrat dari error: MSE = 1 n n i=1 (yi -ˆyi)2 Ciri: ⋄ Memberi penalti besar terhadap error yang besar ⋄ Cocok saat kita ingin menghindari prediksi buruk (besar)

### 4.2.3 Root Mean Squared Error (RMSE)

RMSE adalah akar kuadrat dari MSE. Nilainya kembali ke satuan asli, sehingga lebih mudah diinterpretasikan. RMSE = \sqrt{} MSE = v u u t1 n n i=1 (yi -ˆyi)2

### 4.2.4 Koefisien Determinasi (R2)

Metrik ini mengukur seberapa baik variasi dalam data target dijelaskan oleh model. R2 = 1 - Pn i=1 (yi -ˆyi)2 Pn i=1 (yi -y)2 ⋄ Nilai R2 mendekati 1 artinya prediksi sangat baik. ⋄ Nilai R2 = 0 artinya model tidak lebih baik dari rata-rata. ⋄ Bisa juga negatif jika model sangat buruk.

### 4.2.5 Contoh Implementasi (Python)

```python
from sklearn.metrics import mean_absolute_error,
mean_squared_error, r2_score
import numpy as np
# Nilai aktual dan prediksi
y_true = [3, -0.5, 2, 7]
y_pred = [2.5, 0.0, 2, 8]
mae = mean_absolute_error(y_true, y_pred)
mse = mean_squared_error(y_true, y_pred)
rmse = np.sqrt(mse)
r2 = r2_score(y_true, y_pred)
print("MAE:", mae)
print("MSE:", mse)

print("RMSE:", rmse)
print("R^2:", r2)
```

### 4.2.6 Kapan Menggunakan Metrik Tertentu?

⋄ Gunakan MAE jika Anda ingin menghindari penalti besar akibat outlier. ⋄ Gunakan MSE atau RMSE jika Anda ingin lebih keras terhadap prediksi yang jauh meleset. ⋄ Gunakan R2 untuk melihat seberapa baik model menjelaskan variabilitas data.

## 4.3 Regresi Linier Sederhana

Regresi linier sederhana adalah bentuk paling dasar dari regresi. Tujuannya adalah memodelkan hubungan linier antara satu variabel input (x) dan satu variabel output (y). Modelnya dinyatakan sebagai: ˆy = ax + b ⋄ a adalah kemiringan (slope) garis ⋄ b adalah intersep (nilai potong sumbu-y)

### 4.3.1 Tujuan Regresi Linier

Model ini mencoba mencari garis lurus yang paling mendekati semua titik data. Garis ini disebut garis regresi terbaik atau least squares line, karena ia meminimalkan jumlah kuadrat dari error prediksi (residual): Error = n i=1 (yi -ˆyi)2 Gambar 4.2 menunjukkan sebuah garis regresi linier dan residualnya.

### 4.3.2 Estimasi Parameter a dan b

Untuk menghitung a dan b dari data, digunakan rumus berikut: a = Pn i=1 (xi -x) (yi -y) Pn i=1 (xi -x)2 dan b = y -ax Dengan: ⋄ x = rata-rata semua nilai x ⋄ y = rata-rata semua nilai y

### 4.3.3 Implementasi Regresi Linier Manual (Python)

```python
# Dataset sederhana
x = [1, 2, 3, 4, 5]
```

Gambar 4.2. Regresi Linier dan residual/errornya

```python
y = [2, 4, 5, 4, 5]
# Hitung rata-rata
x_mean = sum(x) / len(x)
y_mean = sum(y) / len(y)
# Hitung a dan b
num = sum((x[i] - x_mean)*(y[i] - y_mean) for i in range(len(x)))
den = sum((x[i] - x_mean)**2 for i in range(len(x)))
a = num / den
b = y_mean - a * x_mean
print("a (slope):", a)
print("b (intercept):", b)
# Prediksi dan plotting
y_pred = [a * xi + b for xi in x]
# Visualisasi
import matplotlib.pyplot as plt
plt.scatter(x, y, label='Data')
plt.plot(x, y_pred, color='red', label='Garis Regresi')
plt.xlabel('x')
plt.ylabel('y')
plt.title('Regresi Linier Sederhana')
plt.legend()
plt.grid(True)

plt.show()
```

### 4.3.4 Interpretasi

Model di atas mencari garis yang meminimalkan error antara prediksi (ˆy) dan nilai sebenarnya (y). Setelah memahami cara kerja regresi linier sederhana, kita dapat mengembangkan ke: ⋄ Regresi linier multivariat (lebih dari satu fitur) ⋄ Model regularisasi (misalnya LASSO) ⋄ Model regresi non-linier

### 4.3.5 Catatan Tambahan

Meskipun sederhana, regresi linier banyak digunakan di berbagai bidang seperti ekonomi, kedokteran, teknik, dan sains sosial karena mudah ditafsirkan dan cukup efektif untuk hubungan yang memang linier.

## 4.4 Regresi Linier Multivariat

Apa Itu Regresi Linier Multivariat? Pada regresi linier sederhana, kita hanya memodelkan hubungan antara satu variabel prediktor (x) dan satu target (y). Dalam banyak kasus nyata, prediksi bergantung pada lebih dari satu faktor. Misalnya: ⋄ Harga rumah dipengaruhi oleh ukuran, lokasi, dan jumlah kamar ⋄ Nilai siswa dipengaruhi oleh jam belajar, kehadiran, dan latar belakang ekonomi Model regresi linier multivariat memiliki bentuk: ˆy = a1x1 + a2x2 + \cdot \cdot \cdot + apxp + b atau dalam bentuk vektor: ˆy = x⊤a + b Mengapa Metode Sebelumnya Tidak Cukup? Pada regresi linier sederhana, kita menggunakan rumus eksplisit untuk menghitung slope (a) dan intersep (b). Namun, untuk lebih dari satu variabel: ⋄ Tidak ada rumus eksplisit sederhana untuk banyak variabel ⋄ Perhitungannya membutuhkan operasi matriks, seperti inverse matriks ⋄ Maka, kita sering menggunakan library atau pendekatan numerik

```python
Contoh: Regresi Linier Multivariat dengan scikit-learn
```

Kita akan:

1. Membuat tiga variabel prediktor acak: x1, x2, x3

2. Membuat target y dari hubungan linier: y = 3x1 -2x2 + 1.5x3 + ϵ

```python
3. Melatih model regresi menggunakan LinearRegression dari scikit-learn
import numpy as np
from sklearn.linear_model import LinearRegression
# Set seed untuk reprodusibilitas
np.random.seed(42)
# Buat 100 data acak untuk 3 prediktor
n = 100
x1 = np.random.rand(n)
x2 = np.random.rand(n)
x3 = np.random.rand(n)
# Gabungkan menjadi matriks X
X = np.column_stack((x1, x2, x3))
# Buat target y secara linier dari ketiga variabel, tambahkan noise kecil
epsilon = np.random.normal(0, 0.1, size=n)
y = 3*x1 - 2*x2 + 1.5*x3 + epsilon
# Buat model dan latih
model = LinearRegression()
model.fit(X, y)
# Tampilkan koefisien dan intersep
print("Koefisien:", model.coef_)
# Harus mendekati [3, -2, 1.5]
print("Intersep:", model.intercept_)
# Prediksi dan evaluasi
y_pred = model.predict(X)
# Hitung R^2
from sklearn.metrics import r2_score
print("R^2:", r2_score(y, y_pred))
```

### Interpretasi

⋄

```python
model.coef_ menunjukkan seberapa besar pengaruh masing-masing fitur terhadap
```

target. ⋄ Jika data dihasilkan dengan y = 3x1-2x2+1.5x3+ϵ, maka koefisien yang dipelajari

4.5. Regresi dengan Regularisasi: Ridge, LASSO, dan Elastic Net oleh model seharusnya mendekati nilai tersebut. ⋄ Skor R2 yang tinggi (mendekati 1) menandakan bahwa model menangkap pola dengan baik. Visualisasi Hasil (Opsional) Visualisasi regresi multivariat sulit dilakukan langsung karena kita memiliki lebih dari dua dimensi. Namun, kita bisa memvisualisasi hubungan antar satu fitur dan target.

```python
import matplotlib.pyplot as plt
plt.scatter(x1, y, label="x1 vs y", alpha=0.6)
plt.scatter(x1, y_pred, label="x1 vs prediksi", alpha=0.6)
plt.xlabel("x1")
plt.ylabel("y / y_pred")
plt.legend()
plt.title("Hubungan antara x1 dan y")
plt.grid(True)
plt.show()
```

## 4.5 Regresi dengan Regularisasi: Ridge, LASSO, dan Elas-

tic Net Mengapa Perlu Regularisasi? Pada model regresi biasa, seperti regresi linier sederhana atau multivariat, kita berusaha mencari koefisien yang meminimalkan kesalahan prediksi. Namun dalam praktiknya, sering terjadi dua masalah umum:

1. Overfitting: Model terlalu kompleks dan menyesuaikan secara berlebihan dengan data pelatihan, sehingga buruk dalam memprediksi data baru.

2. Multikolinearitas: Terjadi jika terdapat korelasi tinggi antar fitur (variabel prediktor), yang menyebabkan ketidakstabilan dan koefisien menjadi sangat besar. Untuk mengatasi hal ini, digunakan regularisasi, yaitu teknik menambahkan penalti terhadap besar koefisien pada saat proses pelatihan model. Tujuan Regularisasi: ⋄ Menyederhanakan model dengan menekan nilai koefisien ⋄ Mencegah overfitting dan meningkatkan kemampuan generalisasi ⋄ Meningkatkan stabilitas model ketika fitur sangat banyak atau saling berkorelasi Prinsip Parsimony dan Occam's Razor Regularisasi juga sejalan dengan prinsip parsimony dalam sains, yaitu bahwa dari dua model yang sama baiknya dalam menjelaskan data, kita sebaiknya memilih model yang

4.5. Regresi dengan Regularisasi: Ridge, LASSO, dan Elastic Net lebih sederhana. Occam's Razor menyatakan bahwa: "Solusi atau penjelasan yang paling sederhana terhadap sebuah fenomena biasanya adalah penjelasan terbaik." Dengan kata lain, kita sebaiknya memilih model dengan jumlah parameter yang lebih sedikit atau dengan kompleksitas yang lebih rendah, jika model tersebut tetap dapat memprediksi dengan baik. Pengaruh terhadap Generalisasi dan Varians Regularisasi membantu menurunkan varians model terhadap data pelatihan. Model yang overfitting cenderung memiliki varians yang tinggi , performanya berubah drastis terhadap data baru. Dengan regularisasi: ⋄ Nilai koefisien ditekan mendekati nol ⋄ Kompleksitas model menurun ⋄ Bias mungkin sedikit meningkat, tetapi ⋄ Varians menurun secara signifikan Hal ini menciptakan trade-off antara bias dan varians, yang sering kali menghasilkan model dengan generalization error yang lebih rendah , yakni performa yang lebih baik terhadap data baru (yang tidak dilihat saat pelatihan). Tujuan Regularisasi: ⋄ Mencegah model terlalu kompleks ⋄ Memperkecil nilai koefisien yang tidak penting ⋄ Dalam beberapa kasus, menghilangkan fitur yang tidak relevan sama sekali Fungsi Loss dengan Regularisasi Fungsi loss umum untuk regresi linier adalah Mean Squared Error (MSE): MSE = 1 n n i=1 (yi -ˆyi)2 Regularisasi dilakukan dengan menambahkan penalti terhadap fungsi loss regresi, yaitu: Loss = MSE + penalti terhadap koefisien Jenis penalti yang digunakan akan membedakan metode regularisasi, seperti Ridge (L2), LASSO (L1), dan Elastic Net (gabungan keduanya).

4.5. Regresi dengan Regularisasi: Ridge, LASSO, dan Elastic Net LASSO Regression (L1 Regularization) LASSO (Least Absolute Shrinkage and Selection Operator) adalah metode regresi linier dengan regularisasi L1. Tidak seperti Ridge yang hanya mengecilkan koefisien, LASSO memiliki kemampuan untuk menyusutkan beberapa koefisien menjadi nol, sehingga secara otomatis melakukan seleksi fitur. Fungsi Loss Fungsi objektif yang diminimalkan adalah: Loss = 1 n n i=1 (yi -ˆyi)2 + \lambda p j=1 |wj| Karakteristik LASSO ⋄ Cocok ketika hanya sebagian kecil fitur yang benar-benar relevan ⋄ Menghasilkan model yang lebih sederhana dan dapat diinterpretasikan ⋄ Dapat digunakan untuk seleksi fitur

```python
Contoh Implementasi dengan scikit-learn
from sklearn.linear_model import Lasso
from sklearn.metrics import mean_squared_error
import numpy as np
# Data sama seperti sebelumnya
np.random.seed(0)
n = 100
X = np.random.randn(n, 3)
true_coef = np.array([3, -2, 1.5])
y = X @ true_coef + np.random.normal(0, 0.5, size=n)
# LASSO regression
model = Lasso(alpha=0.1)
model.fit(X, y)
print("Koefisien:", model.coef_)
print("Intersep:", model.intercept_)
print("MSE:", mean_squared_error(y, model.predict(X)))
```

Visualisasi: Efek LASSO terhadap Koefisien Untuk memahami efek LASSO secara visual, Gambar 4.3 menunjukkan grafik yang membandingkan koefisien hasil regresi linier biasa dengan LASSO. Terlihat bahwa beberapa fitur memiliki koefisien nol akibat penalti L1.

4.5. Regresi dengan Regularisasi: Ridge, LASSO, dan Elastic Net Gambar 4.3. Perbandingan koefisien: Linear Regression vs LASSO Kelebihan dan Keterbatasan LASSO sangat berguna ketika jumlah fitur sangat besar, tetapi juga memiliki keterbatasan: ⋄ Jika ada fitur-fitur yang sangat berkorelasi, LASSO mungkin memilih salah satunya secara acak. ⋄ Tidak stabil jika jumlah fitur lebih besar dari jumlah sampel. Ridge Regression (L2 Regularization) Ridge Regression adalah bentuk regresi linier dengan regularisasi L2, yaitu menambahkan penalti berupa kuadrat dari nilai koefisien ke dalam fungsi loss. Tujuannya adalah untuk mencegah nilai koefisien menjadi terlalu besar, terutama saat terdapat multikolinearitas antar fitur. Fungsi Loss Fungsi objektif yang diminimalkan pada Ridge Regression adalah: Loss = 1 n n i=1 (yi -ˆyi)2 + \lambda p j=1 w2 j di mana: ⋄ wj adalah koefisien regresi ⋄ \lambda adalah parameter regularisasi (juga dikenal sebagai alpha di beberapa library)

4.5. Regresi dengan Regularisasi: Ridge, LASSO, dan Elastic Net Semakin besar nilai \lambda, maka semakin kecil nilai koefisien (lebih "dipaksa" mendekati nol), dan model menjadi lebih sederhana. Karakteristik Ridge Regression ⋄ Tidak menghilangkan fitur (tidak menghasilkan koefisien nol), hanya mengecilkan ⋄ Cocok jika semua fitur dianggap penting ⋄ Lebih stabil ketika fitur saling berkorelasi (multikolinearitas) Perbedaan utama dari LASSO: ⋄ Penalti berupa jumlah nilai kuadrat dari koefisien (bukan nilai absolut) ⋄ Tidak mendorong koefisien menjadi tepat nol

```python
Contoh Implementasi dengan scikit-learn
from sklearn.linear_model import Ridge
from sklearn.metrics import mean_squared_error
import numpy as np
# Buat data sintetik
np.random.seed(0)
n = 100
X = np.random.randn(n, 3)
# 3 fitur
true_coef = np.array([3, -2, 1.5])
y = X @ true_coef + np.random.normal(0, 0.5, size=n)
# Ridge regression
model = Ridge(alpha=1.0)
# alpha = lambda
model.fit(X, y)
# Hasil
print("Koefisien:", model.coef_)
print("Intersep:", model.intercept_)
print("MSE:", mean_squared_error(y, model.predict(X)))
```

Catatan Jika \lambda = 0, maka Ridge Regression sama seperti regresi linier biasa (tanpa regularisasi). Nilai \lambda dapat diatur menggunakan teknik validasi seperti cross-validation untuk mendapatkan hasil terbaik. Elastic Net Regression (Gabungan L1 dan L2) Elastic Net adalah metode regresi yang menggabungkan penalti dari Ridge (L2) dan LASSO (L1). Tujuannya adalah untuk memperoleh manfaat dari keduanya: ⋄ Seperti LASSO: dapat melakukan seleksi fitur (koefisien bisa nol)

4.5. Regresi dengan Regularisasi: Ridge, LASSO, dan Elastic Net Gambar 4.4. Perbedaan LASSO, Ridge dan Elastic Net ⋄ Seperti Ridge: stabil dalam situasi di mana fitur saling berkorelasi Gambar 4.4 menggambarkan perbedaan antara LASSO, Ridge dan Elastic Net. Fungsi Loss Fungsi loss yang diminimalkan: Loss = 1 n n i=1 (yi -ˆyi)2 + \lambda  \alpha p j=1 |wj| + (1 -\alpha) p j=1 w2 j   di mana: ⋄ \lambda mengatur seberapa kuat penalti diterapkan ⋄ \alpha mengatur rasio antara L1 dan L2: - \alpha = 1: sama seperti LASSO - \alpha = 0: sama seperti Ridge - 0 < \alpha < 1: kombinasi L1 dan L2 Kapan Menggunakan Elastic Net? ⋄ Saat jumlah fitur sangat banyak dan berkorelasi ⋄ Saat LASSO tidak stabil dan Ridge terlalu konservatif

```python
Contoh Implementasi dengan scikit-learn
from sklearn.linear_model import ElasticNet
```

| Metode | Karakteristik dan Kapan Digunakan |
| --- | --- |
| Ridge (L2) | Menyusutkan semua koefisien tetapi tidak membuatnya nol. Cocok jika semua fitur dianggap penting dan tidak ingin ada yang dihilangkan. Stabil terhadap multikoli- nearitas. |
| LASSO (L1) | Melakukan seleksi fitur dengan menyusutkan beberapa koefisien menjadi nol. Cocok saat hanya sedikit fitur yang dianggap penting (sparse model). Kurang stabil jika fitur sangat berkorelasi. |
| Elastic Net (L1 + L2) | Kombinasi terbaik dari Ridge dan LASSO. Cocok untuk data dengan banyak fitur yang saling berkorelasi. Dapat mengontrol keseimbangan antara penalti L1 dan L2. |

4.5. Regresi dengan Regularisasi: Ridge, LASSO, dan Elastic Net

```python
from sklearn.metrics import mean_squared_error
import numpy as np
# Data sama seperti sebelumnya
np.random.seed(0)
n = 100
X = np.random.randn(n, 3)
true_coef = np.array([3, -2, 1.5])
y = X @ true_coef + np.random.normal(0, 0.5, size=n)
# Elastic Net regression
model = ElasticNet(alpha=0.1, l1_ratio=0.5)
# l1_ratio = alpha dari formula
model.fit(X, y)
print("Koefisien:", model.coef_)
print("Intersep:", model.intercept_)
print("MSE:", mean_squared_error(y, model.predict(X)))
```

Perbandingan dan Kapan Menggunakan Ketiga metode regularisasi , Ridge, LASSO, dan Elastic Net , memiliki kekuatan dan kelemahan masing-masing. Pemilihan metode yang tepat bergantung pada karakteristik data dan tujuan analisis. Tabel 4.1. Perbandingan Ridge, LASSO, dan Elastic Net Ringkasan: ⋄ Gunakan Ridge jika Anda lebih ingin mengurangi varians dan mempertahankan semua fitur. ⋄ Gunakan LASSO jika Anda ingin menghasilkan model yang lebih sederhana dan otomatis melakukan seleksi fitur.

4.5. Regresi dengan Regularisasi: Ridge, LASSO, dan Elastic Net ⋄ Gunakan Elastic Net jika fitur sangat banyak dan saling berkorelasi , atau jika ingin menggabungkan kekuatan Ridge dan LASSO. Dalam praktiknya, pemilihan parameter \lambda dan \alpha dapat dilakukan melalui teknik validasi seperti cross-validation untuk mendapatkan hasil terbaik. Referensi dan Bahan Bacaan Lanjutan ⋄ Aurélien Géron. Hands-On Machine Learning with Scikit-Learn, Keras, and TensorFlow, O'Reilly Media, 2022. [Bab 2 tentang regresi linier]. ⋄ scikit-learn User Guide - Linear and Ridge Regression:

```python
https://scikit-learn.org/stable/modules/linear_model.html
```

⋄ Coursera - Machine Learning by Andrew Ng (Stanford):

```python
https://www.coursera.org/learn/machine-learning (Bagian awal membahas
```

regresi linier dan regresi logistik dengan penjelasan yang sangat visual) ⋄ Google ML Crash Course - Regression:

```python
https://developers.google.com/machine-learning/crash-course
```

⋄ Hastie, Tibshirani, Friedman. The Elements of Statistical Learning, 2nd edition, Springer, 2009.

```python
https://web.stanford.edu/~hastie/ElemStatLearn/
```
