---
moduleId: "modul-5"
chapterSlug: "03-klasifikasi-teks-sederhana-analisis-sentimen"
chapterNumber: 3
title: "Klasifikasi Teks Sederhana: Analisis Sentimen"
authors: "Tim Pembina IOAI Indonesia"
edition: "Juli 2025"
language: "id"
estimatedMinutes: 5
sourcePdfUrl: "https://ioai.toki.id/assets/modul/Modul_5_IOAI__Pengenalan_Pengolahan_Bahasa_Alami__NLP_.pdf"
---

# Bab 3: Klasifikasi Teks Sederhana: Analisis Sentimen

Klasifikasi Teks Sederhana: Analisis Sentimen Pendahuluan Salah satu aplikasi paling umum dari Natural Language Processing (NLP) adalah analisis sentimen, yaitu mengklasifikasikan opini atau pernyataan dalam teks sebagai positif, negatif, atau netral. Contoh klasik adalah mengklasifikasikan ulasan produk atau film berdasarkan opini pengguna. Untuk tugas klasifikasi seperti ini, kita dapat memanfaatkan model-model machine learning klasik seperti Naive Bayes dan Regresi Logistik, dengan representasi teks sederhana seperti Bag-of-Words atau TF-IDF.

## 3.1 Dataset dan Representasi

Dalam contoh ini, kita akan menggunakan dataset ulasan film IMDb yang sederhana, dengan dua kelas: positif dan negatif. Teks akan direpresentasikan menggunakan

```python
TfidfVectorizer.
```

Listing 3.1. Contoh Dataset Ulasan Sederhana texts = [ " I ␣love ␣t h i s ␣movie , ␣i t ' s␣f a n t a s t i c ! " , " This␣film ␣was␣t e r r i b l e ␣and␣boring . " , " Amazing␣plot ␣and␣characters ! " , " I ␣hated␣the␣ending␣of ␣t h i s ␣movie . " , "What␣a␣great ␣experience ␣watching␣t h i s ! " , " Not␣enjoyable ␣at␣a l l . " ] l a b e l s = [1 , 0 , 1 , 0 , 1 , 0]

```python
# 1 = p o s i t i f , 0 = n e g a t i f
```

Listing 3.2. TF-IDF Vectorization from sklearn . feature_extraction . text import TfidfVectorizer v e c t o r i z e r = TfidfVectorizer () X = v e c t o r i z e r . fit_transform ( texts )

## 3.2 Klasifikasi dengan Naive Bayes

Naive Bayes adalah model probabilistik yang sering digunakan untuk klasifikasi teks karena kesederhanaan dan performanya yang baik dalam kasus high-dimensional seperti teks. Listing 3.3. Training Naive Bayes from sklearn . naive_bayes import MultinomialNB from sklearn . model_selection import train_test_split from sklearn . metrics import accuracy_score X_train , X_test , y_train , y_test = train_test_split (X, labels , test_size =0 model_nb = MultinomialNB () model_nb . f i t ( X_train , y_train ) y_pred = model_nb . predict ( X_test ) print ( " Akurasi : " , accuracy_score ( y_test , y_pred ))

## 3.3 Klasifikasi dengan Regresi Logistik

Selain Naive Bayes, regresi logistik juga umum digunakan untuk klasifikasi teks biner: Listing 3.4. Training Logistic Regression from sklearn . linear_model import LogisticRegression model_lr = LogisticRegression () model_lr . f i t ( X_train , y_train ) y_pred = model_lr . predict ( X_test ) print ( " Akurasi : " , accuracy_score ( y_test , y_pred ))

## 3.4 Diskusi dan Perbandingan

⋄ Naive Bayes sangat cepat dan cocok untuk data teks dengan banyak fitur (kata). ⋄ Regresi Logistik lebih fleksibel dalam menangani korelasi antar fitur. ⋄ Dalam praktiknya, performa kedua model sangat tergantung pada preprocessing teks dan representasi fitur.

### 3.4.1 Studi Kasus: Analisis Sentimen dengan Data IMDb

Dalam bagian ini, kita akan mempelajari bagaimana melakukan analisis sentimen sederhana dari data ulasan film menggunakan teknik klasifikasi teks klasik. Dataset yang

Klasifikasi Teks Sederhana: Analisis Sentimen digunakan adalah IMDb Movie Review Dataset, yang berisi ulasan-ulasan film dalam bahasa Inggris dan label sentimen (positif/negatif). Dataset ini tersedia di:

```python
https://www.kaggle.com/datasets/lakshmi25npathi/imdb-dataset-of-50k-movie-reviews
```

Untuk latihan, Anda dapat menggunakan subset kecil dari dataset ini (misalnya 2.000 baris saja). Berikut ini adalah langkah-langkah umum yang dapat dilakukan:

1. Membaca dan Mengeksplorasi Data

2. Membersihkan Teks (lowercase, hilangkan tanda baca, stopwords)

3. Tokenisasi dan Vektorisasi (menggunakan TF-IDF)

4. Membagi data menjadi data latih dan data uji

5. Melatih model klasifikasi, seperti Naive Bayes atau Logistic Regression

6. Menguji dan mengevaluasi model menggunakan akurasi atau confusion matrix Berikut ini adalah contoh kode Python sederhana untuk melakukan klasifikasi: Listing 3.5. Analisis Sentimen IMDb (klasik)

```python
import pandas as pd
```

from sklearn . model_selection import train_test_split from sklearn . feature_extraction . text import TfidfVectorizer from sklearn . linear_model import LogisticRegression from sklearn . metrics import c l a s s i f i c a t i o n _ r e p o r t , confusion_matrix

```python
# Load data ( pastikan hanya subset
```

k e c i l ) df = pd . read_csv ( "IMDB␣Dataset . csv " ) df = df . sample (n=2000, random_state=42)

```python
# Ambil subset 2000
```

baris

```python
# Preprocessing
```

df [ ' review ' ] = df [ ' review ' ] . str . lower ()

```python
# Label
```

encoding df [ ' l a b e l ' ] = df [ ' sentiment ' ] .map({ ' p o s i t i v e ' : 1 , ' negative ' : 0})

```python
# TF-IDF v e k t o r i s a s i
```

t f i d f = TfidfVectorizer ( max_features=5000) X = t f i d f . fit_transform ( df [ ' review ' ] ) . toarray () y = df [ ' l a b e l ' ]

```python
# S p l i t
```

data X_train , X_test , y_train , y_test = train_test_split (X, y , test_size =0.2 , ra

```python
# Latih model
```

model = LogisticRegression ()

Klasifikasi Teks Sederhana: Analisis Sentimen model . f i t ( X_train , y_train )

```python
# Evaluasi
```

y_pred = model . predict ( X_test ) print ( confusion_matrix ( y_test , y_pred )) print ( c l a s s i f i c a t i o n _ r e p o r t ( y_test , y_pred )) Catatan: ⋄

```python
Pastikan telah menginstall scikit-learn dan pandas
```

⋄

```python
Untuk praproses teks lebih lanjut, siswa dapat mempelajari pustaka seperti re
untuk regex atau spaCy untuk tokenisasi lanjutan
```

Referensi dan Bahan Bacaan Lanjutan ⋄

```python
https://scikit-learn.org/stable/tutorial/text_analytics/working_with_
text_data.html
```

⋄

```python
https://www.kaggle.com/datasets/lakshmi25npathi/imdb-dataset-of-50k-movie-review
```

⋄

```python
https://realpython.com/python-keras-text-classification/
```

Referensi dan Bahan Bacaan Lanjutan ⋄

```python
Scikit-learn Text Classification Guide: https://scikit-learn.org/stable/tutorial/
text_analytics/working_with_text_data.html
```

⋄

```python
"Text Mining with R" by Julia Silge and David Robinson (online book): https:
//www.tidytextmining.com/
```

⋄

```python
Dataset IMDb versi sederhana: https://www.kaggle.com/datasets/lakshmi25npathi/
imdb-dataset-of-50k-movie-reviews
```
