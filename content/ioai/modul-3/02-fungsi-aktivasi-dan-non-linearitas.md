---
moduleId: "modul-3"
chapterSlug: "02-fungsi-aktivasi-dan-non-linearitas"
chapterNumber: 2
title: "Fungsi Aktivasi dan Non-Linearitas"
authors: "Tim Pembina IOAI Indonesia"
edition: "Juli 2025"
language: "id"
estimatedMinutes: 4
sourcePdfUrl: "https://ioai.toki.id/assets/modul/Modul_3_IOAI__Pengenalan_Deep_Learning.pdf"
---

# Bab 2: Fungsi Aktivasi dan Non-Linearitas

Pendahuluan Dalam jaringan saraf tiruan, setiap neuron menghitung kombinasi linear dari input yang diterimanya, yaitu P wixi + b. Namun jika hanya proses linear ini yang dilakukan, maka meskipun jaringan memiliki banyak lapisan, secara keseluruhan sistem tetap merupakan fungsi linear dan tidak mampu menangkap relasi yang kompleks dan non-linear dalam data. Untuk mengatasi hal ini, jaringan saraf menggunakan fungsi aktivasi (activation function) setelah perhitungan linear, sehingga neuron dapat belajar fungsi yang bersifat non-linear. Inilah yang membuat jaringan saraf jauh lebih kuat dibanding model linear biasa.

## 2.1 Fungsi Aktivasi Populer

### 2.1.1 Fungsi Step

Fungsi ini digunakan pada perceptron klasik. Output-nya 0 atau 1, bergantung pada apakah input melebihi suatu ambang tertentu. f (x) =    1, jika x \ge 0 0, jika x < 0 Namun, fungsi ini tidak dapat digunakan dalam jaringan modern karena tidak terdiferensiasi di titik 0 dan turunan di tempat lain bernilai nol.

### 2.1.2 Fungsi Sigmoid

\sigma (x) = 1 + e-x Turunannya: \sigma' (x) = \sigma (x) (1 -\sigma (x)) Catatan: Turunan sigmoid mendekati nol jika x sangat besar atau sangat kecil, menyebabkan masalah vanishing gradient. Fungsi sigmoid memetakan input real ke dalam rentang (0, 1), sehingga sering digunakan ketika output diharapkan sebagai probabilitas. Namun, fungsi ini mengalami

| Fungsi | Rentang Output | Keunggulan | Kekurangan |
| --- | --- | --- | --- |
| Step Sigmoid Tanh ReLU | {0, 1} (0, 1) (-1, 1) [0, \infty) | Sederhana Interpretasi probabilitas Lebih stabil dari sigmoid Cepat dan efisien | Tidak terdiferensiasi Vanishing gradient Masih bisa vanishing gradient Bisa dead neuron (output selalu 0) |

Fungsi Aktivasi dan Non-Linearitas masalah vanishing gradient, terutama saat input bernilai sangat besar atau sangat kecil.

### 2.1.3 Fungsi Tanh

tanh (x) = ex -e-x ex + e-x Turunannya: tanh' (x) = 1 -tanh2 (x) Fungsi ini serupa dengan sigmoid, tetapi memetakan input ke rentang (-1, 1). Biasanya memberikan performa yang lebih baik dibanding sigmoid karena data lebih terpusat di sekitar nol.

### 2.1.4 Fungsi ReLU (Rectified Linear Unit)

f (x) = max (0, x) Turunannya: f ' (x) =    1, x > 0 0, x \le 0 ReLU adalah fungsi aktivasi paling populer di jaringan dalam (deep network) modern karena: ⋄ Mudah dihitung ⋄ Tidak mengalami vanishing gradient (kecuali untuk bagian negatif) ⋄ Mempercepat konvergensi pelatihan Namun, ReLU juga memiliki kekurangan, yaitu ketika banyak neuron berada di zona negatif, maka gradiennya menjadi nol dan menyebabkan dead neuron.

## 2.2 Perbandingan Fungsi Aktivasi

Gambar 2.1 menunjukkan beberapa jenis fungsi aktivasi.

## 2.3 Visualisasi Fungsi Aktivasi (Opsional)

Jika ingin membuat grafik fungsi-fungsi ini dalam Python:

(Opsional) Fungsi Aktivasi dan Non-Linearitas Gambar 2.1. Plot beberapa fungsi aktivasi

```python
import numpy as np
import matplotlib.pyplot as plt
x = np.linspace(-5, 5, 100)
sigmoid = 1 / (1 + np.exp(-x))
tanh = np.tanh(x)
relu = np.maximum(0, x)
plt.plot(x, sigmoid, label='Sigmoid')
plt.plot(x, tanh, label='Tanh')
plt.plot(x, relu, label='ReLU')
plt.title("Fungsi Aktivasi")
plt.legend()
plt.grid()
plt.show()
```

,
