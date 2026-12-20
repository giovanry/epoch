---
moduleId: "modul-1"
chapterSlug: "02-dasar-dasar-matematika"
chapterNumber: 2
title: "Dasar-Dasar Matematika"
authors: "Tim Pembina IOAI Indonesia"
edition: "Juli 2025"
language: "id"
estimatedMinutes: 14
sourcePdfUrl: "https://ioai.toki.id/assets/modul/Modul_1_IOAI__Materi_Dasar.pdf"
---

# Bab 2: Dasar-Dasar Matematika

## 2.1 Pendahuluan

Machine learning dibangun di atas fondasi matematis yang kuat, terutama dari dua cabang utama yaitu aljabar linear dan kalkulus (turunan). Untuk memahami cara kerja model-model pembelajaran mesin, baik dalam merancang algoritma, menghitung gradien, maupun merepresentasikan data, pemahaman yang baik terhadap kedua bidang ini sangat penting.

Bab ini memberikan landasan konseptual yang dibutuhkan untuk memahami dan menerapkan machine learning secara mendalam. Kita akan mulai dengan aljabar linear, dilanjutkan dengan konsep turunan dalam kalkulus dan dasar teori optimasi dengan gradient descent.

## 2.2 Aljabar Linear

Aljabar linear adalah bahasa universal untuk merepresentasikan dan memanipulasi data dalam machine learning. Data dalam dunia nyata, baik gambar, teks, maupun sinyal, dapat direpresentasikan sebagai vektor atau matriks. Operasi-operasi seperti rotasi, proyeksi, dan transformasi ruang data semuanya menggunakan prinsip-prinsip aljabar linear.

### 2.2.1 Skalar, Vektor, dan Matriks

- **Skalar** adalah bilangan tunggal yang merepresentasikan satu nilai. Misalnya, $\text{suhu} = 37^\circ\text{C}$ adalah skalar.
- **Vektor** adalah susunan beberapa bilangan (skalar) dalam satu baris atau kolom yang merepresentasikan data berdimensi satu, seperti kecepatan dalam ruang 3D:

$$\mathbf{v} = \begin{bmatrix} 3 \\ -2 \\ 5 \end{bmatrix}$$

- **Matriks** adalah kumpulan bilangan yang disusun dalam baris dan kolom untuk menyimpan data berdimensi dua atau transformasi linear. Contoh matriks $2 \times 3$:

$$\mathbf{A} = \begin{bmatrix} 1 & 2 & 3 \\ 4 & 5 & 6 \end{bmatrix}$$

Matriks juga digunakan untuk mewakili dataset, di mana setiap baris merepresentasikan satu sampel dan setiap kolom merepresentasikan satu fitur.

### 2.2.2 Operasi Matriks

Beberapa operasi dasar aljabar linear yang paling sering muncul dalam pemodelan machine learning adalah sebagai berikut.

1. **Penjumlahan Matriks:** Dua matriks $\mathbf{A}$ dan $\mathbf{B}$ dapat dijumlahkan jika memiliki dimensi yang sama, dengan menjumlahkan elemen-elemen yang bersesuaian:

$$\mathbf{A} = \begin{bmatrix} 1 & 2 \\ 3 & 4 \end{bmatrix}, \quad \mathbf{B} = \begin{bmatrix} 5 & 6 \\ 7 & 8 \end{bmatrix}, \quad \mathbf{A} + \mathbf{B} = \begin{bmatrix} 6 & 8 \\ 10 & 12 \end{bmatrix}$$

2. **Perkalian Matriks dengan Skalar:** Setiap elemen matriks dikalikan dengan satu bilangan tetap $k$:

$$\mathbf{C} = \begin{bmatrix} 1 & -2 \\ 3 & 0 \end{bmatrix}, \quad k = 3 \implies k \cdot \mathbf{C} = \begin{bmatrix} 3 & -6 \\ 9 & 0 \end{bmatrix}$$

3. **Perkalian Matriks:** Hasil $\mathbf{A}\mathbf{B}$ terdefinisi jika jumlah kolom $\mathbf{A}$ sama dengan jumlah baris $\mathbf{B}$. Jika $\mathbf{A} \in \mathbb{R}^{m \times n}$ dan $\mathbf{B} \in \mathbb{R}^{n \times p}$, maka $\mathbf{A}\mathbf{B} \in \mathbb{R}^{m \times p}$:

$$\mathbf{A} = \begin{bmatrix} 1 & 2 \\ 3 & 4 \end{bmatrix}, \quad \mathbf{B} = \begin{bmatrix} 5 & 6 \\ 7 & 8 \end{bmatrix}$$

$$\mathbf{A}\mathbf{B} = \begin{bmatrix} 1\cdot 5 + 2\cdot 7 & 1\cdot 6 + 2\cdot 8 \\ 3\cdot 5 + 4\cdot 7 & 3\cdot 6 + 4\cdot 8 \end{bmatrix} = \begin{bmatrix} 19 & 22 \\ 43 & 50 \end{bmatrix}$$

4. **Transpose Matriks:** Menukar baris menjadi kolom dan sebaliknya. Transpose sering dipakai dalam persamaan normal dan perhitungan gradien:

$$\mathbf{A} = \begin{bmatrix} 1 & 2 & 3 \\ 4 & 5 & 6 \end{bmatrix} \implies \mathbf{A}^\top = \begin{bmatrix} 1 & 4 \\ 2 & 5 \\ 3 & 6 \end{bmatrix}$$

### 2.2.3 Invers Matriks

Invers matriks $\mathbf{A}^{-1}$ adalah matriks yang jika dikalikan dengan $\mathbf{A}$ menghasilkan matriks identitas $\mathbf{I}$:

$$\mathbf{A}\mathbf{A}^{-1} = \mathbf{A}^{-1}\mathbf{A} = \mathbf{I}$$

Tidak semua matriks memiliki invers; hanya matriks persegi yang non-singular ($\det(\mathbf{A}) \neq 0$) yang memiliki invers. Konsep ini digunakan untuk menyelesaikan sistem persamaan linear serta rumus tertutup regresi linear.

### 2.2.4 Ketergantungan dan Kebebasan Linear

> **Definisi Formal:** Sekumpulan vektor $\mathbf{v}_1, \mathbf{v}_2, \dots, \mathbf{v}_n$ dikatakan *linearly dependent* (bergantung linear) jika terdapat skalar $a_1, a_2, \dots, a_n$ yang tidak semuanya nol sehingga $a_1\mathbf{v}_1 + a_2\mathbf{v}_2 + \dots + a_n\mathbf{v}_n = \mathbf{0}$. Jika satu-satunya solusi adalah $a_1 = a_2 = \dots = a_n = 0$, vektor-vektor tersebut dikatakan *linearly independent* (bebas linear).

> **Contoh 1 (Ketergantungan Linear):** Untuk tiga vektor di $\mathbb{R}^3$ dengan $\mathbf{v}_2 = 2\mathbf{v}_1$:
>
> $$\mathbf{v}_1 = \begin{bmatrix} 1 \\ 2 \\ 3 \end{bmatrix}, \quad \mathbf{v}_2 = \begin{bmatrix} 2 \\ 4 \\ 6 \end{bmatrix}, \quad \mathbf{v}_3 = \begin{bmatrix} 0 \\ 1 \\ 0 \end{bmatrix}$$
>
> Himpunan $\{\mathbf{v}_1, \mathbf{v}_2, \mathbf{v}_3\}$ bergantung linear karena $\mathbf{v}_2$ merupakan kelipatan skalar dari $\mathbf{v}_1$.

> **Contoh 2 (Kebebasan Linear):** Vektor basis kanonik $\mathbf{e}_1 = [1, 0, 0]^\top$, $\mathbf{e}_2 = [0, 1, 0]^\top$, dan $\mathbf{e}_3 = [0, 0, 1]^\top$ saling bebas linear karena tidak satu pun yang dapat ditulis sebagai kombinasi linear dari dua lainnya.

> **Catatan:** Dalam machine learning, fitur yang saling bergantung linear bersifat redundan (*multicollinearity*) dan dapat memicu ketidakstabilan numerik atau overfitting.

### 2.2.5 Rank Matriks

Rank dari sebuah matriks menyatakan jumlah maksimum baris (atau kolom) yang bebas linear. Rank menentukan:

- Dimensi ruang vektor yang dibentangkan oleh baris atau kolom matriks.
- Apakah suatu sistem persamaan linear memiliki solusi unik, tak hingga banyak solusi, atau tidak memiliki solusi.

### 2.2.6 Eigenvalue dan Eigenvektor

Misalkan $\mathbf{A}$ adalah matriks persegi berukuran $n \times n$ dan $\mathbf{v} \neq \mathbf{0}$ adalah vektor kolom berdimensi $n$. Jika perkalian $\mathbf{A}\mathbf{v}$ menghasilkan vektor baru yang searah (hanya berubah skala) dengan $\mathbf{v}$, maka:

$$\mathbf{A}\mathbf{v} = \lambda \mathbf{v}$$

Di sini $\lambda$ adalah *eigenvalue* (nilai eigen) dan $\mathbf{v}$ adalah *eigenvektor*. Secara geometris, transformasi $\mathbf{A}$ hanya meregangkan atau membalik arah $\mathbf{v}$ tanpa memutarnya keluar dari garis asalnya. Nilai eigen dicari melalui persamaan karakteristik:

$$\det(\mathbf{A} - \lambda \mathbf{I}) = 0$$

> **Contoh Sederhana:** Untuk matriks $\mathbf{A} = \begin{bmatrix} 2 & 1 \\ 1 & 2 \end{bmatrix}$:
>
> $$\det\begin{bmatrix} 2 - \lambda & 1 \\ 1 & 2 - \lambda \end{bmatrix} = (2 - \lambda)^2 - 1 = \lambda^2 - 4\lambda + 3 = 0 \implies \lambda = 1 \text{ atau } \lambda = 3$$

Aplikasi utama eigenvalue dan eigenvektor mencakup **Principal Component Analysis (PCA)**, analisis stabilitas sistem dinamik, serta pemeringkatan node pada graf seperti PageRank.

### 2.2.7 Faktorisasi Matriks: LU dan SVD

1. **LU Decomposition:** Memecah matriks persegi $\mathbf{A}$ menjadi matriks segitiga bawah $\mathbf{L}$ dan matriks segitiga atas $\mathbf{U}$:

$$\mathbf{A} = \mathbf{L}\mathbf{U}$$

Faktorisasi ini mempercepat penyelesaian sistem linear $\mathbf{A}\mathbf{x} = \mathbf{b}$ melalui substitusi maju ($\mathbf{L}\mathbf{y} = \mathbf{b}$) dan substitusi mundur ($\mathbf{U}\mathbf{x} = \mathbf{y}$).

2. **Singular Value Decomposition (SVD):** Generalisasi faktorisasi eigen untuk matriks persegi panjang sembarang:

$$\mathbf{A} = \mathbf{U}\boldsymbol{\Sigma}\mathbf{V}^\top$$

Dengan $\mathbf{U}$ dan $\mathbf{V}$ ortogonal serta $\boldsymbol{\Sigma}$ matriks diagonal berisi *singular values*. Secara geometris, SVD menguraikan transformasi linear menjadi rotasi ($\mathbf{V}^\top$), penskalaan ($\boldsymbol{\Sigma}$), dan rotasi ulang ($\mathbf{U}$). SVD digunakan pada PCA, kompresi citra, serta sistem rekomendasi.

## 2.3 Kalkulus: Turunan dan Aplikasinya

Turunan adalah konsep inti kalkulus dalam machine learning untuk optimasi dan pembaruan parameter jaringan saraf. Turunan menggambarkan laju perubahan suatu fungsi terhadap variabel masukannya.

### 2.3.1 Dasar dan Arti dari Turunan

Secara geometris, turunan fungsi $f(x)$ di titik $x = a$ adalah kemiringan garis singgung kurva di titik tersebut:

$$f'(a) = \lim_{h \to 0} \frac{f(a + h) - f(a)}{h}$$

> **Contoh:** Untuk $f(x) = x^2$, diperoleh $f'(x) = \frac{d}{dx}(x^2) = 2x$. Pada $x = 3$, nilai $f'(3) = 6$ berarti fungsi meningkat sebesar 6 satuan per unit perubahan kecil pada $x$.

### 2.3.2 Turunan Pertama dan Kedua

Turunan pertama menyatakan laju perubahan fungsi, sedangkan turunan kedua menyatakan laju perubahan dari kemiringan (kelengkungan):

$$f(x) = x^3 \implies f'(x) = 3x^2, \quad f''(x) = 6x$$

### 2.3.3 Turunan untuk Fungsi Banyak Variabel

Pada fungsi kerugian multivariat $L(w_1, w_2, \dots, w_n)$, kita menghitung **turunan parsial** terhadap masing-masing parameter sambil menganggap parameter lain konstan. Untuk $f(x, y) = x^2 y + y^3$:

$$\frac{\partial f}{\partial x} = 2xy, \qquad \frac{\partial f}{\partial y} = x^2 + 3y^2$$

### 2.3.4 Turunan Berarah dan Gradien

Gradien adalah vektor yang menghimpun seluruh turunan parsial fungsi dan menunjuk ke arah kenaikan tercepat:

$$\nabla f(x, y) = \begin{bmatrix} \frac{\partial f}{\partial x} \\ \frac{\partial f}{\partial y} \end{bmatrix}$$

Sebaliknya, arah negatif gradien ($-\nabla f$) adalah arah penurunan tercepat yang menjadi dasar optimasi fungsi kerugian.

### 2.3.5 Titik Kritis dan Uji Turunan Kedua

Titik kritis terjadi ketika $f'(x) = 0$. Untuk fungsi satu variabel, jenis titik kritis ditentukan dari tanda $f''(x)$:

| Nilai Uji | Jenis Titik Kritis | Interpretasi Geometris |
| --- | --- | --- |
| $f''(x) > 0$ | Minimum lokal | Kurva cekung ke atas (lembah) |
| $f''(x) < 0$ | Maksimum lokal | Kurva cekung ke bawah (puncak) |
| $f''(x) = 0$ | Perlu uji lanjut | Kemungkinan titik belok |

### 2.3.6 Gradient Descent (Satu Variabel & Multivariat)

Gradient descent meminimalkan fungsi kerugian (*loss function*) dengan bergerak bertahap berlawanan arah gradien menggunakan *learning rate* $\eta$:

$$x_{\text{baru}} = x_{\text{lama}} - \eta \cdot f'(x_{\text{lama}})$$

> **Contoh Iterasi:** Meminimalkan $f(x) = x^2$ ($f'(x) = 2x$) dari $x_0 = 4$ dengan $\eta = 0.1$:
>
> - $x_1 = 4 - 0.1 \cdot (2 \cdot 4) = 3.2$
> - $x_2 = 3.2 - 0.1 \cdot (2 \cdot 3.2) = 2.56$
> - $x_3 = 2.56 - 0.1 \cdot (2 \cdot 2.56) = 2.048$
> - $x_4 = 1.6384$, $x_5 = 1.31072$

Untuk fungsi multivariat $L(\mathbf{w})$ dengan vektor parameter $\mathbf{w} = [w_1, w_2, \dots, w_n]^\top$:

$$\nabla L(\mathbf{w}) = \begin{bmatrix} \frac{\partial L}{\partial w_1} \\ \frac{\partial L}{\partial w_2} \\ \vdots \\ \frac{\partial L}{\partial w_n} \end{bmatrix}, \qquad \mathbf{w}_{\text{baru}} = \mathbf{w}_{\text{lama}} - \eta \nabla L(\mathbf{w}_{\text{lama}})$$

> **Contoh Multivariat:** Untuk $L(w_1, w_2) = (w_1 - 2)^2 + (w_2 + 3)^2$:
>
> $$\nabla L(w_1, w_2) = \begin{bmatrix} 2(w_1 - 2) \\ 2(w_2 + 3) \end{bmatrix}$$
>
> Pembaruan parameter bergerak menuju titik minimum global $(w_1, w_2) = (2, -3)$.

> **Catatan:** Pada permukaan loss jaringan saraf yang non-konveks (mengandung *local minima* dan *saddle points*), optimasi praktis menggunakan varian seperti SGD dengan momentum serta Adam/AdamW.

### Implementasi Ringkas di Python (NumPy)

```python
import numpy as np

# Gradient descent untuk L(w1, w2) = (w1 - 2)^2 + (w2 + 3)^2
w = np.array([0.0, 0.0])
lr = 0.1

for step in range(25):
    grad = np.array([2.0 * (w[0] - 2.0), 2.0 * (w[1] + 3.0)])
    w = w - lr * grad

print("Titik minimum estimasi:", np.round(w, 4))
```

## Referensi Lanjutan

- Deisenroth, M. P., Faisal, A. A., & Ong, C. S. (2020). *Mathematics for Machine Learning*. Cambridge University Press.
- Duke University. *Data Science Math Skills* (Coursera).
- Khan Academy. *Multivariable Calculus & Gradient Descent*.
