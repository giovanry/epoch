---
moduleId: "modul-5"
chapterSlug: "02-representasi-teks-dan-pra-pemrosesan"
chapterNumber: 2
title: "Representasi Teks dan Pra-pemrosesan"
authors: "Tim Pembina IOAI Indonesia"
edition: "Juli 2025"
language: "id"
estimatedMinutes: 8
sourcePdfUrl: "https://ioai.toki.id/assets/modul/Modul_5_IOAI__Pengenalan_Pengolahan_Bahasa_Alami__NLP_.pdf"
---

# Bab 2: Representasi Teks dan Pra-pemrosesan

## 2.1 Pendahuluan

Dalam NLP, teks mentah harus diubah menjadi representasi yang dapat diproses oleh algoritma komputasi. Proses ini disebut sebagai pra-pemrosesan teks (text preprocessing) dan merupakan langkah penting sebelum teks dapat dianalisis atau dimodelkan. Tujuannya adalah untuk menyederhanakan dan membersihkan data teks, sekaligus mengubahnya menjadi format numerik. Beberapa tahapan umum dalam pra-pemrosesan teks antara lain: ⋄

## Tokenisasi

⋄ Normalisasi teks (lowercase, menghapus tanda baca) ⋄ Menghapus stopword ⋄ Stemming atau lemmatization ⋄ Representasi vektor (bag-of-words, TF-IDF, word embeddings) Langkah-langkah ini membantu model NLP menjadi lebih efisien dan akurat. Pada bab ini, kita akan membahas berbagai teknik dasar untuk merepresentasikan teks serta tahapan-tahapan penting dalam pra-pemrosesan, termasuk penggunaan regular expressions.

## 2.2 Pengolahan Teks dengan Regular Expressions (Regex)

Regular expressions atau regex adalah pola string yang digunakan untuk pencocokan (matching), pencarian, dan manipulasi teks. Regex sangat berguna dalam tahap prapemrosesan teks untuk mengekstraksi informasi tertentu atau membersihkan data dari karakter yang tidak diinginkan. Contoh penggunaan regex: ⋄ Menghapus semua karakter non-alfabet ⋄ Menemukan semua angka dalam teks ⋄ Menghapus tag HTML atau format markup

Representasi Teks dan Pra-pemrosesan ⋄ Memisahkan kata dari kalimat dengan aturan tertentu Berikut adalah contoh pola dasar dalam regex: ⋄

```python
\d : mencocokkan digit (angka 0-9)
```

⋄

```python
\w : mencocokkan karakter alfanumerik (huruf dan angka)
```

⋄

```python
\s : mencocokkan spasi/whitespace
```

⋄

```python
. : mencocokkan sembarang karakter
```

⋄

```python
[...] : mencocokkan salah satu karakter dalam daftar
```

⋄

```python
^ dan $ : masing-masing untuk awal dan akhir baris
```

Contoh Implementasi dengan Python

```python
Berikut contoh implementasi sederhana menggunakan pustaka re di Python:
```

Listing 2.1. Penggunaan regex untuk prapemrosesan teks

```python
import re
```

teks = " Halo␣dunia ! ␣Hari␣i n i ␣tanggal ␣24-07-2025,␣cuaca␣cerah . "

```python
# Menghapus semua angka
```

teks_bersih = re . sub ( r " \d+" , " " , teks ) print ( teks_bersih )

```python
# Mengambil semua angka dari
```

teks angka = re . f i n d a l l ( r " \d+" , teks ) print ( angka )

```python
# Menghapus tanda baca
```

teks_bersih = re . sub ( r " [^\w\s ] " , " " , teks ) print ( teks_bersih ) Regex juga sering digunakan bersamaan dengan tokenisasi, pembersihan tanda baca, penghapusan tag HTML, atau validasi format tertentu (misal email, URL). Meskipun tampak rumit di awal, regex sangat efisien dan fleksibel dalam mengolah data teks. Oleh karena itu, regex merupakan keterampilan penting dalam NLP praktis.

## 2.3 Tokenisasi

Tokenisasi adalah proses memecah teks mentah menjadi bagian-bagian kecil yang disebut token. Token bisa berupa kata, karakter, atau frasa tergantung pada jenis tokenisasi yang digunakan. Tujuan tokenisasi adalah untuk mengubah teks yang panjang dan tidak terstruktur menjadi unit-unit kecil yang lebih mudah diproses oleh model NLP. Token biasanya

Representasi Teks dan Pra-pemrosesan menjadi unit dasar yang digunakan dalam analisis teks, pembobotan (seperti TF-IDF), maupun input ke dalam model pembelajaran mesin. Jenis-jenis Tokenisasi ⋄ Word Tokenization: Memecah teks menjadi kata per kata. ⋄ Character Tokenization: Memecah teks menjadi karakter individu. ⋄ Subword Tokenization: Memecah kata menjadi unit yang lebih kecil (contoh: BPE, WordPiece), banyak digunakan dalam LLM seperti BERT dan GPT. ⋄ Sentence Tokenization: Memecah teks panjang menjadi kalimat. Contoh Implementasi Tokenisasi

1. Tokenisasi Sederhana dengan Python Biasa

```python
Untuk kebutuhan awal, tokenisasi sederhana dapat dilakukan menggunakan metode split()
atau regex.
```

Listing 2.2. Tokenisasi kata menggunakan split() kalimat = " Saya␣suka␣bel aja r ␣NLP! " tokens = kalimat . s p l i t () print ( tokens ) Output:

```python
['Saya', 'suka', 'belajar', 'NLP!']
```

Namun, pendekatan ini tidak menghapus tanda baca atau menangani struktur kalimat

```python
secara kompleks. Untuk itu, kita bisa menggunakan regex:
```

Listing 2.3. Tokenisasi kata dengan regex

```python
import re
```

kalimat = " Halo␣dunia ! ␣Ini ␣tahun␣2025. " tokens = re . f i n d a l l ( r '\b\w+\b ' , kalimat ) print ( tokens ) Output:

```python
['Halo', 'dunia', 'Ini', 'tahun', '2025']
```

2. Tokenisasi dengan spaCy

```python
spaCy merupakan pustaka NLP modern dan efisien yang mendukung tokenisasi serta
```

anotasi linguistik lainnya. Berikut contoh penggunaannya: Listing 2.4. Tokenisasi dengan spaCy (Bahasa Inggris)

```python
import spacy
```

nlp = spacy . load ( "en_core_web_sm" )

Representasi Teks dan Pra-pemrosesan kalimat = " Natural ␣Language␣Processing ␣i s ␣fun ! " doc = nlp ( kalimat ) tokens = [ token . text

```python
for token in doc ]
```

print ( tokens ) Output:

```python
['Natural', 'Language', 'Processing', 'is', 'fun', '!']
```

Untuk Bahasa Indonesia, belum tersedia model resmi di spaCy, tetapi bisa digabungkan dengan tokenizer dari HuggingFace atau menggunakan tokenisasi berbasis aturan sederhana. Catatan Praktis ⋄ Tokenisasi yang baik akan membantu model memahami struktur bahasa dengan lebih akurat. ⋄ Pada model pretrained seperti BERT atau GPT, tokenisasi subword lebih umum digunakan dan disediakan oleh tokenizer khusus (dibahas di bab selanjutnya). ⋄ Tokenisasi dapat dipengaruhi oleh tanda baca, huruf kapital, dan struktur gramatikal.

## 2.4 Normalisasi Teks

Setelah teks dipecah menjadi token, langkah berikutnya adalah melakukan normalisasi. Tujuannya adalah menyederhanakan atau menyeragamkan bentuk kata sehingga dapat dianalisis secara lebih konsisten. Normalisasi sangat penting karena dalam bahasa alami, satu kata bisa ditulis dalam banyak variasi bentuk. Langkah-Langkah Umum Normalisasi

1. Lowercasing (mengubah semua huruf menjadi kecil)

2. Menghapus tanda baca dan angka (opsional)

3. Menghapus stopwords (kata-kata umum seperti the, and, is)

4. Stemming atau Lemmatization (mengubah kata ke bentuk dasarnya) Contoh Implementasi Normalisasi Teks Normalisasi Dasar Menggunakan Python Langkah awal adalah menghapus tanda baca dan huruf kapital: Listing 2.5. Normalisasi sederhana menggunakan Python

```python
import re
```

text = "The␣students ␣are ␣studying ␣NLP␣techniques ␣in ␣2025! "

```python
# Lowercasing
```

Representasi Teks dan Pra-pemrosesan text = text . lower ()

```python
# Remove punctuation and numbers
```

text = re . sub ( r ' [^a-z\s ] ' , ' ' , text ) print ( text ) Output:

```python
the students are studying nlp techniques in
```

Menghapus Stopwords dan Lemmatization dengan spaCy

```python
Pustaka spaCy mendukung pemrosesan bahasa alami tingkat lanjut, termasuk lemmati-
```

zation dan penghapusan stopwords: Listing 2.6. Normalisasi dengan spaCy

```python
import spacy
```

nlp = spacy . load ( "en_core_web_sm" ) text = "The␣students ␣are ␣studying ␣NLP␣techniques ␣in ␣2025. " doc = nlp ( text ) filtered_tokens = [ token . lemma_ for token in doc i f not token . is_stop and token . is_alpha ] print ( filtered_tokens ) Output:

```python
['student', 'study', 'NLP', 'technique']
```

Penjelasan: ⋄

```python
token.is_stop mengecek apakah kata termasuk stopword
```

⋄

```python
token.is_alpha mengecek apakah token hanya huruf
```

⋄

```python
token.lemma_ mengembalikan bentuk dasar dari kata
```

Catatan Praktis ⋄ Lemmatization biasanya lebih akurat dari stemming karena mempertimbangkan konteks gramatikal kata. ⋄ Proses normalisasi meningkatkan konsistensi data dan membantu mengurangi dimensi representasi teks. ⋄ Tidak semua model butuh normalisasi eksplisit , model seperti BERT sudah menangani bentuk kata yang bervariasi secara internal.

Representasi Teks dan Pra-pemrosesan dan TF-IDF

## 2.5 Representasi Teks: Bag-of-Words dan TF-IDF

Setelah teks dibersihkan dan dinormalisasi, kita perlu merepresentasikan teks tersebut dalam bentuk yang bisa diproses oleh komputer, khususnya oleh model machine learning. Dua metode representasi yang paling umum dan sederhana adalah Bag-of-Words (BoW) dan TF-IDF. Bag-of-Words (BoW) Bag-of-Words merepresentasikan dokumen sebagai kumpulan kata unik (vocabulary) tanpa mempertimbangkan urutan kata. Setiap dokumen direpresentasikan sebagai vektor frekuensi kata dalam vocabulary. Sebagai contoh, misalkan kita punya dua dokumen: ⋄ Dokumen 1: "I love machine learning" ⋄ Dokumen 2: "I love deep learning" Vocabulary (gabungan semua kata unik): [I, love, machine, learning, deep] Representasi vektor: Dokumen love machine learning deep Implementasi BoW (Python) Listing 2.7. Representasi Bag-of-Words dengan scikit-learn from sklearn . feature_extraction . text import CountVectorizer docs = [ " I ␣love ␣machine␣learning " , " I ␣love ␣deep␣learning " ] v e c t o r i z e r = CountVectorizer () X = v e c t o r i z e r . fit_transform ( docs ) print ( v e c t o r i z e r . get_feature_names_out ( ) ) print (X. toarray ( ) ) Output:

```python
['deep' 'learning' 'love' 'machine']
[[0 1 1 1]
[1 1 1 0]]
```

TF-IDF (Term Frequency-Inverse Document Frequency) TF-IDF memperbaiki kekurangan BoW dengan tidak hanya menghitung frekuensi kata, tetapi juga mempertimbangkan seberapa penting suatu kata terhadap seluruh kumpulan dokumen.

dan TF-IDF Representasi Teks dan Pra-pemrosesan Term Frequency (TF): seberapa sering sebuah kata muncul dalam sebuah dokumen. TF (t, d) = jumlah kemunculan kata t dalam dokumen d jumlah total kata dalam d Inverse Document Frequency (IDF): mengukur seberapa langka kata tersebut di seluruh dokumen. IDF (t) = log N df (t) TF-IDF adalah hasil kali dari keduanya: TF-IDF (t, d) = TF (t, d) \times IDF (t) Implementasi TF-IDF (Python) Listing 2.8. Representasi TF-IDF dengan scikitlearn from sklearn . feature_extraction . text import TfidfVectorizer v e c t o r i z e r = TfidfVectorizer () X = v e c t o r i z e r . fit_transform ( docs ) print ( v e c t o r i z e r . get_feature_names_out ( ) ) print (X. toarray ( ) ) Catatan: ⋄ TF-IDF cenderung memberi bobot lebih rendah ke kata-kata umum seperti "the", "and", dan lebih tinggi ke kata spesifik seperti "machine", "deep". ⋄ Representasi ini cocok untuk digunakan dalam model klasifikasi teks maupun clustering.
