---
moduleId: "modul-3"
chapterSlug: "03-multilayer-perceptron-dan-backpropagation"
chapterNumber: 3
title: "Multilayer Perceptron dan Backpropagation"
authors: "Tim Pembina IOAI Indonesia"
edition: "Juli 2025"
language: "id"
estimatedMinutes: 9
sourcePdfUrl: "https://ioai.toki.id/assets/modul/Modul_3_IOAI__Pengenalan_Deep_Learning.pdf"
---

# Bab 3: Multilayer Perceptron dan Backpropagation

## 3.1 Pendahuluan: Konsep Multilayer Perceptron (MLP)

Setelah mempelajari perceptron tunggal, kita menyadari bahwa ada batasan besar: ia hanya bisa menyelesaikan masalah yang linear separable. Untuk menangani masalah yang lebih kompleks, kita memerlukan jaringan dengan lebih dari satu lapisan. Inilah yang disebut Multilayer Perceptron (MLP). ⋄ MLP terdiri dari input layer, satu atau lebih hidden layer, dan output layer. ⋄ Setiap neuron dihubungkan penuh (fully connected) ke neuron di layer berikutnya. ⋄ MLP menggunakan fungsi aktivasi non-linear seperti sigmoid atau ReLU pada hidden layer. MLP memungkinkan pembelajaran dari relasi yang kompleks dan non-linear , misalnya fungsi XOR yang tidak dapat dipelajari oleh perceptron tunggal. Gambar 3.1 menunjukkan skema dasar arsitektur MLP. Seluruh proses prediksi dilakukan secara feedforward, yaitu propagasi data dari input menuju output melalui layer-layer tersembunyi. Namun, untuk melatih MLP, kita memerlukan algoritma pelatihan khusus yang disebut backpropagation, yang akan dibahas di bab selanjutnya.

## 3.2 Arsitektur dan Proses Feedforward

Untuk memahami cara kerja MLP, kita akan mempelajari contoh sederhana jaringan saraf dengan: ⋄ 2 neuron input ⋄ 1 hidden layer dengan 3 neuron (aktivasi sigmoid) ⋄ 1 neuron output (aktivasi sigmoid) Kita akan menggunakan notasi sebagai berikut: z(l) = W (l)a(l-1) + b(l), a(l) = \sigma

z(l)

Multilayer Perceptron dan Backpropagation Gambar 3.1. Struktur umum MLP

## 3.3 Struktur dan Alur MLP

Setiap neuron dalam suatu layer terhubung ke seluruh neuron di layer berikutnya (fully connected). Proses propagasi data dari input ke output disebut feedforward. Sebagai contoh, kita gunakan arsitektur MLP dengan struktur: ⋄ 2 input neuron (untuk fitur x1, x2) ⋄ 1 hidden layer dengan 3 neuron (pakai aktivasi sigmoid) ⋄ 1 output neuron (sigmoid juga, untuk klasifikasi biner) Langkah-langkah Feedforward:

1. Hitung output dari hidden layer: z(1) = XW (1) + b(1), a(1) = \sigma

z(1)

2. Hitung output dari layer akhir: z(2) = a(1)W (2) + b(2), a(2) = \sigma

z(2) dengan notasi:

Multilayer Perceptron dan Backpropagation ⋄ X: input berukuran (n, 2) ⋄ W (1): bobot input -\to hidden, ukuran (2, 3) ⋄ b(1): bias hidden, ukuran (1, 3) ⋄ W (2): bobot hidden -\to output, ukuran (3, 1) ⋄ b(2): bias output, ukuran (1, 1) ⋄ \sigma (\cdot ): fungsi sigmoid Proses ini disebut feedforward propagation. Contoh perhitungan manual (arsitektur 2-3-1): Misalkan: ⋄ Input:⃗x = " 0.5 0.8 # ⋄ Bobot dan bias untuk hidden layer (3 neuron): W (1) = " 0.2 -0.1 0.4 0.5 0.3 -0.2 # , b(1) = h 0.1 0.0 -0.1 i ⋄ Bobot dan bias untuk output layer (1 neuron): W (2) =   0.6 -0.4 0.8  , b(2) = 0.05 Langkah-langkah:

1. Hitung input ke hidden layer: z(1) =⃗x⊤W (1) + b(1) = h 0.5 0.8 i " 0.2 -0.1 0.4 0.5 0.3 -0.2 # + h 0.1 0.0 -0.1 i z(1) = h 0.5 (0.2) + 0.8 (0.5) + 0.1, 0.5 (-0.1) + 0.8 (0.3) + 0.0, 0.5 (0.4) + 0.8 (-0.2) -0.1 i z(1) = h 0.1 + 0.4 + 0.1, -0.05 + 0.24 + 0, 0.2 -0.16 -0.1 i = h 0.6, 0.19, -0.06 i

2. Terapkan fungsi aktivasi sigmoid: a(1) = \sigma

z(1) = h \sigma (0.6) , \sigma (0.19) , \sigma (-0.06) i \approx h 0.645, 0.547, 0.485 i

3. Hitung output: z(2) = a(1) \cdot W (2) + b(2) = h 0.645 0.547 0.485 i   0.6 -0.4 0.8  + 0.05 z(2) = (0.645) (0.6)+(0.547) (-0.4)+(0.485) (0.8)+0.05 \approx 0.387-0.219+0.388+0.05 = 0.606

Multilayer Perceptron dan Backpropagation Descent

4. Output akhir (setelah sigmoid): a(2) = \sigma (0.606) \approx 0.647 Implementasi Python: Proses feedforward di atas dapat diimplementasikan dalam kode Python sederhana sebagai berikut:

```python
import numpy as np
# Input vektor (2x1)
x = np.array([[0.5], [0.8]])
# Hidden layer: 3 neuron
W1 = np.array([[0.2, 0.4, -0.3],
[-0.5, 0.3, 0.6]])
# (2x3)
b1 = np.array([[0.1], [0.2], [0.05]])
# (3x1)
z1 = W1.T @ x + b1
# (3x1)
a1 = 1 / (1 + np.exp(-z1))
# sigmoid aktivasi (3x1)
# Output layer: 1 neuron
W2 = np.array([[0.7, -1.2, 0.5]])
# (1x3)
b2 = np.array([[0.05]])
# (1x1)
z2 = W2 @ a1 + b2
# (1x1)
a2 = 1 / (1 + np.exp(-z2))
# sigmoid akhir
print("Output prediksi:", a2)
```

## 3.4 Backpropagation dan Gradient Descent

Setelah kita memahami alur feedforward, sekarang kita bahas bagaimana jaringan saraf belajar dari data. Proses pembelajaran dilakukan dengan menyesuaikan bobot dan bias untuk meminimalkan kesalahan prediksi. Proses ini disebut training, dan algoritma utama yang digunakan adalah backpropagation. Apa itu Backpropagation? Backpropagation (propagasi mundur) adalah algoritma untuk menghitung turunan (gradien) dari fungsi kerugian terhadap bobot-bobot dalam jaringan saraf. Ini dilakukan dengan menggunakan aturan rantai (chain rule) dari kalkulus. Tujuan dari backpropagation adalah mengetahui: \partial L \partial w(l) ij yaitu perubahan loss L terhadap bobot w(l) ij di layer ke-l, antara neuron ke-i dan ke-j.

Descent Multilayer Perceptron dan Backpropagation Hubungan dengan Gradient Descent Backpropagation sendiri hanya menghitung gradien. Untuk benar-benar memperbarui bobot, kita gunakan metode gradient descent: w ←w -\eta \cdot \partial L \partial w b ←b -\eta \cdot \partial L \partial b dengan \eta adalah learning rate, yaitu seberapa besar perubahan yang kita lakukan pada setiap langkah. Langkah-langkah Backpropagation:

1. Forward pass: hitung output jaringan 2. Hitung error: selisih antara output dan label 3. Backward pass: gunakan chain rule untuk menghitung turunan 4. Update parameter: gunakan gradient descent Ilustrasi alur ini digambarkan dalam Gambar 3.2. Gambar 3.2. Alur umum proses feedforward dan backpropagation (sumber: analyticsvidhya.com) Fungsi Kerugian (Loss Function) Untuk menghitung seberapa buruk prediksi, digunakan fungsi kerugian. ⋄ Untuk regresi: Mean Squared Error (MSE) L = 1 n n i=1 (yi -ˆyi)2 ⋄ Untuk klasifikasi (output sigmoid): Binary Cross-Entropy L = -(y log (ˆy) + (1 -y) log (1 -ˆy))

Multilayer Perceptron dan Backpropagation Propagasi Turunan di Jaringan Misalkan a(l) adalah aktivasi pada layer l, dan z(l) adalah nilai inputnya: z(l) = W (l)a(l-1) + b(l), a(l) = f

z(l) Dengan rantai turunan: \partial L \partial W (l) = \delta(l) a(l-1)T \delta(l) =

W (l+1)T\delta(l+1) ◦f ' z(l) Untuk layer output: \delta(L) = \partial L \partial a(L) ◦f ' z(L) Di mana: - \delta(l) disebut error term untuk layer ke-l - ◦adalah operasi Hadamard (perkalian elemen per elemen)

## 3.5 Implementasi MLP untuk XOR

Berikut adalah implementasi sederhana jaringan 2-3-1 untuk mempelajari fungsi XOR. Kode ini menghitung forward dan backward pass secara manual tanpa library eksternal. Jika dijalankan, maka seharusnya kita akan mendapatkan akurasi sempurna (100%) untuk permasalahan XOR.

```python
import numpy as np
# Fungsi aktivasi sigmoid dan turunannya
def sigmoid(x):
    return 1 / (1 + np.exp(-x))
def sigmoid_deriv(x):
    s = sigmoid(x)
    return s * (1 - s)
# Data latih XOR
X = np.array([[0,0],[0,1],[1,0],[1,1]])
Y = np.array([[0],[1],[1],[0]])
# Inisialisasi bobot dan bias
np.random.seed(42)
w1 = np.random.randn(2, 3)
# 2 input \to 3 hidden
b1 = np.zeros((1, 3))
w2 = np.random.randn(3, 1)
# 3 hidden \to 1 output
b2 = np.zeros((1, 1))
# Proses pelatihan dengan backpropagation
lr = 0.1
```

```python
for epoch in range(10000):
    # Feedforward
    z1 = X @ w1 + b1
    a1 = sigmoid(z1)
    z2 = a1 @ w2 + b2
    a2 = sigmoid(z2)
    # Backpropagation
    error = a2 - Y
    d_z2 = error * sigmoid_deriv(z2)
    d_w2 = a1.T @ d_z2
    d_b2 = np.sum(d_z2, axis=0, keepdims=True)
    d_a1 = d_z2 @ w2.T
    d_z1 = d_a1 * sigmoid_deriv(z1)
    d_w1 = X.T @ d_z1
    d_b1 = np.sum(d_z1, axis=0, keepdims=True)
    # Update bobot dan bias
    w1 -= lr * d_w1
    b1 -= lr * d_b1
    w2 -= lr * d_w2
    b2 -= lr * d_b2
    # Cetak loss tiap 2000 epoch
    if epoch % 2000 == 0:
        loss = np.mean((a2 - Y)**2)
        print(f"Epoch {epoch}, Loss: {loss:.4f}")
        # Evaluasi akhir
        z1 = X @ w1 + b1
        a1 = sigmoid(z1)
        z2 = a1 @ w2 + b2
        a2 = sigmoid(z2)
        print("\nPrediksi akhir (dibulatkan):")
        print(a2.round().astype(int).ravel())
        print("Label asli:")
        print(Y.ravel())
        akurasi = np.mean((a2.round().astype(int).ravel()) == Y.ravel())
        print(f"Akurasi akhir: {akurasi:.2f}")
```

```python
scikit-learn
```

## 3.6 Implementasi MLP dengan scikit-learn

Selain membangun MLP dari awal secara manual, kita juga bisa menggunakan pustaka

Python seperti scikit-learn untuk membangun dan melatih model MLP dengan lebih


mudah dan efisien. Dalam contoh ini, kita akan menggunakan dataset Iris, yang merupakan dataset klasik untuk klasifikasi tiga kelas berdasarkan panjang dan lebar sepal dan petal bunga Iris. Contoh: Klasifikasi Dataset Iris dengan MLP

```python
from sklearn.datasets import load_iris
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.neural_network import MLPClassifier
from sklearn.metrics import classification_report, confusion_matrix
# Load dataset
iris = load_iris()
X = iris.data
y = iris.target
# Bagi data menjadi data latih dan uji
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.3, random_state=42)
# Normalisasi fitur
scaler = StandardScaler()
X_train = scaler.fit_transform(X_train)
X_test = scaler.transform(X_test)
# Bangun dan latih model MLP
mlp = MLPClassifier(hidden_layer_sizes=(10,), activation='relu',
    solver='adam', max_iter=1000, random_state=42)
mlp.fit(X_train, y_train)
# Evaluasi model
y_pred = mlp.predict(X_test)
print("Confusion Matrix:")
print(confusion_matrix(y_test, y_pred))
print("\nClassification Report:")
print(classification_report(y_test, y_pred))
```

Penjelasan:

```python
scikit-learn
```

Multilayer Perceptron dan Backpropagation ⋄

hidden_layer_sizes=(10,) artinya ada 1 hidden layer dengan 10 neuron.


⋄

`activation='relu'` menggunakan fungsi aktivasi ReLU.

⋄

solver='adam' adalah algoritma optimasi yang digunakan untuk backpropagation.


⋄

Data diproses dengan StandardScaler agar fitur-fitur memiliki skala yang seim-


bang. Output: Program ini akan menampilkan matriks kebingungan dan metrik evaluasi seperti akurasi, precision, recall, dan F1-score untuk masing-masing kelas pada data Iris. Catatan Walaupun implementasi ini sangat singkat dan efisien, penting untuk tetap memahami prinsip dasar feedforward, aktivasi, dan backpropagation seperti yang telah dibahas sebelumnya. Dengan pemahaman tersebut, kita dapat lebih bijak memilih arsitektur, fungsi aktivasi, serta algoritme pelatihan yang tepat. Penutup MLP membuka jalan bagi jaringan saraf dalam yang lebih kompleks. Namun, untuk bisa benar-benar melatih jaringan besar, kita butuh strategi yang efisien dan stabil , seperti fungsi aktivasi yang tepat, normalisasi, optimisasi yang lebih baik (misalnya Adam), dan arsitektur lanjutan yang akan dibahas di bab-bab berikutnya.
