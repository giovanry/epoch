---
moduleId: "modul-5"
chapterSlug: "05-penerapan-rnn-dan-lstm-dalam-nlp"
chapterNumber: 5
title: "Penerapan RNN dan LSTM dalam NLP"
authors: "Tim Pembina IOAI Indonesia"
edition: "Juli 2025"
language: "id"
estimatedMinutes: 11
sourcePdfUrl: "https://ioai.toki.id/assets/modul/Modul_5_IOAI__Pengenalan_Pengolahan_Bahasa_Alami__NLP_.pdf"
---

# Bab 5: Penerapan RNN dan LSTM dalam NLP

## 5.1 Pendahuluan dan Kaitan dengan NLP

Recurrent Neural Network (RNN) dan Long Short-Term Memory (LSTM) merupakan jenis arsitektur jaringan saraf tiruan yang dirancang untuk menangani data sekuensial. Dalam konteks Natural Language Processing (NLP), kedua model ini sangat berguna karena bahasa merupakan data sekuensial: urutan kata mempengaruhi makna. Contoh aplikasi RNN dan LSTM dalam NLP meliputi: ⋄ Analisis sentimen (memprediksi apakah sebuah ulasan bernada positif atau negatif) ⋄ Pengenalan entitas (Named Entity Recognition) ⋄ Penerjemahan mesin ⋄ Pembuatan teks otomatis Meskipun model seperti Transformer telah menjadi standar saat ini, RNN dan LSTM tetap relevan sebagai dasar yang kuat untuk memahami bagaimana model memproses sekuens teks.

## 5.2 Analisis Sentimen dengan LSTM

Pada bagian ini, kita akan membuat model klasifikasi sentimen sederhana menggunakan arsitektur LSTM untuk memproses ulasan film dari IMDb. Dataset IMDb berisi sekitar 50.000 ulasan film yang diberi label positif atau negatif.

### 5.2.1 Langkah-langkah Analisis Sentimen

1. Pra-pemrosesan data: ⋄ Tokenisasi dan padding ⋄ Membuat indeks kata ⋄ Membagi data menjadi train/test

2. Membangun model LSTM: ⋄ Embedding layer ⋄ LSTM layer ⋄ Fully connected (linear) + sigmoid

3. Melatih dan menguji model

### 5.2.2 Contoh Kode PyTorch

Listing 5.1. Model LSTM untuk Sentimen Analisis IMDb

```python
import torch
import torch . nn as nn
```

from torchtext . legacy import data , datasets

```python
# Setup
```

TEXT = data . Field ( tokenize=' spacy ' , tokenizer_language='en_core_web_sm ' , in LABEL = data . LabelField ( dtype=torch . float ) train_data , test_data = datasets .IMDB. s p l i t s (TEXT, LABEL)

```python
# Build vocab
```

TEXT. build_vocab ( train_data , max_size=10000) LABEL. build_vocab ( train_data )

```python
# DataLoader
```

train_iter , t est_it er = data . BucketIterator . s p l i t s (( train_data , test_data ) , batch_size =64, sort_within_batch=True , device=' cuda ' )

```python
# Define model
class SentimentLSTM(nn . Module ) :
def __init__( s e l f ,
```

vocab_size , embed_dim , hidden_dim ) : super ( ) . __init__ () s e l f . embedding = nn . Embedding( vocab_size , embed_dim) s e l f . lstm = nn .LSTM(embed_dim , hidden_dim ) s e l f . fc = nn . Linear ( hidden_dim , 1) s e l f . sigmoid = nn . Sigmoid ()

```python
def forward ( s e l f ,
```

text , text_lengths ) : embedded = s e l f . embedding ( text ) packed = nn . u t i l s . rnn . pack_padded_sequence (embedded , text_lengths ) _, ( hidden , _) = s e l f . lstm ( packed ) return s e l f . sigmoid ( s e l f . fc ( hidden [ -1]))

```python
# I n s t a n t i a t e and train
```

model = SentimentLSTM( len (TEXT. vocab ) , 100 , 128). to ( ' cuda ' ) c r i t e r i o n = nn . BCELoss () optimizer = torch . optim .Adam( model . parameters ( ) ) Kode ini hanya menampilkan struktur awal. Untuk pelatihan penuh, kita perlu me-

```python
nambahkan loop train() dan evaluate() dengan epoch, akurasi, dan perhitungan loss.
```

### 5.2.3 Catatan Penting

⋄ Perhatikan pemrosesan urutan panjang , LSTM sangat sensitif terhadap panjang sekuens. ⋄ Pastikan padding dilakukan dengan benar dan panjang sekuens digunakan saat packing. ⋄ Kita bisa menggunakan pretrained word embeddings seperti GloVe untuk hasil lebih baik.

## 5.3 Text Generation menggunakan RNN

Salah satu aplikasi menarik dari model RNN adalah pembuatan teks otomatis (text generation), di mana model dilatih untuk mempelajari pola dari urutan teks dan menghasilkan teks baru yang menyerupai data pelatihan.

### 5.3.1 Prinsip Dasar Text Generation

Model RNN untuk text generation dilatih untuk memprediksi karakter atau kata berikutnya berdasarkan konteks sebelumnya. Misalnya, jika diberikan awalan "Once upon a", model akan memprediksi karakter atau kata berikutnya untuk melanjutkan kalimat tersebut. Dua pendekatan umum: ⋄ Character-level generation: memprediksi karakter demi karakter. ⋄ Word-level generation: memprediksi kata demi kata.

### 5.3.2 Langkah Umum

1. Ambil sebuah teks korpus dan lakukan tokenisasi.

2. Bentuk pasangan input-output untuk pelatihan (misal: input = "I am go", target = "am goi").

3. Bangun model RNN atau LSTM.

4. Lakukan pelatihan untuk meminimalkan kesalahan prediksi karakter/word berikutnya.

5. Gunakan model untuk menghasilkan teks secara autoregresif.

### 5.3.3 Contoh Implementasi PyTorch (Karakter-level)

Penerapan RNN dan LSTM dalam NLP Listing 5.2. Text Generation RNN dengan karakter

```python
import torch ,
```

torch . nn as nn

```python
import numpy as np
```

text = " h e l l o ␣world , ␣t h i s ␣i s ␣a␣demo␣for ␣text ␣generation " chars = sorted ( set ( text )) char2idx = {c : i for i , c in enumerate( chars )} idx2char = { i : c for c , i in char2idx . items ()}

```python
# Encode
```

t e x t encoded = [ char2idx [ c ]

```python
for c in text ]
# Hyperparameter
```

seq_length = 10 X = [ ] Y = [ ] for i in range( len ( encoded ) -seq_length ) : X. append ( encoded [ i : i+seq_length ] ) Y. append ( encoded [ i +1: i+seq_length +1]) X = torch . tensor (X) Y = torch . tensor (Y)

```python
# Model
class CharRNN(nn . Module ) :
def __init__( s e l f ,
```

vocab_size , hidden_size ) : super ( ) . __init__ () s e l f . embed = nn . Embedding( vocab_size , hidden_size ) s e l f . rnn = nn .RNN( hidden_size , hidden_size , batch_first=True ) s e l f . fc = nn . Linear ( hidden_size , vocab_size )

```python
def forward ( s e l f , x ,
```

hidden=None ) : x = s e l f . embed(x) out , hidden = s e l f . rnn (x , hidden ) out = s e l f . fc ( out )

```python
return out ,
```

hidden model = CharRNN( len ( chars ) , 64) loss_fn = nn . CrossEntropyLoss () optimizer = torch . optim .Adam( model . parameters () , l r =0.01)

```python
# Training (1 epoch contoh )
```

for i in range (100): out , _ = model (X) l o s s = loss_fn ( out . view(-1, len ( chars )) , Y. view ( -1)) optimizer . zero_grad ()

### Many-to-Many

Penerapan RNN dan LSTM dalam NLP l o s s . backward () optimizer . step ()

### 5.3.4 Hasil dan Eksperimen

Setelah pelatihan, kita bisa melakukan sampling dengan memulai dari karakter acuan (misalnya "t"), dan mengulang langkah memprediksi karakter berikutnya untuk membentuk teks baru. Model ini bersifat sederhana, namun sudah mampu menunjukkan bagaimana teks dapat dihasilkan oleh mesin. Untuk hasil lebih realistis, LSTM dan korpus yang lebih besar (misalnya teks Shakespeare atau berita) bisa digunakan.

### 5.3.5 Catatan Tambahan

⋄ Untuk word-level generation, kita bisa mengganti tokenisasi dari karakter menjadi kata. ⋄ Temperature sampling dan beam search dapat digunakan untuk meningkatkan kualitas teks.

## 5.4 Model Many-to-One dan Many-to-Many

Dalam pemodelan sekuensial menggunakan RNN atau LSTM, struktur input-output dari data menentukan arsitektur yang digunakan. Dua arsitektur yang paling umum adalah many-to-one dan many-to-many.

### 5.4.1 Many-to-One

Model many-to-one adalah arsitektur di mana masukan berupa rangkaian token (kata atau karakter), namun hanya menghasilkan satu output. Ini umum digunakan dalam: ⋄ Klasifikasi teks: seperti analisis sentimen. ⋄ Prediksi label tunggal: seperti deteksi emosi dalam kalimat. Contoh:

```python
[I am very happy today] \to Positive
```

Pada implementasi, RNN/LSTM akan membaca seluruh input sequence, dan hidden state terakhir digunakan sebagai representasi untuk menghasilkan output.

### 5.4.2 Many-to-Many

Dalam model many-to-many, baik input maupun output berupa urutan. Ini digunakan dalam: ⋄ Named Entity Recognition (NER) ⋄ Part-of-Speech (POS) tagging

Penerapan RNN dan LSTM dalam NLP Models ⋄ Machine Translation Contoh:

```python
[Saya tinggal di Jakarta] \to [PRON VERB ADP PROPN]
```

Pada implementasi, model memberikan prediksi untuk setiap elemen input, seringkali

```python
dengan satu layer nn.Linear yang mengubah hidden state menjadi output label/token.
```

### 5.4.3 Variasi Arsitektur Many-to-Many

⋄ Input dan output panjangnya sama: Seperti dalam tagging. ⋄ Input dan output panjangnya berbeda: Diperlukan mekanisme tambahan seperti encoder-decoder (misalnya dalam translation).

### 5.4.4 Contoh Kode PyTorch (Many-to-One)

Listing 5.3. Contoh struktur Many-to-One dengan PyTorch

```python
class SentimentLSTM(nn . Module ) :
def __init__( s e l f ,
```

vocab_size , hidden_dim ) : super ( ) . __init__ () s e l f . embedding = nn . Embedding( vocab_size , hidden_dim ) s e l f . lstm = nn .LSTM( hidden_dim , hidden_dim , batch_first=True ) s e l f . fc = nn . Linear ( hidden_dim , 1)

```python
def forward ( s e l f , x ) :
```

x = s e l f . embedding (x) _, (hn , _) = s e l f . lstm (x)

```python
# ambil hidden
```

s t a t e terakhir out = torch . sigmoid ( s e l f . fc (hn . squeeze ( 0 ) ) )

```python
return out
```

### 5.4.5 Catatan Tambahan

Pemahaman struktur input-output sangat penting dalam membangun model NLP yang sesuai dengan tugas yang ingin diselesaikan. Beberapa model modern seperti encoderdecoder Transformer juga mengikuti prinsip dasar ini.

## 5.5 Fine-tuning dan Pre-trained LSTM Models

Dalam banyak kasus, melatih model RNN atau LSTM dari awal memerlukan data dan waktu komputasi yang besar. Oleh karena itu, pendekatan yang umum digunakan adalah memanfaatkan model yang telah dilatih sebelumnya (pre-trained) dan melakukan fine-tuning agar model dapat menyesuaikan diri dengan data dan tugas baru.

Models Penerapan RNN dan LSTM dalam NLP

### 5.5.1 Apa itu Pre-trained Model?

Pre-trained model adalah model neural network yang telah dilatih pada dataset besar dan umum, misalnya korpus Wikipedia, berita, atau koleksi teks lainnya. Model ini telah mempelajari representasi umum dari bahasa dan dapat digunakan kembali untuk berbagai tugas.

### 5.5.2 Fine-tuning

Fine-tuning adalah proses menyempurnakan bobot pre-trained model pada dataset spesifik. Dalam konteks LSTM untuk NLP, langkah-langkahnya biasanya sebagai berikut:

1. Ambil model LSTM yang telah dilatih sebelumnya.

2. Ganti atau tambahkan layer output akhir untuk disesuaikan dengan jumlah kelas pada tugas baru.

3. Lakukan pelatihan kembali dengan laju belajar yang lebih kecil. Catatan: Fine-tuning berbeda dengan feature extraction, karena bobot dari model lama ikut diperbarui (bukan hanya digunakan sebagai fitur tetap).

### 5.5.3 Contoh Implementasi Fine-tuning

Sebagai ilustrasi, kita akan menggunakan model LSTM pre-trained untuk bahasa Inggris

```python
(misalnya dari repositori seperti torchtext), dan menyesuaikannya untuk tugas analisis
```

sentimen. Listing 5.4. Struktur Fine-tuning LSTM

```python
class FineTuneLSTM(nn . Module ) :
def __init__( s e l f ,
```

pretrained_lstm , hidden_dim ) : super ( ) . __init__ () s e l f . embedding = pretrained_lstm . embedding s e l f . lstm = pretrained_lstm . lstm s e l f . fc = nn . Linear ( hidden_dim , 1)

```python
# disesuaikan dengan tugas
```

baru

```python
def forward ( s e l f , x ) :
```

x = s e l f . embedding (x) _, (hn , _) = s e l f . lstm (x)

```python
return torch . sigmoid ( s e l f . fc (hn . squeeze ( 0 ) ) )
```

### 5.5.4 Sumber Pre-trained LSTM

Beberapa sumber yang menyediakan pre-trained LSTM antara lain: ⋄ TorchText - menyediakan embedding + LSTM siap pakai. ⋄ GloVe - embedding pre-trained untuk kata, bisa digunakan bersama LSTM. ⋄ Model-model open-source di Hugging Face (meskipun sebagian besar berbasis Transformer, ada juga versi RNN lama).

Penerapan RNN dan LSTM dalam NLP Models

### 5.5.5 Kapan Fine-tuning Berguna?

⋄ Saat dataset pelatihan sangat kecil. ⋄ Saat ingin memanfaatkan pengetahuan linguistik umum dari model besar. ⋄ Saat ingin menghemat waktu pelatihan.

### 5.5.6 Catatan Akhir

Dengan teknik fine-tuning, siswa dapat memanfaatkan kekuatan model besar tanpa harus melatih dari awal. Ini menjadi jembatan penting menuju penggunaan arsitektur modern seperti Transformer.
