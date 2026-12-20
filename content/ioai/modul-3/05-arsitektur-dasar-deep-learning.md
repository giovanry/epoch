---
moduleId: "modul-3"
chapterSlug: "05-arsitektur-dasar-deep-learning"
chapterNumber: 5
title: "Arsitektur Dasar Deep Learning"
authors: "Tim Pembina IOAI Indonesia"
edition: "Juli 2025"
language: "id"
estimatedMinutes: 18
sourcePdfUrl: "https://ioai.toki.id/assets/modul/Modul_3_IOAI__Pengenalan_Deep_Learning.pdf"
---

# Bab 5: Arsitektur Dasar Deep Learning

Pendahuluan Seiring berkembangnya deep learning, para peneliti AI mengembangkan berbagai jenis arsitektur jaringan saraf yang disesuaikan dengan karakteristik data yang berbeda. Beberapa arsitektur paling berpengaruh dan digunakan luas hingga kini meliputi: ⋄ Convolutional Neural Networks (CNN): untuk pengolahan gambar dan video ⋄ Recurrent Neural Networks (RNN): untuk data berurutan seperti teks dan suara ⋄ Long Short-Term Memory (LSTM) dan GRU: varian dari RNN untuk mengatasi kendala jangka panjang ⋄ Autoencoder: arsitektur yang digunakan untuk representasi laten, reduksi dimensi dan pemodelan unsupervised ⋄ Transformer: arsitektur yang saat ini mendominasi NLP dan multimodal AI Dalam bab ini, kita akan mulai dengan membahas CNN, dan dilanjutkan dengan RNN, LSTM & GRU serta Autoencoder. Transformer akan dibahas pada modul berikutnya.

## 5.1 Convolutional Neural Networks (CNN)

### 5.1.1 Motivasi dan Intuisi

Convolutional Neural Network (CNN) merupakan arsitektur jaringan saraf yang dirancang khusus untuk menangani data citra atau data lain yang memiliki struktur spasial. Pada MLP, semua neuron saling terhubung, sehingga jumlah parameter menjadi sangat besar dan tidak efisien untuk data berdimensi tinggi seperti gambar. CNN mengatasi masalah ini dengan menggunakan konsep filter (atau kernel) yang berukuran kecil dan digeser (sliding) pada input. Filter ini mendeteksi pola lokal seperti tepi, sudut, atau tekstur. Dengan cara ini, CNN mampu mengekstraksi fitur penting secara otomatis dan efisien. Contoh intuitif: Jika MLP "melihat seluruh gambar sekaligus", maka CNN seperti "melihat gambar menggunakan jendela kecil" lalu mencatat bagian penting dari gambar tersebut satu per satu. CNN juga memiliki keunggulan berupa:

Arsitektur Dasar Deep Learning (CNN) Gambar 5.1. Ilustrasi CNN untuk pengenalan tulisan angka (Sumber:https://saturncloud.io/) ⋄ Jumlah parameter lebih sedikit (karena parameter dibagi antar posisi) ⋄ Lebih tahan terhadap pergeseran atau rotasi kecil pada gambar ⋄ Dapat menangkap informasi spasial secara bertingkat Gambar 5.1 menunjukkan arsitektur sebuah CNN untuk pengenalan angka dari tulisan tangan.

### 5.1.2 Struktur CNN

Sebuah jaringan CNN terdiri dari beberapa lapisan utama yang bekerja bersama untuk mengekstraksi dan memproses informasi dari input citra:

1. Lapisan Konvolusi (Convolutional Layer) Melakukan operasi konvolusi antara input dan filter (kernel) berukuran kecil (misalnya 3x3 atau 5x5). Setiap filter bertugas mendeteksi pola tertentu, dan hasilnya disebut feature map.

2. Fungsi Aktivasi Biasanya digunakan fungsi ReLU (Rectified Linear Unit) untuk memperkenalkan non-linearitas, yang memungkinkan jaringan belajar pola kompleks.

3. Lapisan Pooling (Pooling Layer) Pooling mengecilkan dimensi spasial dari feature map, sehingga mengurangi jumlah parameter dan memperkuat ketahanan terhadap pergeseran. Contohnya adalah max pooling dan average pooling.

4. Lapisan Fully Connected (Dense Layer) Setelah beberapa lapisan konvolusi dan pooling, hasilnya diubah menjadi vektor

(CNN) Arsitektur Dasar Deep Learning dan diteruskan ke lapisan dense seperti pada MLP untuk prediksi akhir. Struktur umum CNN dapat divisualisasikan sebagai berikut:

Input Image \to [Conv \to ReLU \to Pool]\times n \to Flatten \to Dense \to Output


Contoh jaringan CNN pada dataset MNIST (citra digit 28x28): ⋄ Conv2D: 32 filter 3x3 ⋄ ReLU ⋄ MaxPooling 2x2 ⋄ Conv2D: 64 filter 3x3 ⋄ ReLU ⋄ MaxPooling 2x2 ⋄ Flatten ⋄ Dense: 128 neuron ⋄ Output layer: 10 neuron (softmax)

### 5.1.3 Operasi Konvolusi

Operasi konvolusi merupakan inti dari CNN. Ia mengambil input berupa matriks (biasanya representasi citra), lalu menggeser filter (kernel) kecil untuk menghasilkan fitur baru. Filter berukuran 3x3 atau 5x5 ini secara sistematis digeser (stride) ke seluruh bagian citra dan dikalikan elemen demi elemen dengan area lokal pada citra. Secara matematis, untuk input citra dua dimensi I dan filter K ukuran f \times f, output dari operasi konvolusi di titik (i, j) adalah: S (i, j) = f-1 m=0 f-1 n=0 I (i + m, j + n) \cdot K (m, n) Misalnya, input citra 5x5 dan filter 3x3: I =     , K =   -1 -1 -1   Langkah pertama (pada pojok kiri atas input): S (0, 0) = (1 \cdot 1) + (2 \cdot 0) + (0 \cdot -1) + (4 \cdot 1) + (1 \cdot 0) + (0 \cdot -1) + (1 \cdot 1) + (2 \cdot 0) + (3 \cdot -1) = 1 + 0 + 0 + 4 + 0 + 0 + 1 + 0 -3 = 3

Arsitektur Dasar Deep Learning (CNN) Operasi ini diulang untuk setiap posisi filter di seluruh area input. Hasil akhirnya disebut feature map. 5.1.3.0.1 Catatan tentang Padding dan Stride ⋄ Padding: menambahkan batas nol di tepi input agar ukuran output tetap sama dengan input. ⋄ Stride: menentukan seberapa jauh filter digeser. Stride 1 = geser 1 piksel; Stride 2 = geser 2 piksel, dan seterusnya.

### 5.1.4 Pooling

Pooling adalah proses untuk mengecilkan dimensi spasial dari feature map yang dihasilkan oleh lapisan konvolusi. Tujuan utama pooling adalah untuk: ⋄ Mengurangi jumlah parameter dan komputasi ⋄ Membuat representasi fitur menjadi lebih stabil terhadap perubahan kecil seperti pergeseran dan rotasi ⋄ Menghindari overfitting dengan menyederhanakan informasi Jenis pooling yang paling umum adalah:

1. Max Pooling: memilih nilai maksimum dari sebuah jendela lokal, misalnya 2x2

2. Average Pooling: menghitung rata-rata dari elemen dalam jendela lokal Contoh Max Pooling dengan jendela 2x2 dan stride 2 pada matriks 4x4: Input =     Output (Max Pooling) = " # Pooling tidak memiliki parameter yang perlu dipelajari. Ia hanya menerapkan operasi statistik sederhana untuk memperkecil representasi spasial tanpa mengubah jumlah channel (kedalaman) data. Lapisan pooling biasanya ditempatkan setelah satu atau dua lapisan konvolusi untuk mengontrol dimensi keluaran dari jaringan.

### 5.1.5 Contoh Arsitektur CNN dan Implementasi (dengan PyTorch)

Sebagai contoh implementasi CNN, kita akan membangun jaringan konvolusi sederhana menggunakan PyTorch untuk dataset MNIST.

### Struktur CNN

Arsitektur model:

(CNN) Arsitektur Dasar Deep Learning ⋄ Conv2D: 32 filter 3x3, activation ReLU ⋄ MaxPool2D: 2x2 ⋄ Conv2D: 64 filter 3x3, activation ReLU ⋄ MaxPool2D: 2x2 ⋄ Flatten ⋄ Dense (Linear): 128 neuron, ReLU ⋄ Output layer: 10 neuron (Softmax untuk klasifikasi digit 0-9) Kode Implementasi (dengan PyTorch)

```python
import torch
import torch.nn as nn
import torch.nn.functional as F
from torchvision import datasets, transforms
from torch.utils.data import DataLoader
# Transformasi data: normalisasi ke [0,1] dan ubah ke tensor
transform = transforms.Compose([
    transforms.ToTensor()
])
# Load dataset MNIST
train_data = datasets.MNIST(root='./data',
    train=True, download=True, transform=transform)
test_data = datasets.MNIST(root='./data',
    train=False, download=True, transform=transform)
train_loader = DataLoader(train_data, batch_size=64, shuffle=True)
test_loader = DataLoader(test_data, batch_size=64)
# Definisi CNN
class CNN(nn.Module):
    def __init__(self):
        super(CNN, self).__init__()
        self.conv1 = nn.Conv2d(1, 32, 3)
        # input channel 1 (grayscale), output 32
        self.pool = nn.MaxPool2d(2, 2)
        self.conv2 = nn.Conv2d(32, 64, 3)
        self.fc1 = nn.Linear(64 * 5 * 5, 128)
        self.fc2 = nn.Linear(128, 10)
    def forward(self, x):
        x = self.pool(F.relu(self.conv1(x)))
        # [batch, 32, 13, 13]
        x = self.pool(F.relu(self.conv2(x)))
        # [batch, 64, 5, 5]
        x = x.view(-1, 64 * 5 * 5)
        # Flatten
        x = F.relu(self.fc1(x))
```

```python
x = self.fc2(x)
return x
# Inisialisasi model, loss, optimizer
model = CNN()
criterion = nn.CrossEntropyLoss()
optimizer = torch.optim.Adam(model.parameters(), lr=0.001)
# Training loop (sederhana)
for epoch in range(5):
    running_loss = 0.0
    for images, labels in train_loader:
        optimizer.zero_grad()
        outputs = model(images)
        loss = criterion(outputs, labels)
        loss.backward()
        optimizer.step()
        running_loss += loss.item()
        print(f"Epoch {epoch+1}, Loss: {running_loss/len(train_loader):.4f}")
```

Model ini dapat diperluas lebih lanjut dengan menambahkan dropout, batch normalization, atau data augmentation jika dibutuhkan.

## 5.2 Recurrent Neural Networks

Recurrent Neural Networks (RNN) adalah arsitektur jaringan saraf yang dirancang khusus untuk menangani data yang bersifat sekuensial, seperti teks, suara, sinyal waktu, atau data deret waktu lainnya. Berbeda dengan jaringan feedforward biasa (seperti MLP atau CNN), RNN memiliki koneksi berulang yang memungkinkan informasi dari waktu sebelumnya memengaruhi keluaran saat ini (Gambar 5.2). Dalam arsitektur RNN, keluaran dari satu langkah waktu akan menjadi masukan tambahan untuk langkah waktu berikutnya. Dengan demikian, RNN dapat memiliki memori terhadap elemen-elemen sebelumnya dalam urutan. Perhatikan Gambar 5.3 yang menunjukkan operasi yang terjadi ketika kita "membentangkan" (unroll) operasi yang dilakukan RNN dalam sumbu waktu. Definisi Model RNN Secara matematis, RNN memproses input sekuensial x(t) pada waktu ke-t dengan rumus: h(t) = \sigma

Whxx(t) + Whhh(t-1) + bh

y(t) = Whyh(t) + by Dengan: ⋄ x(t) = input pada waktu ke-t

Arsitektur Dasar Deep Learning Gambar 5.2. Feedforward NN vs RNN (sumber:ibm.com) Gambar 5.3. Unroll operasi RNN (sumber: ibm.com)

Arsitektur Dasar Deep Learning Sederhana ⋄ h(t) = hidden state pada waktu ke-t ⋄ y(t) = output pada waktu ke-t ⋄ Whx, Whh, Why = matriks bobot ⋄ bh, by = bias ⋄ \sigma = fungsi aktivasi, biasanya tanh atau ReLU Masalah pada RNN Sederhana Meskipun RNN dapat menangani sekuens pendek, model ini memiliki keterbatasan dalam mengingat dependensi jangka panjang. Hal ini disebabkan oleh masalah vanishing gradient saat proses backpropagation melalui waktu (Backpropagation Through Time / BPTT). Gradien yang sangat kecil akan membuat bobot tidak ter-update dengan baik, menyebabkan hilangnya memori jangka panjang. Masalah ini mendorong pengembangan varian RNN yang lebih kompleks seperti LS- TM dan GRU yang akan dibahas di bab berikutnya.

## 5.3 Contoh Implementasi RNN Sederhana

Sebagai ilustrasi sederhana, kita akan menggunakan RNN untuk memprediksi kelanjutan dari deret sinus. Ini adalah contoh klasik yang menunjukkan bagaimana RNN mempelajari pola berurutan. Persiapan Data: Deret Sinus

```python
import numpy as np
import torch
from torch import nn
import matplotlib.pyplot as plt
# Bangkitkan data sinus
x = np.linspace(0, 100, 1000)
y = np.sin(x)
# Normalisasi ke bentuk [batch, time_step, feature]
def create_sequences(data, seq_length):
    sequences = []
    targets = []
    for i in range(len(data) - seq_length):
        sequences.append(data[i:i+seq_length])
        targets.append(data[i+seq_length])
        return np.array(sequences), np.array(targets)
    SEQ_LEN = 50
    X, Y = create_sequences(y, SEQ_LEN)
    X = X[..., np.newaxis]
    # tambahkan dimensi fitur
```

Sederhana Arsitektur Dasar Deep Learning

```python
# Convert to tensor
X_tensor = torch.tensor(X, dtype=torch.float32)
Y_tensor = torch.tensor(Y, dtype=torch.float32).unsqueeze(1)
```

Model RNN dengan PyTorch

```python
class SimpleRNN(nn.Module):
    def __init__(self, input_size=1, hidden_size=20, output_size=1):
        super(SimpleRNN, self).__init__()
        self.rnn = nn.RNN(input_size, hidden_size, batch_first=True)
        self.fc = nn.Linear(hidden_size, output_size)
    def forward(self, x):
        out, _ = self.rnn(x)
        out = self.fc(out[:, -1, :])
        # Ambil hanya output terakhir
        return out
        model = SimpleRNN()
        criterion = nn.MSELoss()
        optimizer = torch.optim.Adam(model.parameters(), lr=0.01)
```

Training Model

```python
EPOCHS = 30
for epoch in range(EPOCHS):
    output = model(X_tensor)
    loss = criterion(output, Y_tensor)
    optimizer.zero_grad()
    loss.backward()
    optimizer.step()
    if epoch % 5 == 0:
        print(f"Epoch {epoch}, Loss: {loss.item():.4f}")
```

Plot Hasil Prediksi

```python
# Prediksi
predicted = model(X_tensor).detach().numpy()
plt.figure(figsize=(10,4))
plt.plot(Y, label='Asli')
plt.plot(predicted, label='Prediksi')
plt.legend()
plt.title("Prediksi Deret Sinus dengan RNN")
plt.show()
```

Arsitektur Dasar Deep Learning Gambar 5.4. Ilustrasi struktur LSTM (sumber: colah.github.io) Model ini secara kasar mempelajari pola sinusoidal dan menunjukkan bagaimana RNN dapat digunakan untuk memahami struktur sekuens. Selanjutnya, kita akan membahas varian yang lebih canggih dari RNN, yaitu LSTM dan GRU, yang dapat mengatasi kelemahan RNN klasik dalam menangani dependensi jangka panjang.

## 5.4 LSTM

Motivasi: Mengatasi Vanishing Gradient pada RNN Seperti telah dijelaskan sebelumnya, RNN klasik memiliki kelemahan dalam mempertahankan informasi jangka panjang karena terjadinya vanishing gradient selama pelatihan menggunakan Backpropagation Through Time (BPTT). Hal ini membuat RNN sulit mempelajari ketergantungan jangka panjang antar elemen sekuens. Untuk mengatasi hal ini, Hochreiter dan Schmidhuber (1997) memperkenalkan Long Short-Term Memory (LSTM) yang memperkenalkan gating mechanism untuk mengatur aliran informasi. Arsitektur Internal LSTM Gambar 5.4 adalah ilustrasi struktur LSTM. LSTM memiliki 4 komponen utama: ⋄ Forget Gate (ft): Memutuskan informasi mana dari cell state sebelumnya yang akan dibuang. ⋄ Input Gate (it): Memutuskan informasi baru apa yang akan ditambahkan ke cell state.

Arsitektur Dasar Deep Learning ⋄ Candidate Memory ( ˜Ct): Representasi baru dari informasi yang akan ditambahkan. ⋄ Output Gate (ot): Memutuskan bagian mana dari cell state yang akan dikeluarkan sebagai output (hidden state). Persamaan Perhitungan LSTM ft = \sigma (Wf \cdot [ht-1, xt] + bf) it = \sigma (Wi \cdot [ht-1, xt] + bi) ˜Ct = tanh (WC \cdot [ht-1, xt] + bC) Ct = ft ⊙Ct-1 + it ⊙˜Ct ot = \sigma (Wo \cdot [ht-1, xt] + bo) ht = ot ⊙tanh (Ct) Dengan: ⋄ xt : input pada waktu ke-t ⋄ ht-1 : hidden state sebelumnya ⋄ Ct-1 : cell state sebelumnya ⋄ Ct : cell state saat ini ⋄ ht : hidden state saat ini (juga output) ⋄ W∗dan b∗: bobot dan bias untuk masing-masing gate ⋄ \sigma : sigmoid, ⊙: perkalian elemenwise Penjelasan Aliran Informasi

1. Forget Gate (ft) menentukan berapa banyak informasi dari memori sebelumnya (Ct-1) yang dilupakan.

2. Input Gate dan Candidate (it dan ˜Ct) menentukan berapa banyak informasi baru ( ˜Ct) yang ditambahkan ke memori saat ini (Ct).

3. Output Gate (ot) menentukan bagian dari memori Ct yang akan diproyeksikan menjadi output ht. Struktur ini memungkinkan gradien mengalir secara lebih stabil dalam waktu, sehingga LSTM mampu mengingat informasi dalam urutan panjang. Ilustrasi Naratif Misalnya kita memproses kalimat: "Dia memakan apel karena dia lapar." Ketika kita sampai pada kata "dia" yang kedua, LSTM dapat mengingat bahwa "dia" sebelumnya adalah subjek kalimat, dan mempertahankan informasi ini dalam cell state. Gate diatur sedemikian rupa agar memori ini tidak dibuang terlalu awal.

Arsitektur Dasar Deep Learning PyTorch

## 5.5 Contoh Implementasi LSTM dengan PyTorch

Berikut ini adalah implementasi model LSTM menggunakan PyTorch untuk memprediksi nilai dari fungsi sinusoidal.

1. Persiapan Data: Deret Sinus

```python
import numpy as np
import torch
from torch import nn
import matplotlib.pyplot as plt
# Membuat data sinus
x = np.linspace(0, 100, 1000)
y = np.sin(x)
# Membuat sequence input dan target
def create_sequences(data, seq_len):
    X = []
    Y = []
    for i in range(len(data) - seq_len):
        X.append(data[i:i+seq_len])
        Y.append(data[i+seq_len])
        return np.array(X), np.array(Y)
    SEQ_LEN = 50
    X, Y = create_sequences(y, SEQ_LEN)
    # Tambahkan dimensi batch dan fitur
    X = X[..., np.newaxis]
    Y = Y[..., np.newaxis]
    X_tensor = torch.tensor(X, dtype=torch.float32)
    Y_tensor = torch.tensor(Y, dtype=torch.float32)
```

2. Arsitektur LSTM

```python
class LSTMModel(nn.Module):
    def __init__(self, input_size=1, hidden_size=50,
        num_layers=1, output_size=1):
        super(LSTMModel, self).__init__()
        self.lstm = nn.LSTM(input_size, hidden_size,
            num_layers, batch_first=True)
        self.fc = nn.Linear(hidden_size, output_size)
    def forward(self, x):
        lstm_out, _ = self.lstm(x)
        # ignore hidden state
```

```python
output = self.fc(lstm_out[:, -1, :])
# Ambil output waktu terakhir
return output
model = LSTMModel()
```

3. Training Model

```python
criterion = nn.MSELoss()
optimizer = torch.optim.Adam(model.parameters(), lr=0.01)
EPOCHS = 30
for epoch in range(EPOCHS):
    output = model(X_tensor)
    loss = criterion(output, Y_tensor)
    optimizer.zero_grad()
    loss.backward()
    optimizer.step()
    if epoch % 5 == 0:
        print(f"Epoch {epoch}, Loss: {loss.item():.4f}")
```

4. Visualisasi Hasil

```python
# Prediksi
model.eval()
with torch.no_grad():
    predicted = model(X_tensor).numpy()
    plt.figure(figsize=(10,4))
    plt.plot(Y.flatten(), label='Asli')
    plt.plot(predicted.flatten(), label='Prediksi')
    plt.legend()
    plt.title("Prediksi Deret Sinus dengan LSTM")
    plt.show()
```

Model ini menunjukkan bahwa LSTM mampu menangkap pola berulang dalam data sekuensial dengan memori yang lebih panjang dibandingkan RNN biasa.

## 5.6 Gated Recurrent Unit (GRU)

Motivasi dan Struktur Dasar Gated Recurrent Unit (GRU) diperkenalkan oleh Cho et al. (2014) sebagai alternatif yang lebih ringan dari LSTM. GRU memiliki struktur yang lebih sederhana karena hanya

Arsitektur Dasar Deep Learning menggunakan dua buah gate: update gate (zt) dan reset gate (rt), serta tidak memiliki cell state terpisah. Semua informasi disimpan langsung dalam hidden state (ht). Persamaan Perhitungan GRU zt = \sigma (Wz \cdot [ht-1, xt] + bz) rt = \sigma (Wr \cdot [ht-1, xt] + br) ˜ht = tanh (Wh \cdot [rt ⊙ht-1, xt] + bh) ht = (1 -zt) ⊙ht-1 + zt ⊙˜ht Keterangan: ⋄ xt : input saat t ⋄ ht-1 : hidden state sebelumnya ⋄ ˜ht : kandidat hidden state ⋄ zt : update gate, menentukan seberapa banyak informasi baru akan ditambahkan ⋄ rt : reset gate, mengatur berapa banyak informasi lama yang dilupakan ⋄ ⊙: perkalian elemenwise Perbandingan GRU vs LSTM GRU dapat digunakan ketika efisiensi komputasi lebih diprioritaskan dan hasil empirisnya cukup baik. Namun, pada tugas dengan dependensi jangka sangat panjang, LSTM masih menjadi pilihan utama. Implementasi GRU dengan PyTorch Kita akan menggunakan kembali dataset sinusoidal yang telah digunakan sebelumnya, namun mengganti arsitektur dari LSTM menjadi GRU.

```python
class GRUModel(nn.Module):
    def __init__(self, input_size=1,
        hidden_size=50, num_layers=1, output_size=1):
        super(GRUModel, self).__init__()
        self.gru = nn.GRU(input_size, hidden_size,
            num_layers, batch_first=True)
        self.fc = nn.Linear(hidden_size, output_size)
    def forward(self, x):
        out, _ = self.gru(x)
        out = self.fc(out[:, -1, :])
        return out
        model = GRUModel()
```

Prosedur pelatihan dan evaluasi sama seperti LSTM. Hasil prediksi dari GRU biasanya cukup sebanding dengan LSTM dalam tugas sederhana seperti ini, namun dengan waktu pelatihan yang sedikit lebih cepat.

| Fitur | LSTM | GRU |
| --- | --- | --- |
| Jumlah gate | Memiliki tiga ger- bang utama: for- get, input, dan ou- tput. Masing-masing mengatur aliran in- formasi secara eks- plisit. | Hanya menggunakan dua gerbang: update dan reset, membuat struktur lebih seder- hana. |
| Memori eksplisit | Menggunakan cell state terpisah seba- gai memori jangka panjang. | Tidak memiliki cell state; hanya hidden state yang digunak- an sebagai memori. |
| Kompleksitas parameter | Lebih kompleks dengan lebih banyak parameter karena memiliki lebih ba- nyak gerbang. | Lebih ringan seca- ra komputasi karena jumlah parameter le- bih sedikit. |
| Waktu pelatihan | Sedikit lebih lambat karena kompleksitas internal. | Lebih cepat dilatih dalam kebanyakan kasus. |
| Kemampuan modeling sekuens panjang | Sangat baik da- lam menangkap dependensi jangka panjang. | Umumnya cukup ba- ik, namun dalam be- berapa kasus perfor- ma lebih rendah di- banding LSTM. |

Arsitektur Dasar Deep Learning Tabel 5.1. Perbandingan antara LSTM dan GRU

## 5.7 Autoencoder

Autoencoder adalah jenis jaringan neural yang dirancang untuk mempelajari representasi (encoding) dari data input, biasanya untuk tujuan reduksi dimensi (serupa dengan PCA) atau denoising (mengurangi noise pada data). Jaringan ini terdiri dari dua bagian utama: ⋄ Encoder: memetakan data input ke representasi berdimensi lebih rendah. ⋄ Decoder: merekonstruksi kembali data input dari representasi tersebut. Arsitektur Autoencoder Struktur dasar Autoencoder adalah jaringan simetris yang terdiri dari: ⋄ Input layer ⋄ Hidden layer (bottleneck) ⋄ Output layer (berusaha merekonstruksi input)

Arsitektur Dasar Deep Learning Gambaran umum arsitektur: Input \to Encoder \to Bottleneck \to Decoder \to Reconstruction Autoencoder dilatih untuk meminimalkan loss antara input dan hasil rekonstruksi, biasanya menggunakan Mean Squared Error (MSE): L = 1 n n i=1 (xi -ˆxi)2 Implementasi Autoencoder Sederhana (PyTorch)

Kita akan membuat Autoencoder untuk dataset MNIST. Data digit (28x28) akan diencode


menjadi vektor berdimensi kecil (32) dan kemudian direkonstruksi.

```python
import torch
import torch.nn as nn
import torchvision
import torchvision.transforms as transforms

# 1. Load dataset
transform = transforms.ToTensor()
train_dataset = torchvision.datasets.MNIST(
    root='./data', train=True, transform=transform, download=True
)
train_loader = torch.utils.data.DataLoader(
    train_dataset, batch_size=128, shuffle=True
)

# 2. Definisikan arsitektur Autoencoder
class Autoencoder(nn.Module):
    def __init__(self):
        super().__init__()
        self.encoder = nn.Sequential(
            nn.Flatten(),
            nn.Linear(28 * 28, 128),
            nn.ReLU(),
            nn.Linear(128, 32),
            nn.ReLU(),
        )
        self.decoder = nn.Sequential(
            nn.Linear(32, 128),
            nn.ReLU(),
            nn.Linear(128, 28 * 28),
            nn.Sigmoid(),  # karena pixel [0, 1]
            nn.Unflatten(1, (1, 28, 28)),
        )

    def forward(self, x):
        x = self.encoder(x)
        x = self.decoder(x)
        return x

model = Autoencoder()
```

Training Autoencoder

```python
# 3. Training
criterion = nn.MSELoss()
optimizer = torch.optim.Adam(model.parameters(), lr=0.001)
for epoch in range(10):
    for img, _ in train_loader:
        output = model(img)
        loss = criterion(output, img)
        optimizer.zero_grad()
        loss.backward()
        optimizer.step()
        print(f"Epoch {epoch+1}, Loss: {loss.item():.4f}")
```

Dari hasil training ini, kita telah mendapatkan sebuah model Autoencoder yang dapat mengkodekan/mentransformasikan data asli (gambar ukuran 28 \times 28 = 784 piksel) menjadi vektor berukuran 32. Visualisasi Rekonstruksi

```python
import matplotlib.pyplot as plt
# Ambil sample dari data
images, _ = next(iter(train_loader))
reconstructed = model(images)
# Plot asli vs hasil rekonstruksi
plt.figure(figsize=(10, 4))
for i in range(6):
    # Original
    plt.subplot(2, 6, i+1)
    plt.imshow(images[i][0].detach().numpy(), cmap='gray')
    plt.axis('off')
    # Reconstructed
    plt.subplot(2, 6, i+7)
    plt.imshow(reconstructed[i][0].detach().numpy(), cmap='gray')
    plt.axis('off')
    plt.suptitle("Original vs Reconstructed")
    plt.tight_layout()
    plt.show()
```

Dari proses di atas, kita akan mendapatkan representasi gambar/citra hasil rekonstruksi dari encoding yang dilakukan oleh Autoencoder yang kita latih. Gambar 5.5

Arsitektur Dasar Deep Learning Gambar 5.5. Gambar asli vs hasil rekonstruksi dari

## Autoencoder

menunjukkan contoh perbandingan gambar asli dibandingkan dengan gambar hasil rekonstruksi dari encoding yang dihasilkan Autoencoder. Encoding dari Autoencoder dapat digunakan sebagai representasi fitur untuk tugas lain seperti klasifikasi atau clustering. Namun, karena Autoencoder dilatih tanpa label, representasi ini tidak selalu optimal untuk membedakan kelas. Kita akan mempelajari pendekatan yang lebih efektif dalam modul-modul berikutnya. Referensi dan Bahan Bacaan Lanjutan ⋄ Neural Networks and Deep Learning by Michael Nielsen Buku online yang sangat baik untuk pemula, membahas ANN dan backpropagation secara intuitif.

http://neuralnetworksanddeeplearning.com/


⋄ Sklearn Neural Network (MLPClassifier) Dokumentasi resmi scikit-learn untuk MLP.

https://scikit-learn.org/stable/modules/neural_networks_supervised.html


⋄ 3Blue1Brown - Neural Networks Series (YouTube) Visualisasi konsep backpropagation dan jaringan saraf secara menarik.

https://www.3blue1brown.com/topics/neural-networks


⋄ CS231n - Convolutional Neural Networks for Visual Recognition (Stanford) Materi kuliah klasik dari Stanford, dengan penjelasan rinci dan gambar.

https://cs231n.github.io/convolutional-networks/


⋄ PyTorch Official - Training a Classifier with CNN Tutorial resmi membuat CNN dengan PyTorch.

https://pytorch.org/tutorials/beginner/blitz/cifar10_tutorial.html


⋄ Machine Learning Mastery - CNN for Beginners Panduan praktis untuk membangun CNN dari awal.

https://machinelearningmastery.com/


⋄ Colah's Blog - Understanding LSTM Networks Penjelasan visual dan intuitif mengenai LSTM oleh Christopher Olah.

https://colah.github.io/posts/2015-08-Understanding-LSTMs/


Arsitektur Dasar Deep Learning ⋄ PyTorch Official Tutorials - Sequence Modeling with LSTM/GRU Tutorial resmi PyTorch mengenai penggunaan LSTM dan GRU dalam modeling sekuens.

https://pytorch.org/tutorials/beginner/nlp/sequence_models_tutorial.html


⋄ Deep Learning Book by Ian Goodfellow (Bab 10) Buku ini menyediakan penjelasan teoretis tentang RNN, LSTM dan GRU.

https://www.deeplearningbook.org/


⋄ CS231n - Stanford CNN Course (Winter 2020) Meski berfokus pada Computer Vision, banyak bahasan tentang arsitektur neural network yang relevan.

https://cs231n.github.io/


⋄ Towards Data Science - Blog tentang LSTM dan GRU Artikel-artikel populer tentang penerapan dan penjelasan LSTM dan GRU.

https://towardsdatascience.com/
