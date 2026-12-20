---
moduleId: "modul-2"
chapterSlug: "03-klasifikasi"
chapterNumber: 3
title: "Klasifikasi"
authors: "Tim Pembina IOAI Indonesia"
edition: "Juli 2025"
language: "id"
estimatedMinutes: 16
sourcePdfUrl: "https://ioai.toki.id/assets/modul/Modul_2_IOAI__Pengenalan_Machine_Learning__ML_.pdf"
---

# Bab 3: Klasifikasi

| Kolom | Pred Positif | Pred Negatif |
| --- | --- | --- |
| Aktual Positif Aktual Negatif | TP (True Positive) FP (False Positive) | FN (False Negative) TN (True Negative) |

## 3.1 Pengantar Klasifikasi

Klasifikasi adalah salah satu tugas utama dalam machine learning, di mana tujuan model adalah memetakan suatu input ke salah satu dari sekumpulan kategori atau kelas yang telah ditentukan sebelumnya. Ini termasuk dalam kelompok supervised learning, karena pelatihan dilakukan dengan contoh data yang telah diberi label kelas. Contoh Klasifikasi: ⋄ Memprediksi apakah email adalah spam atau bukan spam. ⋄ Mengklasifikasikan gambar sebagai kucing, anjing, atau burung. ⋄ Menentukan apakah seorang pasien memiliki penyakit tertentu berdasarkan hasil laboratorium. Model klasifikasi belajar dari data latih yang telah diberi label, dan kemudian digunakan untuk memprediksi kelas dari data baru yang belum diketahui labelnya.

## 3.2 Metrik Evaluasi Klasifikasi

Untuk mengetahui seberapa baik suatu model klasifikasi bekerja, kita memerlukan metrik evaluasi. Beberapa metrik yang umum digunakan antara lain: 3.2.1 1. Confusion Matrix Confusion matrix adalah tabel yang menunjukkan jumlah prediksi yang benar dan salah untuk masing-masing kelas. Ini merupakan dasar dari banyak metrik evaluasi seperti akurasi, precision, recall, dan F1-score. a. Kasus Dua Kelas (Biner) Untuk kasus klasifikasi dua kelas, confusion matrix berbentuk tabel 2\times 2 sebagai berikut: Keterangan:

| Kolom | Pred A | Pred B | Pred C |
| --- | --- | --- | --- |
| Aktual A Aktual B Aktual C | 20 3 0 | 2 15 2 | 1 4 19 |

⋄ TP: Prediksi positif dan benar ⋄ TN: Prediksi negatif dan benar ⋄ FP: Prediksi positif tapi salah ⋄ FN: Prediksi negatif tapi salah b. Kasus Multi-Kelas Untuk klasifikasi dengan lebih dari dua kelas (multi-kelas), confusion matrix berbentuk tabel n \times n, di mana n adalah jumlah kelas. Setiap baris menunjukkan kelas aktual, dan setiap kolom menunjukkan kelas yang diprediksi.

Contoh untuk tiga kelas (A, B, C):


Diagonal utama (kiri atas ke kanan bawah) menunjukkan jumlah prediksi yang benar, sedangkan nilai-nilai di luar diagonal menunjukkan kesalahan klasifikasi. 3.2.2 2. Akurasi (Accuracy) Akurasi adalah persentase prediksi yang benar dari keseluruhan prediksi: Akurasi = Jumlah prediksi benar Total data Kelemahan: Akurasi bisa menipu pada data yang tidak seimbang. Misalnya, jika 95% data termasuk kelas A, maka model yang selalu memprediksi A akan mendapat akurasi 95%, walaupun sebenarnya tidak berguna. 3.2.3 3. Precision, Recall, dan F1-score (untuk klasifikasi biner) Untuk kasus dua kelas (positif dan negatif), kita gunakan: ⋄ Precision: Proporsi prediksi positif yang benar. Precision = TP TP + FP ⋄ Recall: Proporsi kasus positif yang berhasil ditemukan oleh model. Recall = TP TP + FN ⋄ F1-score: Rata-rata harmonis dari Precision dan Recall. F1 = 2 \times Precision \times Recall Precision + Recall

> **Catatan:** ⋄ TP = True Positive ⋄ FP = False Positive ⋄ FN = False Negative ⋄ TN = True Negative Contoh Evaluasi Model di Python

```python
from sklearn.metrics import confusion_matrix, accuracy_score
from sklearn.metrics import precision_score, recall_score, f1_score
y_true = [1, 0, 1, 1, 0, 1]
y_pred = [1, 0, 1, 0, 0, 1]
print("Confusion Matrix:\n", confusion_matrix(y_true, y_pred))
print("Akurasi:", accuracy_score(y_true, y_pred))
print("Precision:", precision_score(y_true, y_pred))
print("Recall:", recall_score(y_true, y_pred))
print("F1 Score:", f1_score(y_true, y_pred))
```

Kesimpulan Metrik evaluasi sangat penting untuk menilai performa model klasifikasi. Akurasi saja tidak selalu cukup, terutama jika data tidak seimbang. Oleh karena itu, precision, recall, dan F1-score digunakan untuk memberi gambaran yang lebih komprehensif.

## 3.3 Regresi Logistik

Motivasi Regresi logistik adalah model klasifikasi biner yang digunakan untuk memprediksi probabilitas suatu kejadian (kelas 1 atau 0). Meskipun namanya mengandung kata "regresi", model ini termasuk dalam metode klasifikasi karena hasil akhirnya adalah prediksi kelas, bukan nilai kontinu. Contoh: Menentukan apakah seorang siswa akan lulus ujian (1) atau tidak (0) berdasarkan jumlah jam belajar. Fungsi Aktivasi Sigmoid Untuk mengubah hasil linear menjadi nilai probabilitas, digunakan fungsi sigmoid, yaitu: \sigma (z) = 1 + e-z Gambar 3.1 menunjukkan plot fungsi sigmoid.

Gambar 3.1. Fungsi sigmoid Jika model memiliki parameter w dan input x, maka: ˆy = \sigma

w⊤x + b

Nilai ˆy berada di antara 0 dan 1, dan dapat diinterpretasikan sebagai probabilitas bahwa label kelas adalah 1. Fungsi Kerugian (Loss): Binary Cross Entropy Model dilatih untuk meminimalkan fungsi kerugian (loss) berikut: L (y, ˆy) = -[y log (ˆy) + (1 -y) log (1 -ˆy)] Total loss untuk seluruh data (misalnya n data) adalah: J (w, b) = 1 n n i=1 L

y(i), ˆy(i) Gradient Descent untuk Regresi Logistik Agar model belajar parameter w dan b, kita gunakan metode gradient descent. Turunan dari fungsi loss terhadap parameter dihitung sebagai: \partial J \partial wj = 1 n n i=1

ˆy(i) -y(i) x(i) j \partial J \partial b = 1 n n i=1

ˆy(i) -y(i) Lalu dilakukan update parameter:

wj := wj -\eta \cdot \partial J \partial wj dan b := b -\eta \cdot \partial J \partial b di mana \eta adalah learning rate. Implementasi Regresi Logistik Manual dengan Python

```python
import numpy as np
# Fungsi sigmoid
def sigmoid(z):
    return 1 / (1 + np.exp(-z))
# Fungsi loss binary cross-entropy
def compute_loss(y, y_hat):
    eps = 1e-15
    # Untuk mencegah log(0)
    y_hat = np.clip(y_hat, eps, 1 - eps)
    return -np.mean(y * np.log(y_hat) + (1 - y) * np.log(1 - y_hat))
# Fungsi training regresi logistik
def train_logistic(X, y, lr=0.1, epochs=1000):
    n_samples, n_features = X.shape
    w = np.zeros(n_features)
    b = 0
    for i in range(epochs):
        z = np.dot(X, w) + b
        y_hat = sigmoid(z)
        # Gradien
        dw = (1 / n_samples) * np.dot(X.T, (y_hat - y))
        db = (1 / n_samples) * np.sum(y_hat - y)
        # Update
        w -= lr * dw
        b -= lr * db
        if i % 100 == 0:
            print(f"Epoch {i}, Loss: {compute_loss(y, y_hat):.4f}")
            return w, b
# Prediksi
def predict(X, w, b):
    probs = sigmoid(np.dot(X, w) + b)
    return (probs >= 0.5).astype(int)

    # Contoh data sederhana
    X = np.array([[1], [2], [3], [4], [5]])
    y = np.array([0, 0, 0, 1, 1])
    # threshold di antara 3 dan 4
    # Training
    w, b = train_logistic(X, y, lr=0.1, epochs=1000)
    # Prediksi
    print("Prediksi:", predict(X, w, b))
```

Interpretasi Model ini belajar dari data bahwa semakin besar nilai input, semakin besar probabilitas masuk ke kelas 1. Contoh di atas sangat sederhana, namun cukup menunjukkan bagaimana regresi logistik bekerja.

Implementasi Menggunakan scikit-learn


Selain membuat sendiri model regresi logistik dari awal, kita juga dapat menggunakan

pustaka scikit-learn yang menyediakan fungsi siap pakai.


Hal ini sangat berguna untuk proyek nyata dan skala data yang lebih besar.

```python
from sklearn.linear_model import LogisticRegression
# Contoh data
X = [[1], [2], [3], [4], [5]]
y = [0, 0, 0, 1, 1]
# Buat model dan latih
model = LogisticRegression()
model.fit(X, y)
# Prediksi
print("Prediksi:", model.predict(X))
print("Probabilitas:", model.predict_proba(X))
```

Penjelasan Fungsi: ⋄

fit(X, y) digunakan untuk melatih model


⋄

predict(X) menghasilkan prediksi kelas (0 atau 1)


⋄

predict_proba(X) menghasilkan probabilitas untuk masing-masing kelas


Model dari scikit-learn ini secara internal menggunakan optimisasi (biasanya va-

rian dari gradient descent) untuk mencari parameter terbaik. Meskipun penggunaannya lebih singkat, pemahaman konsep di baliknya tetap sangat penting , dan itu telah kita bangun melalui implementasi manual sebelumnya.

## 3.4 K-Nearest Neighbors (KNN)

Konsep Dasar K-Nearest Neighbors (KNN) adalah algoritma klasifikasi yang sangat intuitif dan sederhana. Ketika diberikan sebuah data baru yang belum diketahui kelasnya, KNN akan mencari k tetangga terdekat dari data latih (training data) dan melakukan voting untuk menentukan kelas mana yang paling umum di antara tetangga tersebut. Gambar 3.2 mengilustrasikan algoritme KNN. Prinsip dasar: "Dekat = mirip". Gambar 3.2. Ilustrasi algoritme KNN Langkah-langkah Algoritma KNN

1. Hitung jarak antara data uji dan seluruh data latih.

2. Ambil k data tetangga terdekat (jarak terkecil).

3. Lihat label dari tetangga-tetangga tersebut.

4. Tentukan kelas terbanyak (mayoritas) sebagai prediksi. Fungsi Jarak Biasanya digunakan: Jarak Euclidean = q (x1 -x2)2 + (y1 -y2)2 + . . . Untuk data berdimensi tinggi, bisa juga menggunakan Manhattan distance atau cosine similarity, tergantung konteks. Contoh Manual KNN dengan Python

```python
import numpy as np

from collections import Counter
# Fungsi jarak Euclidean
def euclidean(a, b):
    return np.sqrt(np.sum((a - b) **2))
# Algoritma KNN manual
def knn_predict(X_train, y_train, x_test, k=3):
    distances = []
    # Hitung jarak dari x_test ke seluruh data latih
    for i in range(len(X_train)):
        dist = euclidean(x_test, X_train[i])
        distances.append((dist, y_train[i]))
        # Urutkan berdasarkan jarak
        distances.sort(key=lambda tup: tup[0])
        # Ambil k tetangga terdekat
        k_neighbors = distances[:k]
        labels = [label for (_, label) in k_neighbors]
        # Voting
        majority = Counter(labels).most_common(1)[0][0]
        return majority
# Contoh data 2D
X_train = np.array([[1, 2], [2, 3], [3, 1], [6, 5], [7, 7]])
y_train = np.array([0, 0, 0, 1, 1])
# Prediksi titik baru
x_test = np.array([5, 5])
pred = knn_predict(X_train, y_train, x_test, k=3)
print("Prediksi kelas:", pred)
```

Kelebihan dan Kekurangan Kelebihan: ⋄ Sederhana dan mudah diimplementasikan ⋄ Tidak memerlukan pelatihan model (lazy learner) Kekurangan: ⋄ Waktu prediksi bisa lambat untuk dataset besar ⋄ Sangat bergantung pada skala fitur (fitur harus dinormalisasi)

⋄ Sensitif terhadap nilai k dan outlier Normalisasi Data Karena KNN menggunakan jarak antar titik, penting untuk menormalisasi fitur ke dalam skala yang sebanding. Jika tidak, fitur dengan skala besar bisa mendominasi perhitungan jarak. Contoh normalisasi:

```python
from sklearn.preprocessing import StandardScaler
scaler = StandardScaler()
X_train_scaled = scaler.fit_transform(X_train)
x_test_scaled = scaler.transform([x_test])
# Implementasi dengan scikit-learn
from sklearn.neighbors import KNeighborsClassifier
model = KNeighborsClassifier(n_neighbors=3)
model.fit(X_train, y_train)
print("Prediksi:", model.predict([x_test]))
```

## 3.5 Support Vector Machine (SVM)

Konsep Dasar Support Vector Machine (SVM) adalah salah satu metode klasifikasi yang sangat kuat dan banyak digunakan. Tujuan utamanya adalah mencari garis atau bidang pemisah (hyperplane) yang tidak hanya memisahkan dua kelas, tetapi juga memberikan margin terbesar antara titik-titik dari dua kelas tersebut.

Semakin lebar margin antara dua kelas, semakin baik generalisasi model terhadap data baru. Fungsi Keputusan SVM SVM membentuk model dalam bentuk fungsi keputusan linear: f (x) = w⊤x + b Di mana: ⋄ x adalah vektor fitur (misalnya ukuran bunga) ⋄ w adalah vektor bobot ⋄ b adalah bias (intersep) Prediksi kelas dilakukan berdasarkan tanda dari f (x): ˆy =    +1 jika f (x) \ge 0 -1 jika f (x) < 0 Tujuan Optimasi SVM: Margin Maksimal SVM berusaha mencari parameter w dan b yang memaksimalkan margin, yaitu jarak antara hyperplane dan titik terdekat dari masing-masing kelas. Formulasi Hard Margin (data tanpa noise): min w,b 2∥w∥2 dengan syarat: y(i) w⊤x(i) + b

\ge 1

Formulasi Soft Margin (realita: data mengandung noise): Untuk mengakomodasi kesalahan klasifikasi, diperkenalkan variabel ξi dan penalti C: min w,b,ξ 2∥w∥2 + C n i=1 ξi dengan y(i) w⊤x(i) + b

\ge 1 -ξi ⋄ ξi adalah toleransi kesalahan pada data ke-i ⋄ C adalah parameter yang mengontrol keseimbangan antara margin besar dan jumlah kesalahan. Masalah dengan Data Non-Linier Jika data tidak bisa dipisahkan dengan garis lurus di ruang asli (misalnya berbentuk melingkar), SVM linear tidak akan cukup. Untuk itu, digunakan pendekatan kernel. Kernel Trick Kernel adalah fungsi yang secara implisit memetakan data ke ruang berdimensi lebih tinggi tanpa perlu menghitung koordinat baru secara eksplisit. Beberapa jenis kernel: ⋄ Linear: K (x, x') = x⊤x' ⋄ Polynomial: K (x, x') =

x⊤x' + c d ⋄ Radial Basis Function (RBF) / Gaussian: K (x, x') = exp

() -\gamma∥x -x'∥2 ⋄ Sigmoid: K (x, x') = tanh

\alphax⊤x' + c

Dengan kernel, SVM bisa memisahkan data yang non-linier dengan efektif. Implementasi SVM pada Dataset Iris (Python)

Kita akan menggunakan dataset iris yang tersedia di scikit-learn. Kita akan klasi-

fikasikan dua kelas bunga: versicolor dan virginica, berdasarkan dua fitur: panjang


dan lebar kelopak.

```python
import numpy as np
import matplotlib.pyplot as plt
from sklearn import svm, datasets
from sklearn.datasets import load_iris
from sklearn.model_selection import train_test_split

# Load data
iris = load_iris()
X = iris.data[50:, 2:4]
# hanya versicolor & virginica, fitur ke-3 dan 4
y = iris.target[50:] - 1
# label: 0 dan 1
# Bagi data
X_train, X_test, y_train, y_test = train_test_split(X, y, random_state=42)
# Model SVM dengan kernel RBF
model = svm.SVC(kernel='rbf', C=1.0, gamma=0.5)
model.fit(X_train, y_train)
# Prediksi
print("Akurasi:", model.score(X_test, y_test))
# Visualisasi
h = .02
x_min, x_max = X[:, 0].min() - 1, X[:, 0].max() + 1
y_min, y_max = X[:, 1].min() - 1, X[:, 1].max() + 1
xx, yy = np.meshgrid(np.arange(x_min, x_max, h),
np.arange(y_min, y_max, h))
Z = model.predict(np.c_[xx.ravel(), yy.ravel()])
Z = Z.reshape(xx.shape)
plt.contourf(xx, yy, Z, cmap=plt.cm.coolwarm, alpha=0.8)
plt.scatter(X[:, 0], X[:, 1], c=y, cmap=plt.cm.coolwarm, edgecolors='k')
plt.xlabel('Panjang Kelopak')
plt.ylabel('Lebar Kelopak')
plt.title('SVM dengan Kernel RBF')
plt.show()
```

Kesimpulan SVM adalah algoritma klasifikasi yang sangat kuat, terutama saat data memiliki batas yang jelas atau bentuk non-linier. Pemahaman konsep margin, penalti kesalahan, dan penggunaan kernel sangat penting untuk menerapkan SVM dengan benar.

## 3.6 Decision Tree dan Random Forest

Pohon Keputusan (Decision Tree) Decision Tree adalah metode klasifikasi yang menyerupai proses pengambilan keputusan manusia. Data dibagi berdasarkan fitur yang paling "informatif", membentuk struktur seperti pohon, dengan:

⋄ Node internal: fitur yang digunakan untuk memisahkan data ⋄ Cabang: hasil dari pengujian kondisi ⋄ Leaf node (daun): prediksi kelas akhir Contoh Sederhana Misalnya, kita ingin memprediksi apakah seseorang membeli es krim atau coklat berdasarkan suhu: ⋄ Jika suhu > 30◦C, maka beli es krim ⋄ Jika tidak, maka beli coklat Sebelum teori machine learning berkembang, pohon keputusan biasanya dibuat secara manual dengan menggunakan berbagai pertimbangan dan pengetahuan dari domain permasalahan. Contoh pohon keputusan yang dibuat secara manual dapat dilihat di bawah ini.

Kriteria Pemisahan (Splitting) Pohon memutuskan pemisahan data berdasarkan seberapa "murni" (homogen) suatu subset. Ukuran umum: ⋄ Entropy: H (S) = k i=1 pi log2 pi ⋄ Gini Index: G (S) = 1 k i=1 p2 i Semakin rendah nilai entropy atau Gini, semakin baik pemisahan data. Overfitting dan Pruning Pohon yang terlalu dalam bisa overfit , terlalu cocok dengan data latih. Solusi: ⋄ Pruning: memotong cabang pohon yang terlalu spesifik ⋄ Maksimum depth: membatasi kedalaman pohon ⋄ Minimum samples per leaf: membatasi jumlah data minimum untuk membuat cabang baru Random Forest (RF) Random Forest adalah algoritma ensemble learning yang menggabungkan banyak Decision Tree untuk membuat model yang lebih kuat dan stabil. Alih-alih hanya membuat satu pohon, RF membentuk ratusan bahkan ribuan pohon kecil, kemudian menggabungkan hasilnya. Intuisi: Kebun Keputusan (Forest of Trees) Jika satu pohon bisa salah (karena terlalu dalam atau overfit), maka membuat banyak pohon dari potongan data berbeda dan mengambil keputusan mayoritas akan menghasilkan prediksi yang lebih stabil. Bagging: Bootstrap Aggregation Bagging adalah teknik utama yang digunakan dalam Random Forest. Prosesnya: ⋄ Dari dataset asli (misalnya 150 data), dibuat n dataset baru dengan pengambilan acak dengan pengembalian (bootstrap sampling). ⋄ Untuk setiap dataset bootstrap, dibuat satu Decision Tree. ⋄ Ketika memprediksi data baru, semua pohon memberi suara (voting), dan hasil akhirnya adalah mayoritas.

Pengacakan Fitur (Feature Randomness) Untuk mencegah semua pohon menjadi serupa, Random Forest juga melakukan pengacakan fitur saat membentuk pohon: ⋄ Pada setiap node, hanya subset kecil dari fitur yang dipertimbangkan untuk pemisahan terbaik. ⋄ Ini menghasilkan variasi antarpohon, sehingga meningkatkan keragaman model dan mengurangi korelasi antar pohon. Prediksi dan Voting ⋄ Untuk klasifikasi: hasil akhir adalah voting mayoritas dari semua pohon. ⋄ Untuk regresi: hasil akhir adalah rata-rata dari semua prediksi pohon. Mengapa Random Forest Lebih Baik? Masalah pada Decision Tree: ⋄ Mudah overfitting ⋄ Terlalu sensitif terhadap perubahan kecil pada data Keunggulan Random Forest: ⋄ Lebih akurat dan stabil ⋄ Mengurangi overfitting ⋄ Dapat menangani data besar dan fitur yang banyak ⋄ Tidak perlu normalisasi data ⋄ Bisa digunakan untuk klasifikasi dan regresi Kelebihan dan Kekurangan Random Forest Kelebihan: ⋄ Robust terhadap overfitting ⋄ Tidak terlalu sensitif terhadap outlier atau noise ⋄ Dapat menangani missing values (secara terbatas) ⋄

Secara default memiliki fitur feature importance untuk interpretasi


Kekurangan: ⋄ Lebih lambat dibanding pohon tunggal ⋄ Lebih sulit diinterpretasi (karena banyak pohon) ⋄ Membutuhkan memori lebih besar

Feature Importance Random Forest dapat digunakan untuk mengetahui fitur mana yang paling penting dalam prediksi. Implementasi di Python (Dataset Iris)

```python
from sklearn.datasets import load_iris
from sklearn.tree import DecisionTreeClassifier
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
# Load data
iris = load_iris()
X, y = iris.data, iris.target
# Split data
X_train, X_test, y_train, y_test = train_test_split(X, y, random_state=0)
# Decision Tree
tree_model = DecisionTreeClassifier(max_depth=3)
tree_model.fit(X_train, y_train)
print("Akurasi Decision Tree:", tree_model.score(X_test, y_test))
# Random Forest
rf_model = RandomForestClassifier(n_estimators=100)
rf_model.fit(X_train, y_train)
print("Akurasi Random Forest:", rf_model.score(X_test, y_test))
```

Visualisasi Decision Tree

```python
from sklearn.tree import plot_tree
import matplotlib.pyplot as plt
plt.figure(figsize=(10,6))
plot_tree(tree_model, filled=True, feature_names=iris.feature_names,
class_names=iris.target_names)
plt.title("Visualisasi Pohon Keputusan")
plt.show()
import pandas as pd
import matplotlib.pyplot as plt
# Ambil pentingnya fitur
importances = rf_model.feature_importances_
feature_names = iris.feature_names
# Plot
```

| Kelas Sebenarnya | Prediksi | Hasil |
| --- | --- | --- |
| tidak kanker tidak kanker tidak kanker kanker | tidak kanker tidak kanker tidak kanker tidak kanker | benar benar benar salah fatal! |

```python
pd.Series(importances, index=feature_names).sort_values().plot(kind='barh')
plt.title("Feature Importance dari Random Forest")
plt.show()
```

Catatan Tambahan ⋄ Decision Tree mudah diinterpretasi dan cocok untuk eksplorasi awal. ⋄ Random Forest lebih kuat untuk akurasi, tetapi lebih sulit dipahami. ⋄ Keduanya bisa digunakan untuk klasifikasi maupun regresi. Catatan Penting: Ketidakseimbangan Data (Data Imbalance) Dalam tugas klasifikasi, terkadang data memiliki distribusi kelas yang sangat tidak se-

imbang. Misalnya, dalam dataset deteksi kanker, 95% data bisa merupakan kasus tidak
kanker, dan hanya 5% sisanya adalah kanker. Ini disebut sebagai data imbalance.


⋄ Jika kita melatih model pada data seperti ini dan hanya mengejar akurasi, maka

model bisa saja hanya menebak kelas mayoritas (tidak kanker) dan tetap menda-


patkan akurasi 95%. ⋄

Namun, model tersebut sama sekali tidak berguna dalam menemukan kasus kanker


yang sebenarnya sangat penting. Contoh: Solusi untuk Menghadapi Data Imbalance: ⋄ Gunakan metrik yang lebih tepat seperti Precision, Recall, dan F1-Score daripada hanya akurasi. ⋄

Gunakan class_weight='balanced' saat melatih model (misalnya pada Logistic


Regression atau SVM). ⋄ Lakukan oversampling kelas minoritas atau undersampling kelas mayoritas. Data imbalance sangat penting diperhatikan, terutama dalam aplikasi dunia nyata dan dalam soal-soal kompetisi seperti IOAI. Mengabaikan hal ini dapat menyebabkan model gagal pada kasus yang justru paling penting. Referensi dan Bahan Bacaan Lanjutan ⋄ Aurélien Géron. Hands-On Machine Learning with Scikit-Learn, Keras, and TensorFlow. O'Reilly Media, 3rd Edition, 2022. [Bab 3 dan 4 membahas klasifikasi

dan metrik evaluasi]. ⋄ Google Developers Machine Learning Crash Course:

https://developers.google.com/machine-learning/crash-course/classification/

```python
video-lecture
```

⋄ Scikit-learn documentation: Classification Overview

https://scikit-learn.org/stable/supervised_learning.html#supervised-learning


⋄ Hastie, Tibshirani, Friedman. The Elements of Statistical Learning, 2nd edition, Springer, 2009.

https://web.stanford.edu/~hastie/ElemStatLearn/
