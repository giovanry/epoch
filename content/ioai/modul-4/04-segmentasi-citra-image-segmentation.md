---
moduleId: "modul-4"
chapterSlug: "04-segmentasi-citra-image-segmentation"
chapterNumber: 4
title: "Segmentasi Citra (Image Segmentation)"
authors: "Tim Pembina IOAI Indonesia"
edition: "Juli 2025"
language: "id"
estimatedMinutes: 12
sourcePdfUrl: "https://ioai.toki.id/assets/modul/Modul_4_IOAI__Pengenalan_Computer_Vision__CV_.pdf"
---

# Bab 4: Segmentasi Citra (Image Segmentation)

Segmentasi Citra (Image Segmentation) Pendahuluan Segmentasi citra adalah proses membagi suatu gambar digital menjadi beberapa segmen (kumpulan piksel) yang memiliki karakteristik serupa, seperti warna, intensitas, atau tekstur. Tujuannya adalah untuk menyederhanakan atau mengubah representasi citra menjadi bentuk yang lebih mudah dianalisis, misalnya untuk identifikasi objek, deteksi batas, atau pelacakan bagian tertentu dari gambar. Berbeda dengan klasifikasi citra yang memberikan satu label untuk seluruh gambar, segmentasi memberikan label untuk setiap piksel, sehingga lebih presisi dan cocok untuk aplikasi seperti: ⋄ Deteksi jalan dan marka pada sistem kendaraan otonom ⋄ Segmentasi organ atau tumor pada citra medis ⋄ Pemisahan latar dan objek pada aplikasi fotografi dan augmented reality Secara umum, segmentasi dibagi menjadi dua jenis: ⋄ Semantic Segmentation: setiap piksel diklasifikasikan ke dalam kelas tertentu (misalnya: jalan, mobil, pohon, langit). ⋄ Instance Segmentation: mirip semantic segmentation, namun membedakan antara objek yang sama (misalnya 3 mobil = 3 instance). ,

## 4.1 Arsitektur Segmentasi Citra Berbasis Deep Learning

### 4.1.1 FCN (Fully Convolutional Network)

FCN adalah pengembangan dari CNN yang menggantikan layer fully-connected dengan convolutional sehingga outputnya berupa peta segmentasi (segmentation map), bukan nilai kelas tunggal. ⋄ Encoder: bagian depan seperti CNN biasa untuk ekstraksi fitur.

Segmentasi Citra (Image Segmentation) Segmentation: Contoh dengan U-Net ⋄ Decoder: upsampling bertahap untuk mengembalikan ukuran gambar asli.

### 4.1.2 U-Net

U-Net dirancang khusus untuk segmentasi biomedical. Arsitekturnya berbentuk "U" dengan: ⋄ Downsampling (encoder): mirip CNN biasa. ⋄ Upsampling (decoder): memperbesar resolusi. ⋄ Skip connections menghubungkan layer encoder dan decoder yang sejajar, agar informasi spasial tetap terjaga.

### 4.1.3 SegNet

SegNet adalah arsitektur lain yang menggunakan max-pooling indices dari encoder untuk proses upsampling di decoder, mengurangi kompleksitas parameter.

### 4.1.4 DeepLab (v3, v3+)

DeepLab menggabungkan beberapa teknik canggih seperti: ⋄ Atrous (dilated) convolutions untuk memperluas receptive field tanpa kehilangan resolusi. ⋄ ASPP (Atrous Spatial Pyramid Pooling) untuk menangkap informasi multi-skala. ⋄ Decoder module (pada v3+) untuk menghasilkan segmentasi tajam di tepi objek. ,

## 4.2 Implementasi Semantic Segmentation:

Contoh dengan U-Net Dataset Contoh: Oxford Pet Dataset Dataset ini berisi gambar anjing dan kucing lengkap dengan mask segmentasi. Dataset

```python
tersedia di torchvision.datasets.
```

## 4.3 Implementasi U-Net dengan PyTorch

Arsitektur U-Net U-Net merupakan salah satu arsitektur deep learning yang paling populer untuk tugas segmentasi citra. Desain arsitekturnya menyerupai huruf "U", dengan dua bagian utama: ⋄ Encoder (contracting path): Berfungsi mengekstraksi fitur melalui beberapa lapis convolution dan max-pooling.

Segmentasi Citra (Image Segmentation) ⋄ Decoder (expanding path): Melakukan upsampling dengan transposed convolution, dan menggabungkan hasilnya dengan fitur dari encoder melalui skip connection. Keunggulan U-Net adalah kemampuannya menggabungkan informasi spasial resolusi tinggi dari encoder dengan representasi semantik dari decoder, menghasilkan segmentasi yang akurat terutama pada batas objek. Struktur Blok U-Net (PyTorch)

```python
import torch
import torch . nn as nn
class UNet(nn . Module ) :
def __init__( s e l f ,
```

in_channels =3, out_channels =1): super(UNet , s e l f ) . __init__ ()

```python
def conv_block ( in_c ,
```

out_c ) :

```python
return nn . Sequential (
```

nn . Conv2d( in_c , out_c , kernel_size =3, padding =1), nn .ReLU( inplace=True ) , nn . Conv2d( out_c , out_c , kernel_size =3, padding =1), nn .ReLU( inplace=True ) ) s e l f . down1 = conv_block ( in_channels , 64) s e l f . pool1 = nn . MaxPool2d (2) s e l f . down2 = conv_block (64 , 128) s e l f . pool2 = nn . MaxPool2d (2) s e l f . bridge = conv_block (128 , 256) s e l f . up1 = nn . ConvTranspose2d (256 , 128 , kernel_size =2, s t r i d e =2) s e l f . up_block1 = conv_block (256 , 128) s e l f . up2 = nn . ConvTranspose2d (128 , 64 , kernel_size =2, s t r i d e =2) s e l f . up_block2 = conv_block (128 , 64) s e l f . f i n a l = nn . Conv2d (64 , out_channels , kernel_size =1)

```python
def forward ( s e l f , x ) :
```

d1 = s e l f . down1(x) p1 = s e l f . pool1 ( d1) d2 = s e l f . down2( p1 )

Segmentasi Citra (Image Segmentation) p2 = s e l f . pool2 ( d2) bridge = s e l f . bridge ( p2) up1 = s e l f . up1( bridge ) cat1 = torch . cat ( [ up1 , d2 ] , dim=1) up1 = s e l f . up_block1 ( cat1 ) up2 = s e l f . up2(up1) cat2 = torch . cat ( [ up2 , d1 ] , dim=1) up2 = s e l f . up_block2 ( cat2 ) return s e l f . f i n a l (up2) Catatan Implementasi ⋄

```python
torch.cat digunakan untuk melakukan skip connection antara encoder dan deco-
```

der. ⋄

```python
Fungsi nn.ConvTranspose2d digunakan untuk melakukan upsampling dalam deco-
```

der. ⋄

```python
Output akhir menggunakan satu channel (out_channels=1) dengan aktivasi sigmo-
```

id (bisa ditambahkan jika diperlukan) untuk segmentasi biner. Training Pipeline (Contoh Ringkas) model = UNet( in_channels =3, out_channels =1). to ( device ) c r i t e r i o n = nn . BCEWithLogitsLoss () optimizer = torch . optim .Adam( model . parameters () , l r=1e-4)

```python
for epoch in range ( 1 0 ) :
```

model . train () for images , masks in train_loader : images , masks = images . to ( device ) , masks . to ( device ) preds = model ( images ) l o s s = c r i t e r i o n ( preds , masks . float ( ) ) optimizer . zero_grad () l o s s . backward () optimizer . step () print ( f " Epoch␣{epoch+1},␣Loss : ␣{ l o s s . item ( ) : . 4 f } " ) Evaluasi dan Visualisasi Setelah pelatihan, prediksi pada gambar baru dapat divisualisasikan: model . eval () with torch . no_grad ( ) :

Segmentasi Citra (Image Segmentation) preds = torch . sigmoid ( model ( test_image . unsqueeze ( 0 ) . to ( device ) ) ) pred_mask = preds . squeeze ( ) . cpu ( ) . numpy()

## 4.4 Implementasi U-Net dengan PyTorch

Arsitektur U-Net U-Net merupakan salah satu arsitektur deep learning yang paling populer untuk tugas segmentasi citra. Desain arsitekturnya menyerupai huruf "U", dengan dua bagian utama: ⋄ Encoder (contracting path): Berfungsi mengekstraksi fitur melalui beberapa lapis convolution dan max-pooling. ⋄ Decoder (expanding path): Melakukan upsampling dengan transposed convolution, dan menggabungkan hasilnya dengan fitur dari encoder melalui skip connection. Keunggulan U-Net adalah kemampuannya menggabungkan informasi spasial resolusi tinggi dari encoder dengan representasi semantik dari decoder, menghasilkan segmentasi yang akurat terutama pada batas objek. Struktur Blok U-Net (PyTorch)

```python
import torch
import torch . nn as nn
class UNet(nn . Module ) :
def __init__( s e l f ,
```

in_channels =3, out_channels =1): super(UNet , s e l f ) . __init__ ()

```python
def conv_block ( in_c ,
```

out_c ) :

```python
return nn . Sequential (
```

nn . Conv2d( in_c , out_c , kernel_size =3, padding =1), nn .ReLU( inplace=True ) , nn . Conv2d( out_c , out_c , kernel_size =3, padding =1), nn .ReLU( inplace=True ) ) s e l f . down1 = conv_block ( in_channels , 64) s e l f . pool1 = nn . MaxPool2d (2) s e l f . down2 = conv_block (64 , 128) s e l f . pool2 = nn . MaxPool2d (2) s e l f . bridge = conv_block (128 , 256)

Segmentasi Citra (Image Segmentation) s e l f . up1 = nn . ConvTranspose2d (256 , 128 , kernel_size =2, s t r i d e =2) s e l f . up_block1 = conv_block (256 , 128) s e l f . up2 = nn . ConvTranspose2d (128 , 64 , kernel_size =2, s t r i d e =2) s e l f . up_block2 = conv_block (128 , 64) s e l f . f i n a l = nn . Conv2d (64 , out_channels , kernel_size =1)

```python
def forward ( s e l f , x ) :
```

d1 = s e l f . down1(x) p1 = s e l f . pool1 ( d1) d2 = s e l f . down2( p1 ) p2 = s e l f . pool2 ( d2) bridge = s e l f . bridge ( p2) up1 = s e l f . up1( bridge ) cat1 = torch . cat ( [ up1 , d2 ] , dim=1) up1 = s e l f . up_block1 ( cat1 ) up2 = s e l f . up2(up1) cat2 = torch . cat ( [ up2 , d1 ] , dim=1) up2 = s e l f . up_block2 ( cat2 ) return s e l f . f i n a l (up2) Catatan Implementasi ⋄

```python
torch.cat digunakan untuk melakukan skip connection antara encoder dan deco-
```

der. ⋄

```python
Fungsi nn.ConvTranspose2d digunakan untuk melakukan upsampling dalam deco-
```

der. ⋄

```python
Output akhir menggunakan satu channel (out_channels=1) dengan aktivasi sigmo-
```

id (bisa ditambahkan jika diperlukan) untuk segmentasi biner. Training Pipeline (Contoh Ringkas) model = UNet( in_channels =3, out_channels =1). to ( device ) c r i t e r i o n = nn . BCEWithLogitsLoss () optimizer = torch . optim .Adam( model . parameters () , l r=1e-4)

```python
for epoch in range ( 1 0 ) :
```

model . train () for images , masks in train_loader : images , masks = images . to ( device ) , masks . to ( device )

R-CNN Segmentasi Citra (Image Segmentation) preds = model ( images ) l o s s = c r i t e r i o n ( preds , masks . float ( ) ) optimizer . zero_grad () l o s s . backward () optimizer . step () print ( f " Epoch␣{epoch+1},␣Loss : ␣{ l o s s . item ( ) : . 4 f } " ) Evaluasi dan Visualisasi Setelah pelatihan, prediksi pada gambar baru dapat divisualisasikan: model . eval () with torch . no_grad ( ) : preds = torch . sigmoid ( model ( test_image . unsqueeze ( 0 ) . to ( device ) ) ) pred_mask = preds . squeeze ( ) . cpu ( ) . numpy()

## 4.5 Instance Segmentation dan Mask R-CNN

Konsep Instance Segmentation Instance segmentation adalah penggabungan dari object detection dan semantic segmentation. Tujuan utamanya adalah: ⋄ Mendeteksi setiap objek (instance) pada gambar beserta kelasnya. ⋄ Memberikan mask segmentasi yang berbeda untuk setiap instance, meskipun berada dalam kelas yang sama. Contoh: ⋄ Pada semantic segmentation, semua piksel kucing akan diberi label "kucing". ⋄ Pada instance segmentation, setiap kucing (jika ada lebih dari satu) akan diberi mask yang terpisah. Mask R-CNN Mask R-CNN merupakan model instance segmentation yang populer, dikembangkan oleh Facebook AI Research (FAIR). Mask R-CNN memperluas Faster R-CNN dengan: ⋄ Menambahkan cabang baru untuk prediksi mask biner untuk setiap Region of Interest (RoI). ⋄ Memiliki output: bounding box, kelas objek, dan mask segmentasi. Arsitektur umumnya terdiri dari: ⋄ Backbone CNN (ResNet + FPN) untuk ekstraksi fitur.

Segmentasi Citra (Image Segmentation) R-CNN ⋄ Region Proposal Network (RPN) untuk menghasilkan kandidat objek. ⋄ RoIAlign untuk ekstraksi fitur terlokalisasi. ⋄ Head untuk prediksi kelas, bbox, dan mask. Implementasi Mask R-CNN Pretrained (PyTorch)

```python
torchvision menyediakan model pretrained Mask R-CNN yang bisa langsung digunak-
```

an.

```python
import torchvision
```

from torchvision . models . detection import maskrcnn_resnet50_fpn from torchvision . transforms import functional as F

```python
from PIL import Image
import matplotlib . pyplot as
```

plt

```python
import torch
# Load model pretrained
```

model = maskrcnn_resnet50_fpn ( pretrained=True ) model . eval ()

```python
# Load dan transform gambar
```

img = Image . open( " sample . jpg " ) . convert ( "RGB" ) img_tensor = F. to_tensor (img ) . unsqueeze (0)

```python
# Prediksi
```

with torch . no_grad ( ) : pred = model ( img_tensor ) [ 0 ]

```python
# V i s u a l i s a s i
```

p r e d i k s i for i in range( len ( pred [ " boxes " ] ) ) : score = pred [ " scores " ] [ i ] . item () i f score > 0 . 8 : bbox = pred [ " boxes " ] [ i ] mask = pred [ " masks " ] [ i , 0 ] . cpu ( ) . numpy() l a b e l = pred [ " l a b e l s " ] [ i ] . item () print ( f " Objek : ␣{ l a b e l } ,␣Confidence : ␣{ score : . 2 f } " ) Catatan: ⋄

```python
Label dapat dipetakan ke nama kelas COCO dengan coco.names.
```

⋄ Mask R-CNN membutuhkan cukup banyak memori, sebaiknya jalankan di GPU.
