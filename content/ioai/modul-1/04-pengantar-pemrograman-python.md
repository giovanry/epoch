---
moduleId: "modul-1"
chapterSlug: "04-pengantar-pemrograman-python"
chapterNumber: 4
title: "Pengantar Pemrograman Python"
authors: "Tim Pembina IOAI Indonesia"
edition: "Juli 2025"
language: "id"
estimatedMinutes: 8
sourcePdfUrl: "https://ioai.toki.id/assets/modul/Modul_1_IOAI__Materi_Dasar.pdf"
---

# Bab 4: Pengantar Pemrograman Python

Python adalah bahasa pemrograman yang populer di bidang data science dan AI karena sintaksnya yang mudah dipahami, ekosistem library yang lengkap (seperti NumPy, pandas, Matplotlib), dan dukungan komunitas yang luas. Berikut ini ringkasan dasar-dasar Python yang diperlukan untuk memahami materi selanjutnya.

## 4.1 Lingkungan Pengembangan Python

Untuk mulai menulis dan menjalankan kode Python, peserta dapat memilih berbagai jenis lingkungan pengembangan yang sesuai dengan kebutuhan dan kenyamanan masingmasing: ⋄ Instalasi Lokal Python + Editor Teks: Python dapat diunduh dan diinstal dari

```python
situs resmi (https://www.python.org/). Setelah terinstal, peserta dapat menulis
```

kode Python menggunakan editor teks seperti Visual Studio Code atau Sublime Text, dan menjalankannya melalui terminal atau command prompt. ⋄ Jupyter Notebook: Merupakan platform interaktif berbasis web yang sangat populer dalam data science. Jupyter memungkinkan pengguna menulis kode, menampilkan grafik, dan menambahkan catatan atau penjelasan dalam satu dokumen.

```python
Dapat diinstal melalui distribusi Anaconda (https://www.anaconda.com/).
```

⋄ Google Colab: Alternatif yang sangat mudah digunakan tanpa perlu instalasi.

```python
Google Colab (https://colab.research.google.com/) adalah platform berbasis
```

cloud yang mendukung Jupyter Notebook. Peserta hanya perlu akun Google untuk mulai menulis dan menjalankan kode Python, bahkan dengan dukungan GPU jika diperlukan. Semua pendekatan di atas mendukung pembelajaran Python untuk keperluan AI dan data science. Bagi pemula, Google Colab menjadi pilihan yang praktis karena langsung bisa digunakan di browser tanpa instalasi apa pun.

## 4.2 Dasar Sintaks dan Tipe Data

Python memiliki beberapa tipe data dasar yang sering digunakan dalam pemrograman, seperti bilangan bulat (integer), bilangan desimal (float), teks (string), dan nilai logika

Pengantar Pemrograman Python 4.3. Struktur Data: List, Tuple, Dictionary (boolean). Setiap variabel di Python tidak perlu dideklarasikan tipenya secara eksplisit, sehingga membuat sintaks menjadi ringkas dan mudah dibaca.

```python
# Variabel dan tipe dasar
x = 10
# integer
y = 3.14
# float
nama = "Fafa"
# string
flag = True
# boolean
```

## 4.3 Struktur Data: List, Tuple, Dictionary

Struktur data adalah cara menyimpan dan mengorganisasi data dalam program. Python menyediakan struktur data built-in yang sangat fleksibel: list untuk data urutan yang bisa diubah, tuple untuk data urutan yang tetap, dan dictionary untuk pasangan kunci-nilai.

```python
# List
angka = [1, 2, 3, 4]
# Tuple (immutable)
koordinat = (10.0, 20.0)
# Dictionary (key-value)
orang = {"nama": "Fafa", "umur": 17}
```

## 4.4 Kontrol Alur: Pengkondisian dan Perulangan

Kontrol alur memungkinkan kita menentukan bagaimana program berjalan berdasarkan kondisi tertentu (percabangan) atau mengulang blok kode tertentu (perulangan). Python

```python
menggunakan kata kunci seperti if, else,for, dan while untuk mengatur logika ini.
# If-else
if x % 2 == 0:
print("Genap")
else:
print("Ganjil")
# For loop
for v in angka:
print(v * 2)
# While loop
i = 0
while i < 3:
print(i)
i += 1
```

4.5. Fungsi dan Input/Ouput Sederhana Pengantar Pemrograman Python

## 4.5 Fungsi dan Input/Ouput Sederhana

Fungsi adalah blok kode yang bisa digunakan kembali untuk menjalankan tugas terten-

```python
tu. Python mendukung pembuatan fungsi dengan kata kunci def. Fungsi dapat mene-
```

rima parameter dan mengembalikan hasil. Untuk mencetak keluaran, digunakan fungsi

```python
print().
# Definisi fungsi
def kuadrat(a):
return a * a
print(kuadrat(5))
# Output: 25
```

## 4.6 Fungsi Lanjutan dan Teknik Python Efisien

Setelah memahami dasar-dasar fungsi, tipe data, dan kontrol alur dalam Python, ada beberapa fitur lanjutan yang sangat berguna dalam praktik eksplorasi dan pemrosesan data. Subbab ini memperkenalkan teknik-teknik Python yang efisien dan umum digunakan dalam tugas-tugas machine learning dan analisis data. List dan Dictionary Comprehension Comprehension adalah cara singkat dan ekspresif untuk membuat list atau dictionary baru dari iterable yang ada.

```python
# List
```

comprehension : kuadrat dari bilangan genap 0..9 squares = [ x∗∗2 for x in range (10) i f x % 2 == 0]

```python
# Dictionary comprehension :
```

peta angka dan kuadratnya square_map = {x : x∗∗2 for x in range (5)} Lambda Function (Fungsi Tak Bernama) Fungsi lambda digunakan untuk membuat fungsi sederhana dalam satu baris.

```python
# Fungsi lambda untuk menghitung kuadrat
```

square = lambda x : x∗∗2

```python
# Digunakan dengan map()
```

numbers = [1 , 2 , 3 , 4] squared = l i s t (map(lambda x : x∗∗2 , numbers )) Fungsi Sebagai Objek dan Nested Function Dalam Python, fungsi dapat disimpan dalam variabel, dikirim sebagai argumen, atau dikembalikan sebagai hasil. def m u l t i p l i e r ( factor ) :

Pengantar Pemrograman Python Efisien

```python
def multiply (x ) :
return x ∗factor
return multiply
```

double = m u l t i p l i e r (2) print ( double (5))

```python
# Output : 10
```

*args dan **kwargs Kadang kita ingin fungsi menerima jumlah argumen yang fleksibel. def t o t a l (∗args ) :

```python
return sum( args )
def describe_person (name ,
```

∗∗kwargs ) : print ( f "Name: ␣{name} " ) for key , value in kwargs . items ( ) : print ( f " {key }: ␣{ value } " ) describe_person ( " Alya " , age=17, hobby=" chess " ) Enumerate dan Zip

```python
enumerate() memberikan indeks saat iterasi, dan zip() menggabungkan dua list secara
```

berpasangan. names = [ ' Ali ' , ' Budi ' , ' Cici ' ] scores = [85 , 90 , 78]

```python
for i , name in enumerate(names ) :
```

print ( i , name) for name , score in zip (names , scores ) : print ( f " {name}␣scored ␣{ score } " ) Latihan Mini ⋄ Buatlah list comprehension untuk menghasilkan daftar bilangan kubik dari 1 sampai 10. ⋄

```python
Gunakan zip() untuk menggabungkan dua list dan menghasilkan dictionary.
```

⋄

```python
Buat fungsi make_power(n) yang menghasilkan fungsi untuk mempangkatkan bi-
```

langan dengan n. Fitur-fitur ini membuat kode Python lebih ringkas, ekspresif, dan efisien , suatu hal yang penting ketika menyelesaikan soal dengan batasan waktu seperti dalam IOAI.

## 4.7 Pengenalan NumPy

NumPy (Numerical Python) adalah library penting yang digunakan untuk komputasi numerik dan manipulasi array. NumPy memperkenalkan struktur array multidimensi yang efisien dan fungsi matematis tingkat lanjut untuk operasi linier, statistik, dan lainnya. Array NumPy mirip dengan list di Python, tetapi memiliki kemampuan matematis yang jauh lebih efisien dan optimal. Berikut adalah beberapa contoh operasi dasar yang sering digunakan dalam analisis data:

```python
import numpy as np
# Membuat array dari list
arr = np.array([1, 2, 3])
print(arr * 2)
# [2 4 6]
print(arr.mean())
# Rata-rata: 2.0
```

NumPy juga menyediakan berbagai fungsi untuk membuat array khusus dan melakukan manipulasi data:

```python
# Membuat array berisi nol, satuan, atau bilangan acak
zeros = np.zeros((2, 3))
# array 2x3 berisi nol
ones = np.ones((2, 2))
# array 2x2 berisi satu
randoms = np.random.rand(3, 3)
# array 3x3 bilangan acak [0, 1)
# Membuat array dengan range tertentu
arr_range = np.arange(0, 10, 2)
# [0 2 4 6 8]
linspace = np.linspace(0, 1, 5)
# [0.
0.25 0.5
0.75 1.
]
# Operasi matriks
A = np.array([[1, 2], [3, 4]])
B = np.array([[5, 6], [7, 8]])
print(A + B)
# Penjumlahan elemen-wise
print(A @ B)
# Perkalian matriks
print(A.T)
# Transpos
print(np.linalg.inv(A)) # Invers matriks
```

Dengan fungsi-fungsi ini, kita dapat dengan cepat melakukan komputasi yang kompleks dan efisien, yang sangat berguna dalam proses machine learning dan data science. Vectorization dan Broadcasting di NumPy

```python
Salah satu kekuatan utama NumPy dibandingkan Python murni adalah kemampuan un-
```

tuk melakukan operasi vektor dan matriks secara langsung (vectorized operation) tanpa

```python
menggunakan perulangan eksplisit (for loop).
```

Pengantar Pemrograman Python Vectorization Vectorization berarti menulis operasi dalam bentuk ekspresi aljabar, sehingga NumPy dapat memprosesnya lebih efisien menggunakan optimasi internal dan SIMD (*Single Instruction, Multiple Data*).

```python
import numpy as np
```

x = np . array ( [ 1 , 2 , 3 , 4 ] ) y = np . array ([10 , 20 , 30 , 40])

```python
# Tanpa loop
```

z = x + y

```python
# [11 ,
```

22 , 33 , 44] Dibandingkan dengan Python biasa: z = [ ] for i in range( len (x ) ) : z . append (x [ i ] + y [ i ] ) Selain penulisan lebih ringkas, operasi vectorized juga jauh lebih cepat secara runtime. Broadcasting Broadcasting adalah mekanisme di mana NumPy secara otomatis menyesuaikan ukuran array yang berbeda agar operasi antar array tetap bisa dilakukan. Contoh: x = np . array ( [ 1 , 2 , 3 ] ) b = 10

```python
# b akan " diperluas " menjadi array
```

[10 , 10 , 10] secara i m p l i s i t z = x + b

```python
# [11 ,
```

12 , 13] Broadcasting dua array: A = np . array ( [ [ 1 ] , [ 2 ] , [ 3 ] ] )

```python
# shape
```

(3 ,1) B = np . array ([10 , 20 , 30])

```python
# shape
```

(3 ,)

```python
# A akan di-broadcast
```

ke shape (3 ,3)

```python
# B akan di-broadcast
```

ke shape (3 ,3) r e s u l t = A + B

```python
# Output:
# [[11 21 31]
#  [12 22 32]
#  [13 23 33]]
```

**Prinsip Broadcasting (aturan):**

1. Jika dua array memiliki jumlah dimensi berbeda, array dengan lebih sedikit dimensi akan ditambahkan dimensi 1 di sebelah kiri.
