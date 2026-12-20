---
moduleId: "modul-5"
chapterSlug: "04-word-embedding"
chapterNumber: 4
title: "Word Embedding"
authors: "Tim Pembina IOAI Indonesia"
edition: "Juli 2025"
language: "id"
estimatedMinutes: 8
sourcePdfUrl: "https://ioai.toki.id/assets/modul/Modul_5_IOAI__Pengenalan_Pengolahan_Bahasa_Alami__NLP_.pdf"
---

# Bab 4: Word Embedding

## 4.1 Representasi Kata dengan Word Embedding

### 4.1.1 Mengapa Representasi Kata dalam Bentuk Vektor Dibutuhkan?

Dalam pemrosesan bahasa alami (Natural Language Processing), model machine learning tidak dapat memahami kata-kata secara langsung. Kata-kata dalam bentuk teks harus direpresentasikan dalam bentuk numerik agar bisa diproses oleh algoritma. Salah satu cara paling sederhana untuk merepresentasikan kata adalah dengan menggunakan one-hot encoding. Pada pendekatan ini, setiap kata dalam kosakata diwakili oleh vektor yang memiliki panjang sebesar jumlah total kata, dan hanya satu elemen yang bernilai 1 (posisi kata tersebut), sementara sisanya 0. Contoh: ⋄

```python
["kucing", "anjing", "burung"] \Rightarrow
```

- "kucing": [1, 0, 0] - "anjing": [0, 1, 0] - "burung": [0, 0, 1] Namun, one-hot encoding memiliki beberapa kekurangan: ⋄ Ukuran vektor sangat besar (sparse) jika kosakata banyak. ⋄ Tidak menangkap hubungan atau kedekatan semantik antar kata. ⋄ Semua kata dianggap berjarak sama (tidak ada struktur makna). Untuk mengatasi masalah tersebut, dikembangkan teknik representasi kata dalam bentuk dense vector, yang kita kenal sebagai word embedding. Embedding memungkinkan kita untuk memetakan kata-kata ke dalam ruang vektor berdimensi rendah (misal 50, 100, atau 300) di mana kata-kata yang memiliki makna serupa akan memiliki vektor yang berdekatan. Gambar 4.1 mengilustrasikan hasil word embedding.

### 4.1.2 Word2Vec

Word2Vec adalah salah satu algoritma populer untuk menghasilkan word embedding, dikembangkan oleh tim Google pada tahun 2013. Inti dari Word2Vec adalah melatih

Embedding Gambar 4.1. Ilustrasi hasil word embedding

Embedding jaringan saraf kecil untuk mempelajari vektor representasi kata berdasarkan konteksnya dalam kalimat. Word2Vec memiliki dua arsitektur utama:

1. Continuous Bag of Words (CBOW): memprediksi kata berdasarkan konteks sekitarnya.

2. Skip-Gram: memprediksi konteks berdasarkan kata pusat. Contoh Skip-Gram: Kalimat: "Saya makan nasi goreng enak sekali" Kata target: "nasi", kontekstual: ["makan", "goreng"] Model akan belajar bahwa "nasi" sering muncul dekat dengan "makan" dan "goreng". CBOW vs Skip-Gram: ⋄ CBOW cenderung lebih cepat dan bekerja baik untuk dataset besar. ⋄ Skip-Gram lebih baik untuk menangkap kata-kata yang jarang (rare words). Contoh Implementasi Word2Vec dengan Gensim: Listing 4.1. Pelatihan Word2Vec dengan Gensim from gensim . models import Word2Vec

```python
# Dataset
```

k e c i l untuk contoh sentences = [ [ " saya " , " suka " , "makan" , " nasi " ] , [ "makan" , " nasi " , " goreng " , " enak " ] , [ " burung " , " terbang " , " t i n g g i " ] , [ " kucing " , " b e r l a r i " , " cepat " ] ]

```python
# Latih model Skip-Gram
```

model = Word2Vec( sentences , vector_size =50, window=2, sg=1, min_count=1)

```python
# Ambil vektor
```

dari kata print ( model .wv[ 'makan ' ] )

```python
# Cek kata
```

terdekat print ( model .wv. most_similar ( 'makan ' )) Keterangan parameter: ⋄

```python
vector_size: jumlah dimensi vektor (embedding size)
```

⋄

```python
window: jumlah kata konteks di sekitar target
```

⋄

```python
sg=1: gunakan skip-gram (jika 0 maka CBOW)
```

⋄

```python
min_count: frekuensi minimum kata agar disertakan dalam model
```

Setelah pelatihan, setiap kata dalam kosakata akan memiliki representasi vektor berdimensi tetap. Vektor-vektor ini dapat digunakan dalam berbagai tugas NLP seperti klasifikasi teks, analisis sentimen, dan lain-lain.

Embedding

### 4.1.3 GloVe (Global Vectors for Word Representation)

GloVe merupakan metode representasi kata yang dikembangkan oleh tim Stanford. Berbeda dari Word2Vec yang bersifat prediktif (berbasis konteks lokal), GloVe menggunakan pendekatan statistik global dengan menghitung frekuensi ko-occurence antar kata di seluruh korpus. Inti dari GloVe adalah membangun sebuah matriks co-occurrence X berukuran V \times V (dengan V adalah ukuran kosakata), di mana Xij menunjukkan seberapa sering kata j muncul dalam konteks kata i. Kemudian, dilakukan faktorisasi logaritmik dari matriks ini untuk mencari vektor representasi dari setiap kata. Secara sederhana, GloVe meminimalkan fungsi kesalahan sebagai berikut: J = i,j=1 f (Xij)

w⊤ i ˜wj + bi + ˜bj -log Xij Di mana: ⋄ wi dan ˜wj adalah vektor representasi kata dan konteksnya ⋄ bi dan ˜bj adalah bias ⋄ f adalah fungsi penimbang (weighting function) Keunggulan GloVe: ⋄ Lebih stabil dibanding Word2Vec pada dataset besar ⋄ Mampu menangkap informasi semantik global antar kata Menggunakan Pretrained GloVe Embedding Kita bisa langsung menggunakan pretrained GloVe (contoh: 50D, 100D, 300D) yang tersedia secara publik: Listing 4.2. Memuat GloVe Pretrained Embedding

```python
import numpy as np
# Load pretrained GloVe ( misal :
```

glove .6B.100 d . t x t ) embedding_dict = {} with open( " glove .6B.100d . txt " , ' r ' , encoding=" utf -8" ) as f : for l i n e in f : values = l i n e . s p l i t () word = values [ 0 ] vector = np . asarray ( values [ 1 : ] , dtype=' flo at32 ' ) embedding_dict [ word ] = vector

```python
# Lihat
```

vektor dari kata tertentu print ( embedding_dict [ " king " ] )

Embedding

### 4.1.4 Visualisasi dan Aplikasi Word Embedding

Word embedding dapat divisualisasikan dengan mereduksi dimensi vektor (biasanya dari 100-300 dimensi) ke dalam 2 dimensi menggunakan teknik seperti PCA atau t-SNE. Listing 4.3. Visualisasi Word Embedding dengan t- SNE from sklearn . manifold import TSNE

```python
import matplotlib . pyplot as
```

plt

```python
# P i l i h
```

kata-kata untuk d i v i s u a l i s a s i k a n words = [ " king " , " queen " , "man" , "woman" , " apple " , " banana " , " f r u i t " , " cat " vectors = [ embedding_dict [ word ]

```python
for word in words ]
# Gunakan t-SNE untuk
```

reduksi dimensi tsne = TSNE( n_components=2, random_state=0) X_tsne = tsne . fit_transform ( vectors )

```python
# Visualisasikan
```

plt . f i g u r e ( f i g s i z e =(8, 6))

```python
for i , word in enumerate( words ) :
```

plt . s c a t t e r (X_tsne [ i , 0] , X_tsne [ i , 1 ] ) plt . annotate (word , (X_tsne [ i , 0] , X_tsne [ i , 1 ] ) ) plt . t i t l e ( " V i s u a l i s a s i ␣Word␣Embedding␣dengan␣t-SNE" ) plt . show () Aplikasi Word Embedding: ⋄ Sebagai input layer untuk model neural network (RNN, LSTM, Transformer) ⋄

```python
Analogi semantik: king - man + woman = queen
```

⋄ Mengukur kesamaan kata dengan cosine similarity Contoh menghitung kemiripan kata: Listing 4.4. Cosine Similarity Word Embedding

```python
from numpy import dot
```

from numpy . l i n a l g import norm def cosine_similarity (v1 , v2 ) :

```python
return dot (v1 ,
```

v2 ) / (norm( v1 ) ∗norm( v2 )) print ( cosine_similarity ( embedding_dict [ " king " ] , embedding_dict [ " queen " ] ) )

### 4.1.5 Pre-trained Embedding dan Integrasi dengan PyTorch

Word embedding yang telah dilatih sebelumnya (pre-trained embedding) seperti Word2Vec dan GloVe dapat digunakan langsung sebagai input untuk model berbasis deep learning, seperti RNN, LSTM, dan Transformer.

Embedding

```python
Dalam PyTorch, kita dapat menggunakan kelas nn.Embedding untuk menyimpan
```

dan mengakses embedding kata. Untuk memanfaatkan embedding yang telah dilatih

```python
sebelumnya, kita dapat memuat vektor ke dalam layer nn.Embedding secara manual.
```

Berikut adalah contoh langkah-langkah memuat embedding GloVe ke dalam model PyTorch: Listing 4.5. Menggunakan Pre-trained Embedding dalam PyTorch

```python
import torch
import torch . nn as nn
# Misalnya vocab dan embedding_dict sudah
```

dibuat dari sebelumnya vocab = [ " king " , " queen " , "man" , "woman" , " apple " ] embedding_dim = 100

```python
# Buat matrix embedding
```

sesuai urutan vocab embedding_matrix = torch . zeros (( len ( vocab ) , embedding_dim ))

```python
for i , word in enumerate( vocab ) :
```

embedding_matrix [ i ] = torch . tensor ( embedding_dict [ word ] )

```python
# Buat layer
```

embedding dan masukkan pre-trained weights embedding_layer = nn . Embedding . from_pretrained ( embedding_matrix )

```python
# Gunakan untuk lookup
```

kata ke indeks ( misalnya " king " di index 0) index = torch . tensor ( [ 0 ] ) print ( embedding_layer ( index ))

```python
# h a s i l :
```

tensor ukuran [1 , 100] Catatan: ⋄

```python
from_pretrained(...) membuat layer yang sudah berisi bobot embedding dari
```

awal. ⋄ Jika kita ingin layer embedding ini tidak dilatih ulang selama training, tambahkan

```python
parameter freeze=True.
```

⋄ Jika kosakata terlalu besar, kita hanya perlu memuat kata-kata yang paling sering muncul saja. Dengan teknik ini, kita bisa menghemat waktu pelatihan dan memperoleh performa yang lebih baik, terutama jika dataset pelatihan kecil.
