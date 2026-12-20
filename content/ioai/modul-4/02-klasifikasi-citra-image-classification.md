---
moduleId: "modul-4"
chapterSlug: "02-klasifikasi-citra-image-classification"
chapterNumber: 2
title: "Klasifikasi Citra (Image Classification)"
authors: "Tim Pembina IOAI Indonesia"
edition: "Juli 2025"
language: "id"
estimatedMinutes: 12
sourcePdfUrl: "https://ioai.toki.id/assets/modul/Modul_4_IOAI__Pengenalan_Computer_Vision__CV_.pdf"
---

# Bab 2: Klasifikasi Citra (Image Classification)

## 2.1 Pengantar

Klasifikasi citra merupakan salah satu tugas paling mendasar dan penting dalam bidang computer vision. Tujuan dari klasifikasi citra adalah untuk menentukan label atau kategori dari sebuah gambar berdasarkan isi visualnya. Sebagai contoh, sebuah sistem klasifikasi citra bisa digunakan untuk: ⋄ Mendeteksi apakah suatu gambar menunjukkan anjing atau kucing. ⋄ Mengenali jenis huruf dalam dokumen hasil scan. ⋄ Mengklasifikasikan penyakit dari hasil citra medis seperti X-ray atau MRI. Pada dasarnya, klasifikasi citra melibatkan dua langkah utama:

1. Ekstraksi fitur: Mengubah data piksel mentah menjadi representasi fitur yang lebih bermakna.

2. Klasifikasi: Menentukan kelas berdasarkan fitur yang diekstrak. Pendekatan tradisional (sebelum era deep learning) menggunakan teknik seperti ekstraksi tepi, histogram warna, HOG (Histogram of Oriented Gradients), dan lain-lain. Namun kini, sebagian besar sistem klasifikasi citra modern menggunakan Convolutional Neural Networks (CNN) yang dapat melakukan ekstraksi fitur dan klasifikasi secara end-to-end. Kita akan mempelajari CNN pada subbab berikut, serta bagaimana mengimplementasikannya untuk tugas klasifikasi citra.

## 2.2 Convolutional Neural Networks (CNN)

Convolutional Neural Networks (CNN) adalah arsitektur deep learning yang dirancang khusus untuk menangani data grid-seperti gambar. CNN terbukti sangat efektif untuk tugas-tugas seperti klasifikasi, deteksi objek, dan segmentasi citra.

Klasifikasi Citra (Image Classification) (CNN)

1. Arsitektur CNN secara umum CNN biasanya terdiri atas urutan dari layer berikut: ⋄ Convolutional layer: melakukan operasi konvolusi antara filter (kernel) dan input untuk mengekstraksi fitur lokal. ⋄ Activation layer: menerapkan fungsi aktivasi non-linear, biasanya ReLU. ⋄ Pooling layer: mereduksi dimensi spasial sambil mempertahankan informasi penting (biasanya max pooling). ⋄ Fully connected layer: seperti MLP, menggabungkan semua fitur menjadi vektor untuk klasifikasi.

2. Operasi Konvolusi Operasi konvolusi dilakukan antara input citra dan filter (biasanya ukuran 3x3 atau 5x5). Setiap filter akan mengekstrak fitur tertentu dari input (misalnya tepi vertikal, tepi horizontal). Jika I adalah citra input dan K adalah kernel, maka operasi konvolusi adalah: S (i, j) = (I ∗K) (i, j) = m n I (i + m, j + n) \cdot K (m, n)

3. Pooling Layer Pooling digunakan untuk mengurangi ukuran fitur map, memperkecil beban komputasi, dan membuat model lebih tahan terhadap pergeseran kecil pada citra. Contoh paling umum adalah Max Pooling, yang mengambil nilai maksimum dari blok 2x2 atau 3x3.

4. Arsitektur CNN Sederhana Berikut ini ilustrasi arsitektur CNN sederhana untuk klasifikasi citra 32x32: Contoh alur: Input (32x32x3) \to Conv(3x3) \to ReLU \to MaxPooling \to FC Layer \to Softmax

(CNN) Klasifikasi Citra (Image Classification)

6. Contoh Training dan Evaluasi CNN pada CIFAR-10 Berikut adalah implementasi lengkap mulai dari pemuatan data, pelatihan model, hingga evaluasi akurasi pada data uji: Listing 2.1. Training dan evaluasi CNN sederhana pada CIFAR-10

```python
import torch
import torchvision
import torchvision . transforms
```

as transforms

```python
import torch . optim as optim
import torch . nn as nn
import torch . nn . functional
```

as F

```python
# 1.
```

Transformasi dan Load CIFAR-10 transform = transforms . Compose ( [ transforms . ToTensor () , transforms . Normalize ( ( 0 . 5 , 0.5 , 0.5) , (0.5 , 0.5 , 0 . 5 ) ) ] ) t r a i n s e t = torchvision . datasets . CIFAR10( root=' ./ data ' , train=True , download=True , transform=transform ) trainloader = torch . u t i l s . data . DataLoader ( trainset , batch_size =64, s h u f f l e=True , num_workers=2) t e s t s e t = torchvision . datasets . CIFAR10( root=' ./ data ' , train=False , download=True , transform=transform ) t e s t l o a d e r = torch . u t i l s . data . DataLoader ( testset , batch_size =100, s h u f f l e=False , num_workers=2) c l a s s e s = ( ' plane ' , ' car ' , ' bird ' , ' cat ' , ' deer ' , ' dog ' , ' frog ' , ' horse ' , ' ship ' , ' truck ' )

```python
# 2.
```

Arsitektur CNN Sederhana

```python
class SimpleCNN(nn . Module ) :
def __init__( s e l f ) :
```

super(SimpleCNN , s e l f ) . __init__ () s e l f . conv1 = nn . Conv2d (3 , 16 , 3 , padding=1) s e l f . pool = nn . MaxPool2d (2 , 2) s e l f . conv2 = nn . Conv2d (16 , 32 , 3 , padding=1) s e l f . fc1 = nn . Linear (32 ∗8 ∗8 , 64) s e l f . fc2 = nn . Linear (64 , 10)

```python
def forward ( s e l f , x ) :
```

x = s e l f . pool (F. relu ( s e l f . conv1 (x ) ) )

```python
# 16x16x16
```

x = s e l f . pool (F. relu ( s e l f . conv2 (x ) ) )

```python
# 32x8x8
```

Klasifikasi Citra (Image Classification) (CNN) x = x . view(-1, 32 ∗8 ∗8) x = F. relu ( s e l f . fc1 (x )) x = s e l f . fc2 (x)

```python
return x
# 3.
```

I n i s i a l i s a s i Model , Loss dan Optimizer net = SimpleCNN () device = torch . device ( " cuda " i f torch . cuda . is_available () else " cpu " ) net . to ( device ) c r i t e r i o n = nn . CrossEntropyLoss () optimizer = optim .Adam( net . parameters () , l r =0.001)

```python
# 4.
```

Training Loop

```python
for epoch in range ( 5 ) :
# 5 epoch
```

running_loss = 0.0 for i , data in enumerate( trainloader , 0 ) : inputs , l a b e l s = data [ 0 ] . to ( device ) , data [ 1 ] . to ( device ) optimizer . zero_grad () outputs = net ( inputs ) l o s s = c r i t e r i o n ( outputs , l a b e l s ) l o s s . backward () optimizer . step () running_loss += l o s s . item () i f i % 100 == 99: print ( f " [{ epoch+1},␣{ i +1}]␣l o s s : ␣{ running_loss /100:.3 f } " ) running_loss = 0.0

```python
# 5.
```

Evaluasi Akurasi correct = 0 t o t a l = 0 with torch . no_grad ( ) : for data in t e s t l o a d e r : images , l a b e l s = data [ 0 ] . to ( device ) , data [ 1 ] . to ( device ) outputs = net ( images ) _, predicted = torch .max( outputs . data , 1) t o t a l += l a b e l s . s i z e (0) correct += ( predicted == l a b e l s ) .sum( ) . item () print ( f " Akurasi␣pada␣data␣u j i : ␣{100␣∗␣correct ␣/␣t o t a l : . 2 f}%" ) , CNN telah merevolusi computer vision karena kemampuannya dalam mengenali pola visual dari citra mentah. Di bagian berikutnya, kita akan membahas arsitektur CNN modern seperti ResNet yang mengatasi beberapa kelemahan CNN tradisional.

dan Lainnya Klasifikasi Citra (Image Classification)

## 2.3 Arsitektur CNN Modern: ResNet dan Lainnya

Seiring dengan semakin dalamnya arsitektur CNN (jumlah layer yang semakin banyak), muncul tantangan dalam proses pelatihan, seperti: ⋄ Degradasi performa: menambah layer justru bisa memperburuk akurasi pada data uji. ⋄ Vanishing gradient: gradient yang sangat kecil sehingga pembaruan bobot hampir tidak terjadi. Untuk mengatasi hal ini, beberapa arsitektur CNN modern dikembangkan. Salah satu yang paling berpengaruh adalah ResNet (Residual Network).

1. Motivasi Residual Network ResNet diperkenalkan oleh He et al. (2015) dan menjadi pemenang ImageNet 2015. Ide utamanya adalah mempermudah pelatihan jaringan sangat dalam (hingga 152 layer!) dengan memperkenalkan shortcut connection atau residual connection.

2. Blok Residual Sebuah residual block memungkinkan jaringan untuk mempelajari "selisih" antara input dan output, bukan output-nya secara langsung. Jika x adalah input dan F (x) adalah transformasi (2 layer conv + ReLU misalnya), maka output blok residual adalah: y = F (x) + x Gambar 2.1. Blok residual sederhana (sumber: He et al., 2015) Shortcut connection melewati layer nonlinear, dan gradient dapat mengalir dengan lebih mudah ke layer awal.

3. Arsitektur ResNet Populer ⋄ ResNet-18: 18 layer, ringan dan cocok untuk banyak tugas kecil.

| Model | Jumlah Parameter | Akurasi ImageNet | Catatan |
| --- | --- | --- | --- |
| VGG-16 ResNet-50 MobileNetV2 EfficientNet-B0 | 138M 25M 3.4M 5.3M | 71.5% 76.0% 72.0% 77.1% | Banyak parameter Deep dengan residual Ringan untuk mobile Akurat dan ringan |

Klasifikasi Citra (Image Classification) dan Lainnya ⋄ ResNet-50: arsitektur standar dengan blok residual bottleneck. ⋄ ResNet-101, ResNet-152: lebih dalam dan lebih kuat, tapi memerlukan lebih banyak komputasi.

4. Implementasi ResNet di PyTorch PyTorch menyediakan implementasi bawaan dari berbagai model ResNet. Berikut contoh penggunaannya: Listing 2.2. Menggunakan ResNet-18 untuk klasifikasi

```python
import torchvision . models as models
import torch . nn as nn
```

model = models . resnet18 ( pretrained=True )

```python
# Ubah layer
```

output agar sesuai dengan CIFAR-10 (10 kelas ) num_ftrs = model . fc . in_features model . fc = nn . Linear ( num_ftrs , 10) Jika ingin melakukan fine-tuning, kita bisa melatih ulang hanya layer akhir, atau seluruh model, tergantung pada kebutuhan dan ukuran dataset.

5. Arsitektur Lain yang Populer Selain ResNet, berikut beberapa arsitektur CNN modern lainnya: ⋄ VGGNet: arsitektur deep yang terdiri dari tumpukan conv layer 3x3. Akurasi tinggi tapi parameter banyak. ⋄ InceptionNet (GoogleNet): menggunakan inception module untuk menggabungkan beberapa ukuran kernel secara paralel. ⋄ MobileNet, EfficientNet: arsitektur ringan dan efisien, cocok untuk deployment di perangkat mobile.

6. Perbandingan Arsitektur Tabel 2.1. Perbandingan arsitektur CNN populer Contoh Implementasi ResNet18 pada CIFAR-10

```python
Berikut contoh penggunaan arsitektur ResNet18 dari pustaka torchvision untuk klasi-
```

fikasi gambar CIFAR-10:

dan Lainnya Klasifikasi Citra (Image Classification) Listing 2.3. Training ResNet18 untuk CIFAR-10

```python
import torch
import torch . nn as nn
import torchvision
import torchvision . transforms
```

as transforms

```python
import torchvision . models as models
import torch . optim as optim
# 1.
```

Transformasi dan DataLoader transform = transforms . Compose ( [ transforms . Resize (224) ,

```python
# ResNet membutuhkan ukuran
```

l e b i h besar transforms . ToTensor () , transforms . Normalize ( ( 0 . 5 , ) , ( 0 . 5 , ) ) ] ) t r a i n s e t = torchvision . datasets . CIFAR10( root=' ./ data ' , train=True , download=True , transform=transform ) trainloader = torch . u t i l s . data . DataLoader ( trainset , batch_size =64, s h u f f l e=True ) t e s t s e t = torchvision . datasets . CIFAR10( root=' ./ data ' , train=False , download=True , transform=transform ) t e s t l o a d e r = torch . u t i l s . data . DataLoader ( testset , batch_size =100, s h u f f l e=False )

```python
# 2. Load pretrained ResNet18 dan sesuaikan
```

output-nya model = models . resnet18 ( pretrained=True ) model . fc = nn . Linear ( model . fc . in_features , 10)

```python
# CIFAR-10 = 10 kelas
```

device = torch . device ( " cuda " i f torch . cuda . is_available () else " cpu " ) model = model . to ( device )

```python
# 3.
```

Optimizer dan Loss c r i t e r i o n = nn . CrossEntropyLoss () optimizer = optim .Adam( model . parameters () , l r =0.001)

```python
# 4.
```

Training loop (5 epoch )

```python
for epoch in range ( 5 ) :
```

model . train () running_loss = 0.0 for inputs , l a b e l s in trainloader : inputs , l a b e l s = inputs . to ( device ) , l a b e l s . to ( device ) optimizer . zero_grad () outputs = model ( inputs ) l o s s = c r i t e r i o n ( outputs , l a b e l s )

Klasifikasi Citra (Image Classification) dan Lainnya l o s s . backward () optimizer . step () running_loss += l o s s . item () print ( f " Epoch␣{epoch+1},␣Loss : ␣{ running_loss / len ( trainloader ) : . 4 f } " )

```python
# 5.
```

Evaluasi akurasi model . eval () correct = 0 t o t a l = 0 with torch . no_grad ( ) : for inputs , l a b e l s in t e s t l o a d e r : inputs , l a b e l s = inputs . to ( device ) , l a b e l s . to ( device ) outputs = model ( inputs ) _, predicted = torch .max( outputs , 1) t o t a l += l a b e l s . s i z e (0) correct += ( predicted == l a b e l s ) .sum( ) . item () print ( f " Akurasi␣data␣u j i : ␣{100␣∗␣correct ␣/␣t o t a l : . 2 f}%" ) , Arsitektur modern seperti ResNet telah membuka jalan untuk pelatihan jaringan sangat dalam yang tetap stabil. Di bagian berikutnya, kita akan masuk ke topik yang lebih lanjut, yaitu Object Detection menggunakan model seperti YOLO.
