---
moduleId: "modul-3"
chapterSlug: "01-pengenalan-neural-network"
chapterNumber: 1
title: "Pengenalan Neural Network"
authors: "Tim Pembina IOAI Indonesia"
edition: "Juli 2025"
language: "id"
estimatedMinutes: 4
sourcePdfUrl: "https://ioai.toki.id/assets/modul/Modul_3_IOAI__Pengenalan_Deep_Learning.pdf"
---

# Bab 1: Pengenalan Neural Network

Pendahuluan Jaringan saraf tiruan (Artificial Neural Network, ANN) adalah salah satu pendekatan paling penting dalam bidang kecerdasan buatan dan pembelajaran mesin modern. Inspirasi awalnya berasal dari cara kerja otak manusia, di mana terdapat jaringan neuron biologis yang saling terhubung dan mampu belajar dari pengalaman. Walaupun sangat disederhanakan, jaringan saraf buatan mencoba meniru prinsip ini dengan menghubungkan banyak "unit" kecil (disebut neuron) yang melakukan perhitungan sederhana. Perkembangan jaringan saraf telah membawa revolusi besar dalam berbagai bidang seperti pengenalan gambar, terjemahan bahasa, permainan, dan kendaraan otonom. Dalam bab ini, kita akan mempelajari dasar dari jaringan saraf, dimulai dari unit paling dasar yang disebut perceptron.

## 1.1 Konsep Jaringan Saraf Buatan

Sebuah jaringan saraf buatan tersusun dari banyak unit pemroses kecil yang terhubung, disebut neuron. Setiap neuron menerima satu atau lebih input, mengalikan masingmasing input dengan bobot (weight), menjumlahkannya, dan menerapkan fungsi aktivasi untuk menghasilkan output. Output ini kemudian dapat menjadi input bagi neuron lain.

## 1.2 Perceptron: Unit Dasar Neural Network

### 1.2.1 Struktur Perceptron

Perceptron adalah jenis jaringan saraf paling sederhana. Ia terdiri dari: ⋄ Satu atau lebih input: x1, x2, ..., xn ⋄ Bobot untuk setiap input: w1, w2, ..., wn ⋄ Bias b ⋄ Fungsi aktivasi (misalnya step function) Output dari perceptron adalah:

Gambar 1.1. Perceptron y =    1, jika P wixi + b \ge 0 0, jika tidak Gambar!1.1 menggambarkan sebuah perceptron

## 1.3 Melatih Perceptron

Agar sebuah perceptron dapat membuat prediksi yang sesuai dengan target, kita harus melatih bobot-bobotnya. Proses pelatihan ini dilakukan dengan menggunakan algoritma Perceptron Learning Rule, yang mengupdate bobot berdasarkan kesalahan prediksi. Algoritma Pelatihan Perceptron Diberikan input⃗x = [x1, x2, ..., xn] dan label target y \in {0, 1}, serta prediksi ˆy dari perceptron, aturan update bobot adalah: wi ←wi + \eta (y -ˆy) xi b ←b + \eta (y -ˆy) di mana: ⋄ wi: bobot ke-i ⋄ b: bias ⋄ \eta: learning rate ⋄ (y -ˆy): error

| x 1 | x 2 | y |
| --- | --- | --- |
| 0 0 1 1 | 0 1 0 1 | 0 1 1 1 |

Update ini dilakukan setiap kali prediksi salah. Proses ini diulang selama beberapa epoch hingga model mempelajari pola dari data. Contoh Kasus: Logika OR Tabel kebenaran untuk fungsi OR adalah: Implementasi Python

```python
import numpy as np
# Data untuk logika OR
X = np.array([[0,0], [0,1], [1,0], [1,1]])
Y = np.array([0, 1, 1, 1])
# Inisialisasi bobot dan bias
w = np.zeros(2)
b = 0
eta = 0.1
def step(x):
    return 1 if x >= 0 else 0
# Training perceptron
for epoch in range(10):
    print(f"Epoch {epoch+1}")
    for x, y in zip(X, Y):
        z = np.dot(w, x) + b
        y_hat = step(z)
        error = y - y_hat
        w += eta * error * x
        b += eta * error
        print(f"Input: {x}, Target: {y}, Pred: {y_hat}, Weights: {w}, Bias: {b}")
        print("-" * 40)
        # Uji akhir
        print("Hasil akhir prediksi:")
        for x in X:
            z = np.dot(w, x) + b
            print(f"{x} => {step(z)}")
```

Gambar 1.2. Masalah XOR

### 1.3.1 Keterbatasan Perceptron: Masalah Linear Separability

Perceptron hanya dapat menyelesaikan masalah yang linear separable, artinya data dapat dipisahkan dengan satu garis lurus (atau bidang datar di dimensi lebih tinggi). Contohnya: ⋄ Fungsi AND dan OR bisa dipisahkan secara linear. ⋄ Fungsi XOR tidak bisa diselesaikan oleh perceptron tunggal karena tidak linear separable (Gambar 1.2). Untuk menyelesaikan masalah seperti XOR, diperlukan lebih dari satu layer neuron , inilah yang melahirkan konsep Multilayer Perceptron (MLP) yang akan kita pelajari di bagian selanjutnya.
