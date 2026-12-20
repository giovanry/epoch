---
moduleId: "modul-3"
chapterSlug: "04-perkembangan-deep-learning-modern"
chapterNumber: 4
title: "Perkembangan Deep Learning Modern"
authors: "Tim Pembina IOAI Indonesia"
edition: "Juli 2025"
language: "id"
estimatedMinutes: 4
sourcePdfUrl: "https://ioai.toki.id/assets/modul/Modul_3_IOAI__Pengenalan_Deep_Learning.pdf"
---

# Bab 4: Perkembangan Deep Learning Modern

Perkembangan Deep Learning Modern Pendahuluan Setelah mempelajari perceptron dan multilayer perceptron (MLP), kita melihat bagaimana jaringan saraf dapat digunakan untuk mempelajari pola dari data. Namun, seiring meningkatnya kompleksitas data seperti gambar, teks, dan sinyal suara, pendekatan klasik MLP menjadi kurang memadai. Di sinilah Deep Learning mengambil peran. Deep learning adalah pendekatan modern yang menggunakan jaringan saraf dengan banyak lapisan (deep neural networks) untuk mengekstrak representasi hierarkis dari data.

## 4.1 Keterbatasan MLP Klasik

MLP klasik memiliki beberapa keterbatasan: ⋄ Jumlah parameter terlalu besar jika digunakan pada input berdimensi tinggi (misalnya gambar 100x100 pixel akan memiliki 10.000 input neuron). ⋄ Tidak memanfaatkan struktur spasial atau sekuensial data, sehingga tidak efisien untuk data seperti gambar atau teks. ⋄ Sulit dilatih jika terlalu dalam, karena masalah seperti vanishing gradient.

## 4.2 Deep Learning sebagai Solusi

Deep learning modern mengatasi keterbatasan tersebut dengan: ⋄ Menggunakan arsitektur khusus yang disesuaikan dengan jenis data: Convolutional Neural Network (CNN) untuk data gambar/citra, Recurrent Neural Network (RNN) serta Long Short Term Memory (LSTM) untuk data sekuensial ataupun deret waktu, dan Transformer untuk data urutan dengan konteks global (misalnya bahasa alami). ⋄ Memanfaatkan teknik normalisasi dan regularisasi untuk meningkatkan stabilitas pelatihan.

Perkembangan Deep Learning Modern Gambar 4.1. Deep Learning ⋄ Menggunakan fungsi aktivasi non-linear yang lebih baik (seperti ReLU dan variannya). ⋄ Didukung oleh perangkat keras (GPU/TPU) dan pustaka perangkat lunak (seperti TensorFlow dan PyTorch) yang sangat efisien.

## 4.3 Ciri-ciri Jaringan Deep Learning

Berikut ini beberapa karakteristik umum dari deep learning modern: ⋄ Banyak Lapisan: terdiri dari puluhan hingga ratusan lapisan. ⋄ Representasi Hierarkis: lapisan awal belajar fitur sederhana, lapisan atas belajar konsep kompleks. ⋄ Transfer Learning: model yang telah dilatih pada dataset besar dapat digunakan kembali pada tugas yang berbeda. ⋄ End-to-End Learning: tidak perlu eksplisit melakukan feature engineering , model belajar langsung dari data mentah.

## 4.4 Jenis Data dalam Deep Learning

Deep learning modern mampu menangani berbagai jenis data: ⋄ Citra dan Video: menggunakan CNN dan arsitektur konvolusional. ⋄ Data Urutan/Time Series (Teks, Audio): menggunakan RNN, LSTM, GRU, dan Transformer.

| Aspek | MLP | CNN | RNN / LSTM |
| --- | --- | --- | --- |
| Input Umum | Data tabular | Citra/video | Teks/waktu/audio |
| Struktur Input | Flat (vektor) | 2D (grid) | Urutan (sequence) |
| Sifat Fitur | Tidak berstruktur | Spasial (lokalitas) | Temporal (urutan) |
| Reusabilitas Parameter | Tidak ada | Ada (shared filter) | Ada (recurrent weights) |
| Ukuran Model | Besar | Cocok untuk gambar | Cocok untuk timeseries |

Learning Perkembangan Deep Learning Modern ⋄ Data Graf dan Spasial: menggunakan Graph Neural Networks (GNN). ⋄ Multimodal: menggabungkan beberapa jenis data sekaligus (misalnya gambar + teks).

## 4.5 Perbandingan Arsitektur Deep Learning

## 4.6 Masalah Vanishing Gradient dan Solusinya

Dalam jaringan yang sangat dalam, turunan (gradien) dari fungsi aktivasi seringkali menjadi sangat kecil saat dihitung mundur (backpropagation), terutama jika menggunakan fungsi seperti sigmoid. Ini disebut vanishing gradient, dan membuat pembelajaran sangat lambat atau bahkan berhenti sama sekali. Solusi umum untuk masalah ini: ⋄ Menggunakan fungsi aktivasi seperti ReLU (Rectified Linear Unit), yang memiliki turunan konstan untuk nilai positif. ⋄ Menggunakan teknik Batch Normalization untuk menstabilkan distribusi aktivasi selama pelatihan. ⋄ Menggunakan optimizers modern seperti Adam.

## 4.7 Transfer Learning dan Pretraining

Transfer learning adalah strategi pelatihan di mana model yang telah dilatih pada satu tugas (misalnya mengenali objek di dataset ImageNet) digunakan kembali untuk tugas lain (misalnya klasifikasi daun tanaman). ⋄ Biasanya dilakukan dengan menggunakan model pra-latih dan menambahkan lapisan baru di atasnya. ⋄ Sangat efisien karena tidak perlu melatih seluruh model dari awal. Contoh: Model CNN pretrained seperti ResNet atau MobileNet dapat digunakan untuk klasifikasi objek, bahkan dengan dataset kecil.

## 4.8 Aplikasi Deep Learning Modern

Deep learning telah digunakan dalam berbagai aplikasi dunia nyata: ⋄ Kendaraan otonom (self-driving cars) ⋄ Pendeteksi penyakit dari citra medis (misalnya kanker kulit dari foto dermatoskopi) ⋄ Pengenal suara dan asisten virtual (Google Assistant, Siri) ⋄ Terjemahan mesin otomatis (Google Translate berbasis Transformer) ⋄ Deteksi penipuan (fraud detection) dari pola transaksi keuangan

## 4.9 Evolusi Perangkat Keras dan Perangkat Lunak

Kemajuan deep learning sangat didukung oleh perkembangan teknologi: ⋄ GPU dan TPU: memungkinkan pelatihan jaringan besar dengan lebih cepat ⋄

```python
Library populer: TensorFlow, Keras, PyTorch membuat pengembangan model
```

jauh lebih mudah ⋄ Ekosistem: Jupyter Notebook, Google Colab, Hugging Face Transformers, dll.

## 4.10 Representasi Bertingkat

Salah satu kekuatan deep learning adalah kemampuannya membangun representasi bertingkat. Dalam CNN, misalnya: ⋄ Lapisan pertama mendeteksi edge ⋄ Lapisan berikutnya mengenali bentuk ⋄ Lapisan atas mengidentifikasi objek kompleks Ini meniru cara kerja otak manusia dalam memproses informasi visual , dari deteksi bentuk dasar ke objek utuh. Penutup Deep learning bukan sekadar jaringan dengan banyak lapisan, tetapi merupakan pendekatan sistematis yang mengandalkan struktur arsitektur dan metode pelatihan yang dirancang khusus untuk menangani tipe data tertentu. Dalam bab-bab berikutnya, kita akan membahas berbagai arsitektur jaringan deep learning seperti CNN, RNN, dan Transformer, serta aplikasinya dalam computer vision dan natural language processing.
