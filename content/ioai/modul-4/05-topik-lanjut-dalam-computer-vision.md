---
moduleId: "modul-4"
chapterSlug: "05-topik-lanjut-dalam-computer-vision"
chapterNumber: 5
title: "Topik Lanjut dalam Computer Vision"
authors: "Tim Pembina IOAI Indonesia"
edition: "Juli 2025"
language: "id"
estimatedMinutes: 4
sourcePdfUrl: "https://ioai.toki.id/assets/modul/Modul_4_IOAI__Pengenalan_Computer_Vision__CV_.pdf"
---

# Bab 5: Topik Lanjut dalam Computer Vision

## 5.1 Transfer Learning dan Model Pretrained

Transfer learning adalah teknik penting dalam deep learning di mana sebuah model yang telah dilatih sebelumnya (pretrained model) pada dataset besar seperti ImageNet digunakan kembali untuk tugas yang berbeda. Ide dasarnya adalah bahwa model telah mempelajari representasi umum (seperti deteksi tepi, bentuk dasar, dan pola) yang juga bermanfaat untuk tugas baru dengan dataset yang lebih kecil. Pendekatan ini sangat membantu ketika: ⋄ Dataset baru terlalu kecil untuk melatih model dari nol. ⋄ Ingin memanfaatkan kekuatan model besar seperti ResNet, EfficientNet, VGG, dan lain-lain. Ada dua pendekatan umum:

1. Feature Extraction: Hanya menggunakan bagian awal dari model pretrained sebagai ekstraktor fitur, lalu melatih classifier baru di atasnya.

2. Fine-tuning: Melatih ulang beberapa atau seluruh layer dari model pretrained agar menyesuaikan dengan data baru.

## 5.2 Fine-Tuning Model untuk Dataset Baru

Fine-tuning dilakukan dengan memuat model pretrained, kemudian menyesuaikan struktur akhirnya (biasanya layer klasifikasi) dan mengatur parameter yang ingin dilatih ulang. Contoh kode berikut menunjukkan cara fine-tuning model ResNet pada dataset baru:

```python
import torchvision . models as models
import torch . nn as nn
```

model = models . resnet18 ( pretrained=True )

```python
for param in model . parameters ( ) :
```

param . requires_grad = False

```python
# f r e e z e semua layer
```

```python
# Ganti
```

c l a s s i f i e r terakhir num_ftrs = model . fc . in_features model . fc = nn . Linear ( num_ftrs , 10)

```python
# misalnya untuk 10 kelas
```

baru

```python
# Sekarang hanya model . fc
```

yang akan d i l a t i h optimizer = torch . optim .Adam( model . fc . parameters () , l r=1e-3) Kita juga bisa memilih untuk melatih kembali sebagian layer awal (unfreeze bertahap) jika dataset cukup besar dan memiliki domain yang berbeda dari ImageNet.

## 5.3 Augmentasi Data

Augmentasi data (data augmentation) adalah proses memodifikasi data pelatihan untuk meningkatkan keragaman dan membantu model generalisasi lebih baik. Teknik ini sangat penting terutama ketika dataset terbatas. Beberapa teknik umum: ⋄ Rotasi acak ⋄ Flip horizontal/vertikal ⋄ Pemotongan dan pergeseran ⋄ Perubahan brightness, kontras, noise Implementasi di PyTorch:

```python
from torchvision import transforms
```

transform = transforms . Compose ( [ transforms . RandomHorizontalFlip () , transforms . RandomRotation (10) , transforms . ColorJitter ( brightness =0.2 , contrast =0.2) , transforms . ToTensor () ] ) Dengan augmentasi ini, model menjadi lebih robust terhadap variasi posisi, pencahayaan, dan orientasi objek dalam gambar.

## 5.4 Visualisasi dan Interpretasi CNN

Meskipun CNN bekerja sangat baik dalam klasifikasi dan deteksi objek, interpretasi model ini tetap menjadi tantangan. Visualisasi CNN membantu kita memahami apa yang dipelajari model dan bagaimana ia membuat keputusan. Beberapa teknik populer: ⋄ Visualisasi filter convolution: menunjukkan pola seperti tepi atau tekstur yang ditangkap oleh setiap filter.

Perkembangan Terbaru Topik Lanjut dalam Computer Vision ⋄ Feature map: hasil aktivasi pada layer tertentu, menunjukkan area penting dari input. ⋄ Grad-CAM (Gradient-weighted Class Activation Mapping): menunjukkan area gambar mana yang paling berkontribusi pada prediksi model. Grad-CAM dapat digunakan untuk menjelaskan keputusan model CNN dalam klasifikasi gambar. Contoh visualisasi interaktif CNN dapat dilihat di situs: ⋄

```python
https://poloclub.github.io/cnn-explainer/
```

## 5.5 Arsitektur Modern dan Perkembangan Terbaru

Seiring berkembangnya teknologi, arsitektur CNN juga terus berevolusi. Beberapa arsitektur modern yang populer meliputi: ⋄ ResNet: menggunakan koneksi residual (shortcut) untuk mengatasi masalah vanishing gradient. ⋄ EfficientNet: menggabungkan teknik scaling secara efisien untuk mencapai akurasi tinggi dengan parameter lebih sedikit. ⋄ Vision Transformer (ViT): menerapkan prinsip attention (yang awalnya populer di NLP) untuk gambar. Meskipun tidak menggunakan convolutions, ViT mampu menyaingi CNN dalam berbagai tugas klasifikasi. Catatan: Transformer akan dibahas lebih lanjut dalam modul NLP.

## 5.6 Aplikasi Computer Vision di Dunia Nyata

Computer Vision telah diimplementasikan secara luas dalam berbagai bidang, antara lain: ⋄ Kendaraan otonom (self-driving cars): mendeteksi kendaraan lain, pejalan kaki, rambu lalu lintas, dan marka jalan. ⋄ Sistem pengenalan wajah (face recognition): untuk keamanan, login otomatis, dan pelacakan. ⋄ Medis: analisis citra X-ray, CT-scan, dan MRI untuk deteksi penyakit. ⋄ Industri dan manufaktur: inspeksi kualitas produk secara otomatis. ⋄ Smart farming dan lingkungan: monitoring pertanian, deteksi gulma, pemantauan hutan dan satwa liar. Dengan meningkatnya ketersediaan data dan kekuatan komputasi, penerapan Computer Vision akan semakin luas dan berdampak besar dalam berbagai aspek kehidupan.
