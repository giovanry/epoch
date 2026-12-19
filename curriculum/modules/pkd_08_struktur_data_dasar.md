# PKD Bab 8: Struktur Data Dasar (STL C++)

> **Sumber Resmi Materi Teori:** Buku *Pemrograman Kompetitif Dasar* (PKD) - Ikatan Alumni Tim Olimpiade Komputer Indonesia (IA-TOKI).  
> Jalur: **OSN Informatika (Buku PKD & C++)**

---

Struktur data merupakan tata cara untuk merepresentasikan dan menyimpan data, sehingga mendukung operasi terhadap data tersebut secara efisien. Struktur data paling sederhana yang telah kita pelajari adalah _array_ . Pada bab ini, kita akan mempelajari struktur data _dynamic array_ , _stack_ , dan _queue_ . Kita akan menggunakan struktur data ini pada pembelajaran Bab 9 mengenai graf. 

## **_Dynamic Array_** 

_Dynamic array_ merupakan _array_ yang ukurannya dapat bertambah atau berkurang mengikuti banyaknya data yang sedang disimpan. Kemampuan menyesuaikan ukuran ini memberi keuntungan apabila kita tidak tahu berapa banyak elemen yang akan disimpan pada _array_ , dan kita tidak mau membuat _array_ yang ukurannya sebanyak elemen maksimum yang akan disimpan. Kebutuhan memori yang diperlukan kini disesuaikan dengan banyaknya elemen. Kita akan mempelajari _dynamic array_ yang ukurannya hanya dapat bertambah. 

Sama seperti _array_ , kita dapat mengakses atau mengubah nilai pada suatu indeks yang ada pada _dynamic array_ dalam _O_ (1). Pada _dynamic array_ , terdapat operasi tambahan berupa penyisipan suatu elemen sebagai elemen terakhir. Operasi ini biasa disebut dengan _push_ . 

Untuk membuat _dynamic array_ , kita perlu membuat _array_ biasa dengan ukuran _maxSize_ . Misalnya _array_ ini bernama _A_ , dan indeksnya dimulai dari 0. Nilai _maxSize_ dapat diinisialisasi dengan suatu nilai yang kecil, misalnya 1. Kita juga memerlukan sebuah variabel yang menyatakan banyaknya elemen yang telah disimpan, misalnya bernama _size_ . Nilai awal dari _size_ adalah 0. 

Ketika dilakukan operasi _push_ , terdapat dua kemungkinan kasus: 

1. Dipenuhi _size < maxSize_ 

   - Pada kasus ini, simpan elemen terbaru pada _A_ [ _size_ ], dan tambahkan nilai _size_ dengan 1. Seluruh operasi ini memerlukan kompleksitas _O_ (1). 

2. Dipenuhi _size_ = _maxSize_ 

Kini _array A_ tidak dapat menyimpan elemen yang baru. Untuk mengatasi hal ini, buat sebuah _array_ baru dengan ukuran dua kali _maxSize_ , lalu salin seluruh isi _A_ ke _array_ baru ini. Hapus _array A_ , lalu ubah referensi _A_ ke _array_ yang baru. Kini _maxSize_ menjadi berlipat ganda, dan kita dapat menyimpan elemen baru dengan melakukan langkah seperti kasus sebelumnya. Karena diperlukan penyalinan elemen ke _array_ yang baru, kompleksitasnya kasus ini _O_ ( _K_ ) jika terdapat _K_ elemen yang telah disimpan. 

### ▶▶ Sekilas Info ◀◀ 

Pada implementasinya, _array A_ perlu dibuat menggunakan konsep _pointer_ dan alokasi memori. 

Dengan cara ini, _dynamic array_ dapat memperbesar ukurannya sesuai dengan banyaknya elemen yang disimpan. Memori yang dibutuhkan paling banyak sebesar dua kali banyaknya elemen yang disimpan. 

Perhatikan bahwa operasi _push_ kadang-kadang memerlukan proses yang tidak _O_ (1). Hal ini tidak seburuk kelihatannya. Sebab ketika dirata-rata, kompleksitas operasi _push_ dapat dianggap _O_ (1). 

Untuk lebih memahaminya, misalkan kita akan menyimpan _N_ data pada sebuah _dynamic array_ kosong dengan melakukan _N_ kali _push_ . Dengan nilai awal _maxSize_ = 1, diperlukan lipat ganda ukuran _array_ pada operasi _push_ yang ke-2, 4, 8, 16, dan seterusnya sampai lebih besar atau sama dengan _N_ . Secara matematis, banyaknya operasi lipat ganda yang diperlukan adalah _M_ , dengan _M_ = _⌊_ log2 _N⌋_ . Operasi lipat ganda ini dilakukan pada _push_ yang ke-$2^{1}$ , $2^{2}$ , $2^{3}$ , ..., dan $2^{M_}$ . Untuk setiap lipat ganda pada _push_ yang ke- _x_ , diperlukan penyalinan data sebanyak _x/_ 2 elemen. 

Banyaknya elemen yang disalin pada seluruh lipat ganda dapat dihitung dengan menjumlahkan: 





Yang mana jumlahan ini dapat disederhanakan menjadi: 





Dengan rumus deret aritmetika, hasil jumlahan dari deret tersebut adalah $2^{M_}$ _−_ 1. Perhatikan pula bahwa dipenuhi: 





Mengingat _M_ = _⌊_ log2 _N⌋_ , dipastikan $2^{M_}$ _−_ 1 tidak lebih dari _N −_ 1. 

Kini kita mengetahui bahwa total elemen yang disalin secara keseluruhan untuk _push_ sebanyak _N_ kali tidak lebih dari _N −_ 1. Selain penyalinan elemen, dilakukan pula penyimpanan data pada setiap _push_ . Misalkan setiap penyalinan elemen atau penyimpanan data pada _push_ dianggap membutuhkan 1 operasi. Artinya, banyaknya operasi maksimum untuk penyalinan elemen ditambah penyimpanan data adalah _N_ + _N −_ 1 operasi. Ketika diambil rata-ratanya, setiap *push* membutuhkan $\frac{N + (N - 1)}{N} \approx 2$ operasi. Dengan demikian, secara rata-rata _push_ dapat dianggap _O_ (1). 

▶▶ Sekilas Info ◀◀ 

Analisis kompleksitas untuk menghitung kompleksitas _push_ disebut dengan _amortized analysis_ . Pada _amortized analysis_ , kompleksitas suatu algoritma tidak semata-mata dinyatakan menurut kasus terburuk yang mungkin, tetapi diperhatikan keseluruhan operasi yang dilakukan.$^{12}$ Kompleksitas dari operasi _push dynamic array_ lebih tepat untuk dikatakan _amortized O_ (1). 
## **Aplikasi** **_Dynamic Array_** 

Struktur data ini cocok digunakan ketika kita tidak tahu banyaknya elemen yang akan disimpan. Sebagai contoh, misalnya kita perlu menyimpan nama _N_ orang yang dikelompokkan menurut berat badan dalam kilogram (kg). Asumsikan pula berat badan _N_ orang ini berupa bilangan bulat pada rentang 1 kg sampai dengan _K_ kg, dan belum diketahui berapa paling banyak orang yang memiliki berat sekian kg. 

Untuk menyimpan data tersebut, kita dapat membuat _array nama_ dengan _K_ elemen, yang masing-masing elemennya berupa _dynamic array_ . Untuk orang dengan berat _x_ kg, simpan datanya pada _dynamic array nama_ [ _x_ ]. Dengan cara ini, kebutuhan memorinya adalah _O_ ( _N_ ). 

Bandingkan apabila kita membuat _array nama_ dengan _K_ elemen, yang masing-masing elemennya berupa _array_ . Berhubung untuk kasus paling buruk terdapat _N_ orang yang memiliki berat yang sama, maka kita perlu membuat masing-masing _array_ sebesar _N_ . Kebutuhan memorinya adalah _O_ ( _KN_ ), yang jelas tidak efisien apabila _K_ cukup besar. 

Contoh ini merupakan salah satu penggunaan dari _dynamic array_ . Seiring dengan pembelajaran dan latihan, Anda akan menemukan kasus-kasus ketika _dynamic array_ diperlukan. 

## **Implementasi** **_Dynamic Array_** 

Implementasi _dynamic array_ dapat diwujudkan dengan sebuah _array_ , variabel _size_ , dan _maxSize_ . Operasi untuk mengubah atau mengakses elemen dari suatu indeks dapat langsung dilakukan pada _A_ . Tentu saja indeks yang perlu diakses harus kurang dari _maxSize_ . Perhatikan Algoritma 40 untuk memahami operasi _push_ pada _dynamic array_ . 

**Algoritma 40** Implementasi _dynamic array_ . 

```pascal
1:   procedure INITIALIZEDYNAMICARRAY() ▷ Seluruh variabel yang diinisialisasi bersifat global
2:       size ← 0
3:       maxSize ← 1
4:       A ← new integer [ maxSize ]
5:   end procedure
```

** 6: **procedure** PUSH( _item_ ) 7: **if** _size_ = _maxSize_ **then** 8: _tempA ←_ **new integer** [2 _× maxSize_ ] _▷_ Ciptakan _array_ baru yang lebih besar 9: **for** _i ←_ 0 _, maxSize −_ 1 **do** 10: _tempA_ [ _i_ ] _← A_ [ _i_ ] _▷_ Salin isi _array A_ 11: **end for** 12: **delete** _A ▷_ Hapus _array A_ dari alokasi memori 13: _A ← tempA ▷_ Ubah referensi _A_ ke _array_ yang baru 14: _maxSize ←_ 2 _× maxSize_ 15: **end if** 16: _A_ [ _size_ ] _← item_ 17: _size ← size_ + 1 18: **end procedure** 
Apabila Anda menggunakan bahasa C++, Anda dapat langsung menggunakan _library dynamic array_ yang tersedia dengan nama **vector** . Pada Java, _dynamic array_ disediakan berupa _class_ **ArrayList** . 

### ▶▶ Sekilas Info ◀◀ 

Pada implementasinya, perbesaran ukuran _array_ tidak harus menjadi 2x lipat. Misalnya, kita dapat menggunakan faktor perbesaran 1.5x lipat. Ternyata dengan faktor perbesaran 1.5x lipat, _dynamic array_ bisa menjadi lebih efisien karena tidak banyak memori yang terbuang. Selain itu, ukuran _array_ mula-mula juga tidak harus 1. 

## **_Stack_** 

_Stack_ dapat dimisalkan seperti tumpukan piring pada umumnya. Jika terdapat piring baru yang ingin dimasukkan, maka piring tersebut masuk dari paling atas. Jika sebuah piring akan diambil dari tumpukan, maka yang diambil juga piring yang paling atas. 

Struktur data _stack_ menyimpan informasi dalam bentuk seperti tumpukan. Informasi terbaru akan dimasukkan ke paling atas tumpukan. Hanya informasi paling atas yang bisa diakses/dihapus pada setiap waktunya. Oleh karena itu struktur data _stack_ disebut memiliki sifat LIFO ( _Last In First Out_ ).

![Gambar 8.1: Ilustrasi penambahan dan penghapusan data pada _stack_](/images/pkd/gambar_8_1.png)

* 



Gambar 8.1: Ilustrasi penambahan dan penghapusan data pada _stack_*

_Stack_ memiliki operasi sebagai berikut: 

- _push_ , yaitu memasukkan elemen baru ke bagian atas tumpukan. 

- _pop_ , yaitu membuang elemen paling atas tumpukan. 

- _top_ , yaitu mengakses elemen paling atas tumpukan. 

- _isEmpty_ , yaitu memeriksa apakah tumpukan saat ini kosong. 

## **Aplikasi** **_Stack_** 

_Stack_ digunakan dalam berbagai kasus, salah satunya eksekusi fungsi pada sejumlah bahasa pemrograman. Biasanya, eksekusi fungsi terutama fungsi rekursif menggunakan struktur data _stack_ . Pemanggilan fungsi rekursif yang menambah kedalaman berarti melakukan " _push_ " pada _stack_ eksekusi fungsi. Fungsi yang dieksekusi adalah fungsi di paling atas _stack_ . Setelah fungsi di paling atas selesai, dilakukan " _pop_ " dan eksekusi fungsi dilanjutkan ke fungsi yang ada di paling atas _stack_ berikutnya. Oleh sebab itu, ketika pemanggilan fungsi terlalu dalam, terjadi **stack overflow** . 
Selain digunakan pada fungsi rekursi, _stack_ juga digunakan pada kalkulator ekspresi matematika dalam notasi _postfix_ . Notasi _postfix_ adalah notasi penulisan ekspresi matematika dengan urutan operand, operand, dan operator. Contoh: 

- "1 2 +" bermakna "1 + 2" 

- "1 2 3 + _−_ " bermakna "1 _−_ (2 + 3)" 

- "1 2 3 + _−_ 4 _×_ " bermakna "(1 _−_ (2 + 3)) _×_ 4" 

Notasi yang biasa kita gunakan adalah notasi _infix_ , yaitu dengan urutan operand, operator, dan operand. 

Jika kita diberikan sebuah ekspresi dalam notasi _postfix_ , nilai akhirnya dapat dicari dengan skema kerja _stack_ sebagai berikut: 

- Pada awalnya, inisialisasi sebuah _stack_ kosong. 

- Proses ekspresi dari kiri ke kanan: 

   1. Jika ditemukan operand, _push_ ke dalam _stack_ . 

   2. Jika ditemukan operator, _pop_ dua kali untuk mendapat dua operand teratas _stack_ , hitung, lalu _push_ kembali ke dalam _stack_ . 

- Satu-satunya nilai terakhir di dalam _stack_ adalah hasil ekspresinya. 

Contoh Soal 8.1: Menghitung ekspresi _postfix_ 

Anda diberikan sebagai berikut: 

- 1 2 3 + _−_ 4 _×_ 

- 1 2 _×_ 4 _×_ 3 5 _×−_ 

- 5 6 + 1 2 + 4 2 _×−×_ 

Carilah hasil dari setiap ekspresi yang diberikan! 

Mari kita coba selesaikan ekspresi pertama dengan menggunakan _stack_ . 

1. Pada mulanya, kita memiliki _stack_ kosong : []. 

2. _Push_ angka 1 ke dalam _stack_ . Isi _stack_ : [1]. 

3. _Push_ angka 2 ke dalam _stack_ . Isi _stack_ : [1, 2]. 

4. _Push_ angka 3 ke dalam _stack_ . Isi _stack_ : [1, 2, 3]. 

5. Ditemukan operator +: 

   - _Pop_ dua kali, didapat nilai 3 dan 2. Isi _stack_ : [1]. 

   - Operasikan 2 + 3 = 5, lalu _push_ hasilnya. Isi _stack_ : [1, 5] 

6. Ditemukan operator -: 

   - _Pop_ dua kali, didapat nilai 5 dan 1. Isi _stack_ : []. 

   - Operasikan 1 - 5 = -4, dan _push_ hasilnya. Isi _stack_ : [-4] 

7. _Push_ angka 4 ke dalam _stack_ . Isi _stack_ : [-4, 4]. 

8. Ditemukan operator _×_ : 

   - _Pop_ dua kali, didapat nilai 4 dan -4. Isi _stack_ : []. 

   - Operasikan -4 _×_ 4, dan _push_ hasilnya. Isi _stack_ : [-16] 

9. Karena rangkaian ekspresi _postfix_ sudah selesai, kita lihat angka yang ada pada _stack_ , yaitu -16. Dengan demikian, 1 2 3 + _−_ 4 _×_ = _−_ 16. 
Anda dapat mencoba menyelesaikan ekspresi-ekspresi lainnya sebagai sarana berlatih. 

Aplikasi lainnya dari _stack_ adalah sebagai struktur data yang menampung data saat melakukan _depth-first search_ . Kita akan mempelajari _depth-first search_ pada Bab 9. 

## **Implementasi** **_Stack_** 

Anda dapat mengimplementasikan _stack_ menggunakan sebuah _array_ dan variabel penunjuk. Variabel penunjuk ini menyatakan indeks _array_ yang menjadi elemen paling atas _stack_ , dan bergerak maju/mundur sesuai dengan perintah _push_ / _pop_ . Seluruh operasi dapat dilakukan dalam _O_ (1). Algoritma 41 ini merupakan _pseudocode_ implementasi _stack_ menggunakan _array_ . 

|**Alg**|**oritma 41**Implementasi_stack_ men|ggunakan_array_.|
|---|---|---|
|1:|_stack ←_**new integer**[_maxSize_]|_▷_Buat_array_ global_stack_berukuran_maxSize_|
|2:|**procedure** INITIALIZESTACK()||
|3:<br>4:|_topO fStack ←_0<br> **end procedure**|_▷topOfStack_juga merupakan variabel global|
|5:|**procedure** PUSH(_item_)||
|6:|_topO fStack ←topO fStack_+1||
|7:|_stack_[_topO fStack_]_←item_||
|8:|**end procedure**||
|9:|**procedure** POP()||
|10:|_topO fStack ←topO fStack −_1||
|11:|**end procedure**||
|12:|**function** TOP()||
|13:|**return**_stack_[_topO fStack_]||
|14:|**end function**||
|15:|**function** ISEMPTY()||
|16:|**if**_topO fStack_=0**then**||
|17:|**return**_true_||
|18:|**else**||
|19:|**return** _false_||
|20:|**end if**||
|21:|**end function**||



Saat mengimplementasikan kode di atas, pastikan nilai _maxSize_ sama dengan maksimal operasi _push_ yang mungkin dilakukan. Dalam pemrograman kompetitif, biasanya banyaknya operasi _push_ yang mungkin dapat diperkirakan dari soal yang diberikan. Perhatikan juga bahwa pada operasi _pop_ , kita tidak benar-benar menghapus elemennya, melainkan hanya variabel penunjuknya yang "dimundurkan". 
Contoh Soal 8.2: Pencarian string 

Anda diberikan sebuah string, misalnya `acaabcbcd` . Cari string `abc` dalam string tersebut. Jika ditemukan maka hapus string `abc` tersebut, lalu ulangi pencarian. Pencarian berakhir ketika tidak terdapat string `abc` lagi. Anda diminta untuk menentukan total penghapusan yang berhasil dilakukan. 

### **Contoh** 

Pada string `acaabcbcd` terdapat sebuah string `abc` , dan hapus string tersebut menjadi `acabcd` . Lalu, ditemukan lagi string `abc` dan hapus menjadi `acd` . Karena tidak ditemukan lagi string `abc` , maka jawabannya adalah 2. 

Soal tersebut dapat diselesaikan dengan cara berikut: 

- Lakukan iterasi setiap karakter pada string tersebut. 

- Untuk setiap karakter, _push_ ke dalam _stack_ . 

- Cek 3 karakter teratas pada _stack_ . 

- Jika 3 karakter teratas merupakan `abc` , artinya terdapat 1 penghapusan. Lalu _pop_ ketiga huruf tersebut dari _stack_ . 

Pada soal ini, Anda harus dapat memodifikasi struktur data _stack_ agar Anda dapat melakukan operasi _top_ pada 3 elemen teratas. Kompleksitas total adalah _O_ ( _N_ ), dengan _N_ merupakan panjang string. 

## **_Queue_** 

Apakah anda pernah melihat antrean pembelian? Struktur data _queue_ mirip dengan analogi antrean tersebut. Saat seorang ingin masuk ke antrean, maka orang tersebut harus mengantre dari belakang. Sementara itu, orang yang dilayani terlebih dahulu adalah orang yang paling depan. 

Struktur data _queue_ menyimpan informasi dalam bentuk antrean. Informasi yang baru dimasukkan ke paling belakang antrean. Hanya informasi paling depan yang bisa diakses/dihapus pada setiap waktunya. Oleh karena itu struktur data _queue_ disebut memiliki sifat FIFO ( _First In First Out_ ).

![Gambar 8.2: Ilustrasi penambahan dan penghapusan data pada _queue_ .](/images/pkd/gambar_8_2.png)

* 



Gambar 8.2: Ilustrasi penambahan dan penghapusan data pada _queue_ .*

_Queue_ memiliki beberapa operasi yang dapat dilakukan: 

- _push_ , yaitu memasukkan elemen baru ke bagian akhir antrean. 

- _pop_ , yaitu mengeluarkan elemen paling depan antrean. 

- _front_ , yaitu mengakses elemen yang paling depan antrean. 
- _isEmpty_ , yaitu memeriksa apakah antrean saat ini kosong. 

## **Aplikasi** **_Queue_** 

Pada komputer _queue_ digunakan untuk berbagai hal yang memerlukan antrean. Misalnya antrean berkas-berkas yang akan diunduh dari internet untuk ditampilkan pada _browser_ Anda. _Queue_ akan sering kita gunakan ketika sudah memasuki materi graf, tepatnya ketika melakukan _breadth-first search_ . 

## **Implementasi** **_Queue_** 

Anda dapat mengimplementasikan _queue_ menggunakan sebuah _array_ dan dua variabel penunjuk. Variabel penunjuk ini menyatakan indeks _array_ yang menjadi elemen paling depan dan belakang _queue_ . Kedua variabel penunjuk ini selalu bergerak maju. Seluruh operasi dapat dilakukan dalam _O_ (1). Gambar 42 ini merupakan _pseudocode_ implementasi _queue_ menggunakan _array_ . 

- **Algoritma 42** Implementasi _queue_ menggunakan _array_ . 1: _queue ←_ **new integer** [ _maxSize_ ] _▷_ Buat _array_ global _queue_ berukuran _maxSize_ 2: **procedure** INITIALIZEQUEUE() 3: _head ←_ 0 _▷ head_ dan _tail_ juga merupakan variabel global 4: _tail ←−_ 1 5: **end procedure** 6: **procedure** PUSH( _item_ ) 7: _tail ← tail_ + 1 8: _queue_ [ _tail_ ] _← item_ 9: **end procedure** 

- 10: **procedure** POP() 11: _head ← head_ + 1 12: **end procedure** 13: **function** FRONT() 14: **return** _queue_ [ _head_ ] 15: **end function** 16: **function** ISEMPTY() 17: **if** _head > tail_ **then** 18: **return** _true_ 19: **else** 20: **return** _false_ 21: **end if** 22: **end function** 

Kelemahan dari implementasi ini adalah beberapa elemen di bagian awal _array_ tidak digunakan kembali. Misalnya telah dilakukan 15 kali _push_ dan 11 kali _pop_ , maka sebanyak 
11 elemen pertama pada _array_ tidak akan digunakan kembali. Ini adalah pemborosan, karena aslinya hanya terdapat 4 elemen di dalam _queue_ . Meskipun demikian, dalam dunia kompetisi hal ini masih dapat diterima. Pastikan nilai _maxSize_ sama dengan maksimal operasi _push_ yang mungkin dilakukan.
