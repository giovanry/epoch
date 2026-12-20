---
moduleId: "modul-3"
chapterSlug: "06-studi-kasus"
chapterNumber: 6
title: "Studi Kasus"
authors: "Tim Pembina IOAI Indonesia"
edition: "Juli 2025"
language: "id"
estimatedMinutes: 13
sourcePdfUrl: "https://ioai.toki.id/assets/modul/Modul_3_IOAI__Pengenalan_Deep_Learning.pdf"
---

# Bab 6: Studi Kasus

Di bab ini, kita akan melihat beberapa contoh penerapan metode-metode deep learning pada beberapa permasalahan dan data. Implementasi yang digunakan pada contohcontoh ini dapat diterapkan dan menjadi dasar bagi penyelesaian masalah-masalah lain yang serupa.

## 6.1 Studi Kasus:

Pengenalan Digit (MNIST) Menggunakan CNN Dalam studi kasus ini, kita akan membangun model Deep Learning berbasis Convolutional Neural Network (CNN) untuk mengklasifikasikan gambar angka tulisan tangan dari dataset MNIST. Dataset ini merupakan salah satu dataset benchmark paling terkenal untuk pengenalan citra sederhana. MNIST berisi: ⋄ 60.000 gambar untuk pelatihan dan 10.000 gambar untuk pengujian. ⋄ Setiap gambar berukuran 28x28 piksel dalam skala abu-abu (grayscale). ⋄ Label berupa angka dari 0 hingga 9.

1. Memuat Dataset dan Menampilkan Contoh

MNIST tersedia secara otomatis di pustaka torchvision, sehingga kita tidak

perlu mengunduh secara manual.Dataset akan secara otomatis disimpan di folder ./data


setelah pertama kali diunduh. Berikut adalah kode untuk memuat data dan menampilkan beberapa contoh gambar. Kode Python berikut akan melakukan pengunduhan dan load (memuat) data MNIST. Gambar 6.1 menunjukkan contoh gambar pada data MNIST. Gambar 6.1. Contoh gambar pada data MNIST

(MNIST) Menggunakan CNN

```python
import torch
import torchvision
import torchvision.transforms as transforms
import matplotlib.pyplot as plt
# Transformasi ke tensor
transform = transforms.ToTensor()
# Dataset MNIST
trainset = torchvision.datasets.MNIST(root='./data', train=True,
    download=True, transform=transform)
trainloader = torch.utils.data.DataLoader(trainset, batch_size=64, shuffle=True)
testset = torchvision.datasets.MNIST(root='./data', train=False,
    download=True, transform=transform)
testloader = torch.utils.data.DataLoader(testset, batch_size=64, shuffle=False)
# Tampilkan beberapa sampel
examples = enumerate(trainloader)
batch_idx, (example_data, example_targets) = next(examples)
plt.figure(figsize=(10, 2))
for i in range(6):
    plt.subplot(1,6,i+1)
    plt.imshow(example_data[i][0], cmap='gray')
    plt.title(f"Label: {example_targets[i].item()}")
    plt.axis('off')
    plt.tight_layout()
    plt.show()
```

2. Arsitektur CNN Sederhana Arsitektur CNN yang digunakan dalam studi kasus ini memiliki struktur sebagai berikut: ⋄ Conv1: Layer konvolusi dengan 10 filter berukuran 5x5. ⋄

MaxPool1: Operasi max pooling dengan ukuran 2x2.

⋄ Conv2: Layer konvolusi kedua dengan 20 filter berukuran 5x5. ⋄ MaxPool2: Max pooling 2x2 kedua. ⋄ FC1 (Linear): Fully connected layer dengan 50 neuron. ⋄ FC2 (Output): Fully connected layer dengan 10 output (untuk kelas 0 hingga 9). Arsitektur ini cukup sederhana namun efektif untuk tugas klasifikasi citra kecil seperti MNIST. Kode Python:

```python
import torch.nn as nn
```

(MNIST) Menggunakan CNN

```python
import torch.nn.functional as F
class SimpleCNN(nn.Module):
    def __init__(self):
        super(SimpleCNN, self).__init__()
        self.conv1 = nn.Conv2d(1, 10, kernel_size=5)
        self.conv2 = nn.Conv2d(10, 20, kernel_size=5)
        self.fc1 = nn.Linear(320, 50)
        self.fc2 = nn.Linear(50, 10)
    def forward(self, x):
        x = F.relu(F.max_pool2d(self.conv1(x), 2))
        x = F.relu(F.max_pool2d(self.conv2(x), 2))
        x = x.view(-1, 320)
        # flatten
        x = F.relu(self.fc1(x))
        x = self.fc2(x)
        return x
        model = SimpleCNN()
```

3. Pelatihan dan Evaluasi Model Langkah selanjutnya adalah melatih model menggunakan data pelatihan dan mengevaluasinya pada data pengujian. ⋄

```python
Optimizer: Adam
```

⋄

```text
Loss Function: CrossEntropyLoss, cocok untuk klasifikasi multi-kelas
```

⋄ Epoch: 5 (dapat ditambah sesuai kebutuhan) Perhatikan bahwa kode pelatihan di bawah ini idealnya dijalankan pada sebuah mesin dengan kemampuan GPU yang sesuai, agar tidak membutuhkan waktu terlalu lama. Pada mesin GPU jenis T4 di Google Colab, misalnya, kode pelatihan di bawah membutuhkan waktu sekitar 2 menit. Kode Python:

```python
import torch.optim as optim
criterion = nn.CrossEntropyLoss()
optimizer = optim.Adam(model.parameters(), lr=0.001)
# Loop pelatihan
for epoch in range(5):
    model.train()
    running_loss = 0.0
    for inputs, labels in trainloader:
        optimizer.zero_grad()
        outputs = model(inputs)
```

(MNIST) Menggunakan CNN

```python
loss = criterion(outputs, labels)
loss.backward()
optimizer.step()
running_loss += loss.item()
print(f"Epoch {epoch+1}, Loss: {running_loss/len(trainloader):.4f}")
```

Apabila dijalankan, kode di atas akan menghasilkan keluaran seperti dicontohkan di bawah ini:

```text
Epoch 1, Loss: 0.2898
Epoch 2, Loss: 0.0798
Epoch 3, Loss: 0.0547
Epoch 4, Loss: 0.0426
Epoch 5, Loss: 0.0358
```

Keluaran in menunjukkan bahwa dalam 5 epoch, model CNN yang dibangun berhasil mempelajari data latih dan mendapatkan error cross-entropy yang cukup kecil (0.0358). Untuk dapat menunjukkan bahwa model telah berhasil menangkap pola umum dari data, kita coba lakukan pengujian pada model dengan menggunakan data uji yang belum pernah dipakai pada data latih. Evaluasi Akurasi pada Data Uji:

```python
# Evaluasi performa pada test set
model.eval()
correct = 0
total = 0
with torch.no_grad():
    for inputs, labels in testloader:
        outputs = model(inputs)
        _, predicted = torch.max(outputs, 1)
        total += labels.size(0)
        correct += (predicted == labels).sum().item()
        print(f"Akurasi pada data uji: {100 * correct / total:.2f}%")
```

Kode pengujian di atas mungkin akan menghasilkan keluaran sebagai berikut:

Akurasi pada data uji: 98.35%


Kesimpulan Model CNN sederhana ini cukup efektif untuk tugas klasifikasi gambar MNIST, bahkan dengan arsitektur minimal, model dapat mencapai akurasi lebih dari 98% pada data uji hanya dalam beberapa epoch. Latihan ini memperkenalkan pipeline dasar Deep Learning untuk Computer Vision, termasuk: ⋄ Penggunaan dataset populer seperti MNIST ⋄ Desain arsitektur CNN ⋄ Proses training dan evaluasi dengan PyTorch

Gambar 6.2. Contoh gambar bunga pada dataset Oxford 102 Flowers

## 6.2 Studi Kasus: Klasifikasi Citra Bunga Menggunakan

Pre-Trained Model & Fine-Tuning Pendahuluan Pada studi kasus sebelumnya (MNIST), kita dapat membangun arsitektur CNN dari awal karena datasetnya relatif sederhana: gambar grayscale 28\times 28 piksel dan hanya memiliki 10 kelas. Namun, ketika kita berhadapan dengan data berwarna (RGB) beresolusi tinggi dan memiliki banyak kelas seperti pada dataset Oxford 102 Flower (102 kelas bunga) yang akan kita gunakan disini, membangun CNN dari nol bisa sangat sulit dan tidak efisien. Contoh gambar bunga pada dataset ini dapat dilihat pada Gambar 6.2 Untuk itu, kita gunakan pendekatan transfer learning: memanfaatkan model prala-

tih (pretrained) seperti ResNet18 yang sudah dilatih di ImageNet dan menyesuaikannya


untuk tugas baru ini. Kelebihan dari pendekatan ini adalah, kita tidak perlu melatih dengan data kita sendiri dari awal, melainkan kita dapat menggunakan model yang sudah terlatih (mungkin untuk pengenalan citra yang lain), dan kemudian melatihnya lagi lebih lanjut (fine-tune) untuk permasalahan yang ada di data kita. Kita bisa melakukan ini dengan: Freeze sebagian besar layer awal (fitur umum) Fine-tune layer akhir (khusus tugas/permasalahan kita) Menyiapkan Dataset dan Struktur Folder Dataset Oxford 102 Flower dapat diunduh dari:

https://www.robots.ox.ac.uk/~vgg/data/flowers/102/


Fine-Tuning Dataset ini terdiri dari 102 kategori bunga, masing-masing berisi antara 40-250 gambar. Untuk memudahkan persiapan data, kita bisa download data tersebut, beserta label dan pembagian (split) data secara langsung dari web dengan menggunakan perintah berikut pada notebook Python kita.

```bash
!wget
https://www.robots.ox.ac.uk/~vgg/data/flowers/102/102flowers.tgz
!wget
https://www.robots.ox.ac.uk/~vgg/data/flowers/102/imagelabels.mat
!wget
```

https://www.robots.ox.ac.uk/~vgg/data/flowers/102/setid.mat

Setelah itu, kita ekstrak data dengan menggunakan perintah

```bash
!tar xfz 102flowers.tgz
```

Setelah itu kita akan dapatkan sebuah folder baru bernama jpg berisi semua gambar-

gambar pada dataset Oxford Flower 102. Selanjutnya kita lakukan pelabelan dan pemisahan data menjadi data latih dan data validasi dengan menggunakan program berikut.

```python
import scipy.io
import os
import shutil
from pathlib import Path
from PIL import Image
# Path ke file dan gambar
img_dir = Path("jpg")
labels = scipy.io.loadmat("imagelabels.mat")["labels"][0]
setid = scipy.io.loadmat("setid.mat")
# Konversi 1-based indexing MATLAB ke 0-based Python
train_ids = setid["trnid"][0] - 1
val_ids = setid["valid"][0] - 1
test_ids = setid["tstid"][0] - 1
# Semua ID dan label
all_ids = list(range(len(labels)))
# Buat struktur direktori
for split, ids in [("train", train_ids), ("val", val_ids)]:
    for idx in ids:
        label = int(labels[idx])
        src = img_dir / f"image_{idx+1:05d}.jpg"
        dst_dir = Path(f"data/flowers/{split}/class_{label:03d}")
        dst_dir.mkdir(parents=True, exist_ok=True)
        shutil.copy(src, dst_dir / src.name)
```

Dari hasil pemanggilan kode di atas, maka kita akan mendapatkan sebuah folder baru

bernama data/flowers berisi semua file gambar yang ada di dataset tersebut, dan telah


dipisahkan menjadi data latih serta validasi, serta dilabeli dengan nama kelasnya. Melakukan Pelatihan Model Setelah data siap untuk digunakan, kita lakukan langkah-langkah untuk melatih dan fine-tune model pre-trained kita. Dalam hal ini, kita akan menggunakan Resnet18 yang tergolong dalam kelompok residual deep learning network. Resnet18 memiliki 18 layer, 17 yang pertama adalah convolutional layer, sedangkan layer terakhir adalah fully-connected. Resnet18 yang disediakan di pustaka Pytorch telah dilatih menggunakan dataset Image-

Net (https://www.image-net.org/). Oleh karena itu, model ini memiliki kemampuan


untuk menangkap berbagai fitur citra/gambar yang penting dan dapat digunakan pada proses transfer learning untuk menyelesaikan permasalahan klasifikasi citra yang lain. Pertama, kita buat fungsi untuk melakukan transformasi pada data yang akan diperlukan oleh Resnet18.

```python
import torch
import torchvision
import torchvision.transforms as transforms
from torchvision.datasets import ImageFolder
from torch.utils.data import DataLoader
from torchvision import models
import torch.nn as nn
import torch.optim as optim
import matplotlib.pyplot as plt
# Transformasi untuk data training (augmentasi) dan validasi
transform_train = transforms.Compose([
transforms.RandomResizedCrop(224),
transforms.RandomHorizontalFlip(),
transforms.ToTensor(),
transforms.Normalize(mean=[0.485, 0.456, 0.406],
std=[0.229, 0.224, 0.225])
])
transform_val = transforms.Compose([
transforms.Resize((224, 224)),
transforms.ToTensor(),
transforms.Normalize(mean=[0.485, 0.456, 0.406],
std=[0.229, 0.224, 0.225])
])
```

Kode di atas menyiapkan dua buah fungsi transformasi untuk data latih dan data validasi. Berikut penjelasan detail dari kedua fungsi transformasi tersebut.

Fine-Tuning

```text
1. transforms.RandomResizedCrop(224) Memotong bagian acak dari gambar asli
```

dan me-resize hasil potongan tersebut menjadi ukuran 224\times 224 piksel. Tujuannya: menambah variasi input dan membuat model lebih robust terhadap posisi objek.

```text
2. transforms.RandomHorizontalFlip() Membalik gambar secara horizontal dengan
```

probabilitas 0.5. Augmentasi ini membantu model tidak terlalu bergantung pada orientasi objek (misalnya, bunga bisa menghadap kiri atau kanan).

```text
3. transforms.ToTensor() Mengubah gambar PIL (Python Imaging Library) men-
```

jadi tensor PyTorch dengan ukuran [C, H, W] dan skala nilai piksel dari [0, 255] ke [0.0, 1.0].

```text
4. transforms.Normalize(mean, std) Melakukan normalisasi channel-wise (R, G,
```

B) menggunakan nilai rata-rata (mean) dan standar deviasi (std) tertentu. Nilai-

nilai mean dan std yang digunakan disini didapatkan dari data latih ImageNet yang


telah digunakan untuk melatih Resnet18.

5. Untuk transform_val yang akan diterapkan pada data validasi, tidak ada augmen-


tasi karena data validasi harus sesuai kondisi aslinya, namun tetap dilakukan resize dan normalisasi. Selanjutnya kita menyiapkan data untuk pelatihan dan mengambil model Resnet18 yang sudah pre-trained dari Pytorch. Pastikan untuk menjalankan kode ini pada mesin dengan kemampuan GPU yang mencukupi.

```python
# Load dataset training dan validasi
train_dataset = ImageFolder('data/flowers/train', transform=transform_train)
val_dataset = ImageFolder('data/flowers/val', transform=transform_val)
train_loader = DataLoader(train_dataset, batch_size=32, shuffle=True)
val_loader = DataLoader(val_dataset, batch_size=32, shuffle=False)
# Cek jumlah kelas
print(f"Jumlah kelas: {len(train_dataset.classes)}")
device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
model = models.resnet18(pretrained=True)
num_ftrs = model.fc.in_features
model.fc = nn.Linear(num_ftrs, 102)
# Oxford 102 = 102 kelas
model = model.to(device)
```

Selanjutnya kita definisikan fungsi untuk pelatihan (fine-tuning)dan validasi model.

```python
# Definisi fungsi loss dan optimizer
criterion = nn.CrossEntropyLoss()
optimizer = optim.Adam(model.parameters(), lr=0.001)
# Fungsi training
def train_one_epoch(model, loader, optimizer, criterion):

    model.train()
    running_loss = 0.0
    correct = 0
    total = 0
    for images, labels in loader:
        images, labels = images.to(device), labels.to(device)
        optimizer.zero_grad()
        outputs = model(images)
        loss = criterion(outputs, labels)
        loss.backward()
        optimizer.step()
        running_loss += loss.item()
        _, preds = torch.max(outputs, 1)
        correct += (preds == labels).sum().item()
        total += labels.size(0)
        acc = 100 * correct / total
        print(f"Train Loss: {running_loss:.4f}, Accuracy: {acc:.2f}%")
        # Fungsi validasi
def validate(model, loader, criterion):
    model.eval()
    total_loss = 0.0
    correct = 0
    total = 0
    with torch.no_grad():
        for images, labels in loader:
            images, labels = images.to(device), labels.to(device)
            outputs = model(images)
            loss = criterion(outputs, labels)
            total_loss += loss.item()
            _, preds = torch.max(outputs, 1)
            correct += (preds == labels).sum().item()
            total += labels.size(0)
            acc = 100 * correct / total
            print(f"Val Loss: {total_loss:.4f}, Accuracy: {acc:.2f}%")
```

Setelah semua siap, kita lakukan pelatihan.

```python
# Pelatihan selama beberapa epoch
for epoch in range(10):  # bisa diganti jadi 15-20 untuk hasil lebih baik
    print(f"Epoch {epoch + 1}")
    train_one_epoch(model, train_loader, optimizer, criterion)
    validate(model, val_loader, criterion)
```

Setelah kita jalankan proses pelatihan di atas, model akan mempelajari klasifikasi pada data baru ini, dan progress-nya dapat kita amati pada setiap epoch. Contoh hasil yang kita dapatkan mungkin seperti ini:

```text
Epoch 11
Train Loss: 32.6415, Accuracy: 74.22%
Val Loss: 61.4957, Accuracy: 53.53%
Epoch 12
Train Loss: 29.0871, Accuracy: 76.67%
Val Loss: 58.6292, Accuracy: 54.12%
Epoch 13
Train Loss: 25.5528, Accuracy: 78.14%
Val Loss: 71.5673, Accuracy: 47.94%
Epoch 14
Train Loss: 21.5676, Accuracy: 83.14%
Val Loss: 46.9770, Accuracy: 62.55%
Epoch 15
Train Loss: 21.4556, Accuracy: 82.16%
Val Loss: 55.5522, Accuracy: 59.41%
```

Dari hasil di atas, kita bisa mengamati: ⋄ Akurasi pelatihan meningkat stabil dari 74% ke 83% , ini menunjukkan model belajar dari data. ⋄ Namun, akurasi validasi cukup fluktuatif, dan bahkan sempat turun (epoch 13) , ini mengindikasikan potensi overfitting. ⋄ Akurasi validasi terbaik terjadi di epoch 14 (62.55%), yang cukup baik untuk awal, tapi masih banyak ruang untuk peningkatan.

5. Evaluasi dan Interpretasi Hasil Setelah proses pelatihan selesai, langkah berikutnya adalah melakukan evaluasi model terhadap data validasi. Kita tidak hanya melihat akurasi, tetapi juga ingin memahami bagaimana model memprediksi masing-masing kelas. Berikut adalah cuplikan kode Python untuk menyimpan model terbaik (dengan akurasi validasi tertinggi):

```python
best_acc = 0.0
for epoch in range(epochs):
    train_loss, train_acc = train_model(...)
    val_loss, val_acc = evaluate_model(...)

    if val_acc > best_acc:
        best_acc = val_acc
        torch.save(model.state_dict(), "best_model.pth")
        print(f"Model saved with accuracy: {val_acc:.4f}")
```

Setelah model terbaik disimpan, kita dapat melakukan evaluasi yang lebih rinci seperti classification report dan confusion matrix.

```python
from sklearn.metrics import classification_report, confusion_matrix
import seaborn as sns
import matplotlib.pyplot as plt
# Inference pada data validasi
model.eval()
all_preds = []
all_labels = []
with torch.no_grad():
    for images, labels in val_loader:
        images = images.to(device)
        outputs = model(images)
        _, preds = torch.max(outputs, 1)
        all_preds.extend(preds.cpu().numpy())
        all_labels.extend(labels.numpy())
        # Report klasifikasi
        print(classification_report(all_labels, all_preds))
        # Confusion Matrix
        cm = confusion_matrix(all_labels, all_preds)
        plt.figure(figsize=(12, 10))
        sns.heatmap(cm, annot=False, cmap='Blues', fmt='d')
        plt.title("Confusion Matrix")
        plt.xlabel("Predicted Label")
        plt.ylabel("True Label")
        plt.tight_layout()
        plt.show()
```

Kode di atas akan menampilkan hasil seperti di bawah ini.

```text
accuracy
0.61
1020
macro avg
0.70
0.61
0.60
1020
weighted avg
0.70
0.61
0.60
1020
```

yang menunjukkan akurasi sekitar 60% pada data validasi, dengan confusion matrix seperti ditunjukkan pada Gambar 6.3. Catatan: Report klasifikasi akan memberikan metrik seperti precision, recall, dan F1-score untuk masing-masing kelas, sedangkan confusion matrix membantu kita memahami kelas mana yang sering keliru diprediksi.

Fine-Tuning Gambar 6.3. Confusion Matrix hasil pengujian Resnet18 pada dataset Oxford Flower

dengan LSTM Analisis Hasil dan Saran Peningkatan Model pretrained seperti ResNet-18 sudah cukup baik memberikan akurasi validasi > 60% dalam 10 - 15 epoch. Namun demikian, masih banyak ruang untuk peningkatan, misalnya: ⋄ Unfreeze beberapa layer awal secara bertahap (layer-wise unfreezing) agar model dapat menyesuaikan diri lebih baik dengan domain bunga. ⋄ Data augmentasi tambahan seperti random rotation, color jitter, dan brightness adjustment. ⋄

Penyesuaian learning rate, misalnya dengan torch.optim.lr_scheduler untuk


decay otomatis. ⋄ Transfer learning dari model lebih besar, seperti ResNet50 atau EfficientNet, jika sumber daya memadai. Eksperimen lebih lanjut sangat disarankan untuk mencapai performa yang optimal.

## 6.3 Studi Kasus: Analisis Sentimen dengan LSTM

Dalam studi kasus ini, kita akan melatih model LSTM sederhana untuk melakukan analisis sentimen terhadap teks ulasan. Model akan menerima teks sebagai input dan memprediksi apakah ulasan tersebut bersentimen positif atau negatif. Kita menggunakan dataset IMDB (ulasan film) yang sudah cukup dikenal untuk tugas ini.

1. Persiapan dan Pembacaan Dataset

Dataset IMDB dapat diunduh dari berbagai sumber (misalnya melalui keras.datasets).


Namun di sini kita akan menggunakan versi CSV yang tersedia secara publik dan lebih mudah diproses. Data ini dapat didownload misalnya dari:

https://huggingface.co/datasets/stanfordnlp/imdb
Dataset tersebut berisi dua kolom, yaitu kolom review (teks ulasan dalam bahasa

Inggris) dan kolom `sentiment` (bernilai `'positive'` atau `'negative'`). Gambar 6.4 me-

nunjukkan beberapa contoh isi data tersebut. Setelah mendownload dan menempatkan file CSV ke lokasi yang sesuai, gunakan perintah berikut untuk membaca data.

```python
import pandas as pd
import numpy as np
import torch
from sklearn.model_selection import train_test_split
import matplotlib.pyplot as plt
import seaborn as sns
# Load dataset
df = pd.read_csv("imdb_sentiment.csv")
# pastikan file ada di path ini
print(df.head())
```
