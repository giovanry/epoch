---
moduleId: "modul-5"
chapterSlug: "06-transformer-dan-arsitektur-modern-dalam-nlp"
chapterNumber: 6
title: "Transformer dan Arsitektur Modern dalam NLP"
authors: "Tim Pembina IOAI Indonesia"
edition: "Juli 2025"
language: "id"
estimatedMinutes: 9
sourcePdfUrl: "https://ioai.toki.id/assets/modul/Modul_5_IOAI__Pengenalan_Pengolahan_Bahasa_Alami__NLP_.pdf"
---

# Bab 6: Transformer dan Arsitektur Modern dalam NLP

Transformer dan Arsitektur Modern dalam NLP Transformer merupakan tonggak penting dalam perkembangan pemrosesan bahasa alami (NLP). Diperkenalkan oleh Vaswani et al. pada tahun 2017 dalam paper berjudul "Attention is All You Need", arsitektur ini menggantikan struktur berurutan (seperti RNN/LSTM) dengan pendekatan berbasis self-attention, sehingga memungkinkan pelatihan paralel yang lebih efisien dan performa yang lebih unggul.

## 6.1 Pendahuluan

Sebelum Transformer diperkenalkan, model RNN dan LSTM mendominasi bidang NLP. Namun, model-model tersebut memiliki keterbatasan: ⋄ Sulit menangkap dependensi jangka panjang dalam teks. ⋄ Latihan dilakukan secara sekuensial (tidak paralel). ⋄ Waktu pelatihan lambat pada dataset besar. Transformer mengatasi masalah ini dengan pendekatan self-attention yang dapat menghitung hubungan antara kata-kata secara langsung tanpa harus memproses secara berurutan.

## 6.2 Arsitektur Dasar Transformer

Arsitektur Transformer terdiri dari dua komponen utama: ⋄ Encoder: Mengubah input teks menjadi representasi yang kaya makna. ⋄ Decoder: Menggunakan representasi ini untuk menghasilkan output teks (pada tugas seperti machine translation). Setiap encoder dan decoder terdiri dari: ⋄ Multi-head Self-Attention Layer ⋄ Feedforward Neural Network (FFN)

Transformer dan Arsitektur Modern dalam NLP ⋄ Layer Normalization dan Residual Connection

### 6.2.1 Skema Arsitektur

(Sumber: Vaswani et al., 2017)

### 6.2.2 Detail Proses

⋄ Input Embedding: Setiap kata dikonversi menjadi vektor embedding. ⋄ Positional Encoding: Karena tidak ada urutan dalam self-attention, informasi posisi kata ditambahkan. ⋄ Self-Attention: Menentukan bobot antara setiap kata dan kata lain dalam kalimat. ⋄ FFN: Layer neural biasa untuk memperkaya representasi.

### 6.2.3 Formulasi Self-Attention

Misalkan kita punya input vektor x1, x2, ..., xn. Self-attention menghitung:

Attention Transformer dan Arsitektur Modern dalam NLP Attention (Q, K, V ) = softmax QKT \sqrt{}dk ! dengan: ⋄ Q = XW Q (Query) ⋄ K = XW K (Key) ⋄ V = XW V (Value) Catatan: Semua kata saling "melihat" dan saling mempengaruhi berdasarkan skor kesamaan antara query dan key.

## 6.3 Self-Attention dan Multi-Head Attention

### 6.3.1 Self-Attention

Self-attention adalah mekanisme inti dari arsitektur Transformer. Tujuan utama dari self-attention adalah menangkap hubungan antara kata-kata dalam sebuah kalimat, tak peduli seberapa jauh jaraknya satu sama lain. Misalnya pada kalimat: "Dia meletakkan bukunya di atas meja karena itu sangat berat." Kata "itu" mengacu pada "buku", dan hubungan ini bisa terlewat oleh model sekuensial tradisional. Dengan self-attention, model dapat memberikan bobot tinggi pada kata "buku" ketika memproses "itu". Formulasi matematisnya: Attention (Q, K, V ) = softmax QKT \sqrt{}dk ! di mana: ⋄ Q (query), K (key), dan V (value) adalah representasi dari input yang telah diproyeksikan melalui matriks pembelajaran. ⋄ dk adalah dimensi dari vektor key. ⋄ Fungsi softmax digunakan untuk mendapatkan bobot distribusi perhatian terhadap seluruh token dalam input.

### 6.3.2 Multi-Head Attention

Satu perhatian (attention head) mungkin hanya menangkap satu jenis hubungan (misalnya, ketergantungan subjek-predikat). Untuk memperkaya representasi, Transformer menggunakan beberapa "kepala" perhatian secara paralel, disebut multi-head attention. Secara umum: MultiHead (Q, K, V ) = Concat (head1, ..., headh) W O di mana headi = Attention

QW Q i , KW K i , V W V i

Transformer dan Arsitektur Modern dalam NLP Setiap kepala belajar bobot perhatian secara berbeda, dan hasilnya digabungkan lalu diproyeksikan ulang.

### 6.3.3 Keunggulan Self-Attention

⋄ Non-sekuensial: Semua kata dalam input dapat diproses secara paralel. ⋄ Efektif untuk dependensi panjang: Tidak terpengaruh oleh jarak kata dalam kalimat. ⋄ Fleksibel dan adaptif: Hubungan antar kata ditentukan oleh data.

### 6.3.4 Contoh Visualisasi Attention

Visualisasi attention sering ditampilkan sebagai heatmap, di mana setiap baris menunjukkan kata yang sedang diproses, dan setiap kolom menunjukkan bobot perhatian terhadap kata lain. (Contoh visualisasi hubungan kata dalam kalimat menggunakan self-attention.)

## 6.4 Positional Encoding

### 6.4.1 Mengapa Positional Encoding Dibutuhkan?

Salah satu perbedaan utama antara arsitektur Transformer dan model sekuensial seperti RNN atau LSTM adalah bahwa Transformer tidak memiliki urutan bawaan. Artinya, Transformer tidak tahu urutan kata-kata dalam kalimat secara alami, karena semua token diproses secara paralel. Untuk mengatasi hal ini, Transformer menggunakan positional encoding , yaitu informasi posisi yang ditambahkan ke embedding tiap token agar model tetap dapat memahami urutan kata dalam kalimat.

### 6.4.2 Formulasi Positional Encoding

Dalam makalah asli Transformer ("Attention is All You Need"), positional encoding diberikan secara deterministik dengan fungsi sinus dan cosinus: PE(pos,2i) = sin

pos 100002i/dmodel

PE(pos,2i+1) = cos

pos 100002i/dmodel

di mana: ⋄ pos adalah posisi token dalam urutan, ⋄ i adalah dimensi embedding, ⋄ dmodel adalah dimensi total embedding. Fungsi sinus dan cosinus digunakan karena sifat periodiknya dan kemampuannya untuk merepresentasikan berbagai skala posisi. Kombinasi nilai pada tiap dimensi ini memungkinkan model membedakan posisi satu kata dari yang lain.

### 6.4.3 Visualisasi Positional Encoding

Gambar di atas memperlihatkan representasi sinusoidal dari beberapa dimensi embedding untuk setiap posisi dalam urutan.

### 6.4.4 Alternatif Positional Encoding

Dalam praktik modern, banyak model besar (seperti BERT dan GPT) menggunakan learnable positional embedding, yaitu vektor posisi yang dipelajari selama pelatihan, bukan ditentukan secara tetap. Hal ini membuat model lebih fleksibel untuk data yang lebih bervariasi. , Catatan: Positional encoding ditambahkan secara langsung ke embedding input sebelum masuk ke layer self-attention. "'latex

Transformer dan Arsitektur Modern dalam NLP Transformer Contoh Implementasi Positional Encoding (Opsional) Berikut ini contoh implementasi sederhana positional encoding sinusoidal dalam Python:

```python
import numpy as np
import matplotlib . pyplot as
```

plt

```python
def positional_encoding (max_len , d_model ) :
```

pe = np . zeros (( max_len , d_model ))

```python
for pos in range(max_len ) :
```

for i in range (0 , d_model , 2 ) : angle = pos / np . power (10000 , (2 ∗i )/d_model) pe [ pos , i ] = np . sin ( angle ) i f i + 1 < d_model : pe [ pos , i + 1] = np . cos ( angle )

```python
return pe
```

pe = positional_encoding (50 , 16) plt . f i g u r e ( f i g s i z e =(10 , 6)) plt . imshow( pe , aspect=' auto ' , cmap=' coolwarm ' ) plt . xlabel ( " Embedding␣Dimensions " ) plt . ylabel ( " Position " ) plt . t i t l e ( " Positional ␣Encoding␣Visualization " ) plt . colorbar () plt . show ()

## 6.5 Arsitektur Encoder-Decoder Transformer

### 6.5.1 Struktur Umum

Arsitektur Transformer terdiri dari dua bagian utama: ⋄ Encoder, yang memproses input sequence (misalnya kalimat dalam bahasa sumber). ⋄ Decoder, yang menghasilkan output sequence (misalnya terjemahan ke bahasa target). Setiap bagian terdiri dari beberapa layer identik (biasanya 6 atau lebih), dan masingmasing layer memiliki struktur modular.

Transformer Transformer dan Arsitektur Modern dalam NLP Gambar 6.1. Struktur Encoder-Decoder Transformer (sumber: HunggingFace.com)

### 6.5.2 Komponen Encoder

Setiap layer encoder terdiri dari dua sublayer:

1. Multi-head self-attention layer: memungkinkan setiap posisi dalam input memperhatikan posisi lainnya.

2. Feedforward layer: jaringan saraf sederhana dua lapis yang diterapkan secara identik ke setiap posisi. Setiap sublayer dibungkus dengan residual connection dan layer normalization.

### 6.5.3 Komponen Decoder

Setiap layer decoder terdiri dari tiga sublayer:

1. Masked multi-head self-attention: hanya memperhatikan token sebelumnya untuk menjaga sifat autoregresif.

2. Multi-head attention terhadap output encoder: decoder memperhatikan seluruh output encoder.

3. Feedforward layer seperti pada encoder.

### 6.5.4 Self-Attention dan Masking

Untuk menjaga agar output pada posisi t dalam decoder tidak dapat melihat kata-kata setelahnya (agar tidak "mencontek"), digunakan teknik masking, yaitu menyetel nilai attention ke -\infty(dan setelah softmax menjadi 0) untuk token-token masa depan.

### 6.5.5 Output Model

Hasil akhir dari decoder diteruskan ke sebuah layer linear dan fungsi softmax untuk menghasilkan distribusi probabilitas atas kosakata.

Transformer dan Arsitektur Modern dalam NLP Transformer

### 6.5.6 Kelebihan Arsitektur Ini

Arsitektur Transformer unggul karena: ⋄ Seluruh input dapat diproses secara paralel (tidak seperti RNN). ⋄ Mampu menangkap hubungan jarak jauh antar token berkat mekanisme attention. ⋄ Skalabilitas tinggi dan mudah diparalelkan pada hardware modern (GPU/TPU).

## 6.6 Pra-pelatihan dan Fine-Tuning Transformer

### 6.6.1 Pra-pelatihan (Pretraining)

Model Transformer modern biasanya dilatih melalui dua tahap utama:

1. Pra-pelatihan: model dilatih pada dataset besar tanpa label menggunakan tugastugas sederhana, seperti: ⋄ Masked Language Modeling (MLM) - seperti pada BERT: beberapa token disembunyikan dan model dilatih untuk memprediksi token yang hilang. ⋄ Causal Language Modeling (CLM) - seperti pada GPT: model memprediksi token berikutnya dari urutan sebelumnya.

2. Tujuannya adalah agar model belajar representasi bahasa umum yang dapat diterapkan ke berbagai tugas NLP.

### 6.6.2 Fine-Tuning

Setelah pra-pelatihan, model dilatih ulang (fine-tuning) pada dataset yang lebih kecil dan spesifik, seperti: ⋄ Analisis sentimen ⋄ Klasifikasi topik ⋄ Named Entity Recognition ⋄ Question answering Fine-tuning dilakukan dengan menambahkan layer klasifikasi sederhana di atas output Transformer dan melatih seluruh model atau hanya sebagian layer.

### 6.6.3 Contoh Model Populer

⋄ BERT (Bidirectional Encoder Representations from Transformers) - hanya menggunakan encoder; dilatih dengan MLM dan Next Sentence Prediction. ⋄ GPT (Generative Pretrained Transformer) - hanya menggunakan decoder; dilatih dengan CLM.

Transformer Transformer dan Arsitektur Modern dalam NLP ⋄ RoBERTa, ALBERT, XLNet, DistilBERT - berbagai varian dari BERT. ⋄ T5, BART - encoder-decoder transformer yang cocok untuk generatif tasks seperti summarization dan translation.

### 6.6.4 Transfer Learning dalam NLP

Transformer mendorong revolusi dalam NLP karena pendekatan transfer learning: ⋄ Model yang dilatih secara umum (pretrained) dapat digunakan kembali untuk berbagai tugas baru. ⋄ Cukup sedikit data yang diperlukan untuk fine-tuning.

### 6.6.5 Contoh Implementasi Fine-Tuning dengan HuggingFace (Opsional)

```python
from transformers import BertTokenizer ,
```

BertForSequenceClassification

```python
from transformers import Trainer ,
```

TrainingArguments

```python
from datasets import load_dataset
# Load dataset dan tokenizer
```

dataset = load_dataset ( "imdb" , s p l i t=' train [ : 5 0 0 0 ] ' ) tokenizer = BertTokenizer . from_pretrained ( " bert-base-uncased " )

```python
def tokenize ( example ) :
return tokenizer ( example [ " text " ] ,
```

truncation=True , padding=" max_length " ) dataset = dataset .map( tokenize , batched=True ) dataset = dataset . rename_column ( " l a b e l " , " l a b e l s " ) dataset . set_format ( " torch " , columns=[ " input_ids " , " attention_mask " , " l a b e l s " ] )

```python
# Load model
```

model = BertForSequenceClassification . from_pretrained ( " bert-base-uncased " )

```python
# Training
```

args = TrainingArguments ( output_dir=" ./ r e s u l t s " , per_device_train_batch_size =8, num_train_epochs=1) t r a i n e r = Trainer ( model=model , args=args , train_dataset=dataset ) t r a i n e r . train () Catatan: Untuk pelatihan model skala besar, diperlukan GPU dan waktu pelatihan yang cukup lama. Namun, sebagian besar model sudah tersedia dalam bentuk pretrained dan dapat digunakan secara instan.
