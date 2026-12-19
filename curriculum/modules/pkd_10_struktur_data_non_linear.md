# PKD Bab 10: Struktur Data Non-Linear (DSU & MST)

> **Sumber Resmi Materi Teori:** Buku *Pemrograman Kompetitif Dasar* (PKD) - Ikatan Alumni Tim Olimpiade Komputer Indonesia (IA-TOKI).  
> Jalur: **OSN Informatika (Buku PKD & C++)**

---

Struktur data tidak harus selalu menyimpan data pada sebuah rantai lurus. Terdapat pula struktur data yang menyimpan datanya pada struktur bercabang yang memungkinkan pelaksanaan suatu operasi secara efisien. Pada bagian ini, kita akan mempelajari struktur data _disjoint set_ dan _heap_ . 

## **_Disjoint Set_** 

_Disjoint set_ merupakan struktur data yang efisien untuk mengelompokkan elemenelemen secara bertahap. _Disjoint set_ mendukung operasi _join_ , yaitu menggabungkan kelompok dari sepasang elemen. Operasi lain yang didukung adalah _check_ , yaitu memeriksa apakah sepasang elemen berada di kelompok yang sama. Sebagai motivasi, perhatikan contoh soal berikut: 

Contoh Soal 10.1: Membangun Jalan Antar Kandang 

Pak Dengklek memiliki _N_ kandang bebek yang tersebar di peternakannya, dinomori dari 1 sampai dengan _N_ . Setiap pagi, Pak Dengklek akan mengunjungi satu per satu kandang dan memberi makan bebek-bebeknya. 

Berhubung musim hujan telah tiba, tanah di peternakan Pak Dengklek menjadi becek dan perjalanan antar kandang ke kandang menjadi tidak nyaman. Untuk mengatasi masalah ini, Pak Dengklek berencana membangun jalan setapak yang menghubungkan kandang-kandangnya. 

Dalam merencanakan pembangunan jalan ini, Pak Dengklek meminta bantuan Anda untuk melaksanakan sejumlah operasi. Setiap operasi dapat berbentuk salah satu dari: 

- join( _a_ , _b_ ), artinya Pak Dengklek akan membangun jalan yang menghubungkan kandang _a_ dengan kandang _b_ . Kini seseorang dapat berpindah dari kandang _a_ ke kandang _b_ (dan sebaliknya) dengan jalan ini. 

- check( _a_ , _b_ ), artinya Pak Dengklek ingin mengetahui apakah kandang _a_ dan kandang _b_ terhubung? 

Pak Dengklek mendefinisikan dua kandang dikatakan terhubung apabila seseorang yang berada di kandang _a_ dapat berpindah ke kandang _b_ dengan menggunakan serangkaian jalan setapak (boleh nol). 

Bantulah Pak Dengklek dalam melaksanakan operasi-operasi tersebut! 

Kita dapat merepresentasikan kandang-kandang yang saling terhubung oleh serangkaian jalan dengan himpunan. Pada awalnya, setiap kandang terhubung hanya dengan dirinya sendiri, jadi setiap kandang membentuk himpunannya masing-masing. Ketika terdapat pembangunan jalan dari kadang _a_ ke kandang _b_ , seluruh kandang yang terhubung dengan kandang _a_ kini terhubung dengan seluruh kandang yang terhubung dengan kandang _b_ . Operasi ini dapat dipandang sebagai operasi penggabungan himpunan. Sementara itu, 
pemeriksaan apakah sepasang kandang terhubung dapat dilakukan dengan memeriksa apakah kedua kandang berada pada himpunan yang sama. 

Sebagai contoh, misalkan _N_ = 5. Kondisi himpunan pada awalnya adalah _{_ 1 _}, {_ 2 _}, {_ 3 _}, {_ 4 _}, {_ 5 _}_ . Berikut contoh operasi-operasi secara berurutan dan perilaku yang diharapkan: 

1. join(1, 4), kini himpunan yang ada adalah _{_ 1 _,_ 4 _}, {_ 2 _}, {_ 3 _}, {_ 5 _}_ . 

2. check(1, 2): laporkan bahwa 1 dan 2 berada di kelompok berbeda. 

3. join(1, 2), kini kelompok yang ada adalah _{_ 1 _,_ 2 _,_ 4 _}, {_ 3 _}, {_ 5 _}_ . 

4. check(1, 2): laporkan bahwa 1 dan 2 berada di kelompok yang sama. 

5. join(3, 5), kini kelompok yang ada adalah _{_ 1 _,_ 2 _,_ 4 _}, {_ 3 _,_ 5 _}_ . 

6. join(2, 3), kini kelompok yang ada adalah _{_ 1 _,_ 2 _,_ 3 _,_ 4 _,_ 5 _}_ . 

7. check(1, 5): laporkan bahwa 1 dan 5 berada di kelompok yang sama. 

Solusi yang dapat digunakan adalah dengan merepresentasikan setiap kandang sebagai _node_ seperti dalam konsep graf. Operasi _join_ dapat dianggap sebagai penambahan _edge_ . Sedangkan untuk setiap operasi _check_ , diperlukan penjelajahan graf untuk memeriksa apakah kedua _node_ terhubung. Representasi graf yang paling efisien dalam permasalahan ini adalah _adjacency list_ . 

Kompleksitas _check_ adalah $\mathcal{O}(N^2)$ apabila penjelajahan graf dilakukan secara naif dan seluruh kemungkinan _edge_ dilalui. Solusi sederhana ini tidak efisien ketika banyak dilakukan operasi check( _a_ , _b_ ). Oleh karena itu diperlukan sebuah struktur data efisien yang dapat menyelesaikan permasalahan ini. 

## **Konsep** **_Disjoint Set_** 

Ide dasar untuk menyelesaikan permasalahan tersebut adalah: untuk setiap kelompok yang ada, pilih suatu elemen sebagai perwakilan kelompok. Perlu diperhatikan untuk setiap elemen perlu mengetahui siapa perwakilan kelompoknya. Untuk memeriksa apakah dua elemen berada pada kelompok yang sama, periksa apakah perwakilan kelompok mereka sama. Untuk menggabungkan kelompok dari dua elemen, salah satu perwakilan kelompok elemen perlu diwakilkan oleh perwakilan kelompok elemen lainnya. 

Setiap elemen perlu menyimpan _pointer_ ke elemen yang merupakan perwakilannya. _Pointer_ yang ditunjuk oleh suatu perwakilan kelompok adalah dirinya sendiri. Karena pada awalnya setiap elemen membentuk kelompoknya sendiri, maka awalnya setiap _pointer_ ini menunjuk pada dirinya sendiri. Untuk mempermudah, mari kita sebut _pointer_ ini sebagai _parent_ .

![Gambar 10.1: Ilustrasi dua kelompok elemen berikut _parent_ dari masing-masing elemen pada _disjoint set_ .](/images/pkd/gambar_10_1.png)

* 



- Gambar 10.1: Ilustrasi dua kelompok elemen berikut _parent_ dari masing-masing elemen pada _disjoint set_ .*
### **Inisialisasi** **_Disjoint Set_** 

Inisialisasi _disjoint set_ untuk _N_ elemen dapat dilakukan dengan menyimpan _parent_ dari masing-masing elemen berupa diri sendiri. Kita dapat menggunakan _array_ untuk menyimpan _parent_ setiap elemen. Pada Algoritma 48, _array par_ menyimpan indeks elemen yang ditunjuk sebagai _parent_ dari suatu elemen. 

**Algoritma 48** Inisialisasi dari _disjoint set_ .

![Gambar 10.2: Hasil dari inisialisasi _disjoint set_ . Setiap elemen menunjuk ke dirinya sendiri.](/images/pkd/gambar_10_2.png)

* 







Gambar 10.2: Hasil dari inisialisasi _disjoint set_ . Setiap elemen menunjuk ke dirinya sendiri.*

### **Operasi** **_Join_** 

Ketika kelompok dua elemen perlu digabungkan, ubah _parent_ dari salah satu perwakilan kelompok ke perwakilan kelompok lainnya. 

Perhatikan bahwa yang perlu diubah adalah _parent_ dari perwakilan kelompok suatu elemen, bukan _parent_ elemen itu sendiri. Hal ini menjamin seluruh elemen pada kelompok tersebut kini menunjuk pada perwakilan dari kelompok lainnya, yang berarti seluruh elemen pada kedua kelompok kini menunjuk pada perwakilan kelompok yang sama.

![Gambar 10.3: Contoh operasi _join_ pada dua elemen dan hasilnya.](/images/pkd/gambar_10_3.png)

* 







Gambar 10.3: Contoh operasi _join_ pada dua elemen dan hasilnya.*

Secara sederhana, operasi _join_ dapat dituliskan dalam Algoritma 49. 

### **Operasi** **_findRepresentative_** 

Fungsi FINDREPRESENTATIVE( _x_ ) mengembalikan elemen perwakilan dari kelompok tempat elemen _x_ berada. Fungsi FINDREPRESENTATIVE( _x_ ) dapat diimplementasikan secara 
### **Algoritma 49** Operasi penggabungan kelompok pada _disjoint set_ . 

```pascal
1:   procedure JOIN( a, b )
2:       repA ← FINDREPRESENTATIVE( a )
3:       repB ← FINDREPRESENTATIVE( b )
4:       par [ repA ] = repB
5:   end procedure
```

** 

rekursif, yaitu dengan menelusuri _parent_ dari suatu elemen sampai ditemukan elemen yang memiliki _parent_ berupa dirinya sendiri, seperti yang ditunjukkan pada Algoritma 50. 

### **Algoritma 50** Pencarian perwakilan kelompok dari suatu elemen _x_ . 

```pascal
1:   function FINDREPRESENTATIVE( x )
2:       if par [ x ] = x then
3:           return x
4:       else
5:           return FINDREPRESENTATIVE( par [ x ])
6:       end if
7:   end function
```

** 

Fungsi FINDREPRESENTATIVE memiliki kekurangan yaitu kompleksitasnya sebesar _O_ ( _L_ ), dengan _L_ adalah panjangnya jalur dari elemen _x_ sampai elemen perwakilan kelompoknya. Ketika _L_ mendekati _N_ , fungsi ini tidak efisien bila dipanggil berkali-kali. Oleh karena itu kita dapat menerapkan teknik _path compression_ , yaitu mengubah nilai _parent_ dari setiap elemen yang dilalui **langsung** ke elemen perwakilan kelompok. Hal ini menjamin untuk pemanggilan FINDREPRESENTATIVE berikutnya pada elemen yang bersangkutan bekerja secara lebih efisien.

![Gambar 10.4: Gambar (a) menunjukkan contoh pemanggilan FINDREPRESENTATIVE pada elemen _x_ , yang membutuhkan kompleksitas sebesar _O_ ( _L_ ). Gambar (b) menunjukkan hasil _path compression_ sesudah pemanggilan FINDREPRESENTATIVE.](/images/pkd/gambar_10_4.png)

* 





Gambar 10.4: Gambar (a) menunjukkan contoh pemanggilan FINDREPRESENTATIVE pada elemen _x_ , yang membutuhkan kompleksitas sebesar _O_ ( _L_ ). Gambar (b) menunjukkan hasil _path compression_ sesudah pemanggilan FINDREPRESENTATIVE.*

Implementasi dari _path compression_ cukup dilakukan dengan menambahkan pencatatan elemen perwakilan kelompok untuk setiap elemen yang dilalui. 
**Algoritma 51** Pencarian perwakilan kelompok dari suatu elemen _x_ yang efisien dengan _path compression_ . 

```pascal
1:   function FINDREPRESENTATIVE( x )
2:       if par [ x ] = x then
3:           return x
4:       else
5:           par [ x ] ← FINDREPRESENTATIVE( par [ x ]) ▷ Catat elemen representatifnya
6:           return par [ x ]
7:       end if
8:   end function
```

** 

## **Operasi** **_check_** 

Operasi untuk memeriksa apakah _a_ dan _b_ berada pada kelompok yang sama dapat dilakukan dengan memeriksa apakah keduanya memiliki perwakilan kelompok yang sama. Hal ini ditunjukkan pada Algoritma 52. 

**Algoritma 52** Implementasi pemeriksaan apakah _a_ dan _b_ berada pada kelompok yang sama. 

```pascal
1:   function CHECK( a, b )
2:       return FINDREPRESENTATIVE( a ) = FINDREPRESENTATIVE( b )
3:   end function
```

** 

## **Analisis Kompleksitas** 

Apabila seluruh _parent_ elemen sudah dikenakan _path compression_ , maka setiap elemen langsung menunjuk ke elemen perwakilan kelompoknya. Artinya, kini fungsi FINDREPRESENTATIVE bekerja dalam _O_ (1). Kompleksitas satu kali pemanggilan FINDREPRESENTATIVE tidak dapat didefinisikan secara pasti. Perhitungan secara matematis membuktikan bahwa dengan _path compression_ , kompleksitas untuk _M_ operasi FINDREPRESENTATIVE dan _N −_ 1 operasi JOIN, dengan _M ≥ N_ , bekerja dalam _O_ ( _M_ log _N_ ).$^{14}$ 

## **_Heap_** 

_Heap_ merupakan struktur data yang umum dikenal pada ilmu komputer. Nama _heap_ sendiri berasal dari Bahasa Inggris, yang berarti "gundukan". _Heap_ merupakan struktur data yang mampu mencari nilai terbesar secara efisien dari sekumpulan elemen yang terus bertambah. Untuk lebih jelasnya, perhatikan contoh berikut. 

Contoh Soal 10.2: Hobi Batu Akik 

Di belakang peternakan Pak Dengklek, terdapat sebuah gua yang kaya akan batu akik. Setiap kali Pak Dengklek melewatinya, ia akan mengambil sebuah batu akik untuk dibawa pulang. Karena pernah belajar ilmu kebumian, Pak Dengklek dapat menilai seberapa berharganya batu akik yang ia ambil. Untuk kemudahan, Pak Dengklek memberikan nilai harga tersebut berupa suatu bilangan bulat. 
Pak Blangkon, sahabat karib Pak Dengklek, sering mengunjungi Pak Dengklek untuk membeli batu akik. Sebagai penggemar berat batu akik, ia hanya tertarik dengan batu akik paling berharga. Pak Blangkon akan meminta Pak Dengklek menunjukkan harga tertinggi yang ada, dan apabila disukai, batu tersebut akan dibeli. Pak Dengklek kadang-kadang kewalahan, karena batu akik yang ia miliki bisa jadi sangat banyak sehingga pencarian batu paling berharga menjadi repot. Ia meminta bantuan Anda untuk melakukan pencatatan atas batu yang dimiliki dan melayani Pak Blangkon secara efisien. 

Bantulah Pak Dengklek! 

### **Contoh** 

Misalkan: 

- simpan(x) menyatakan Pak Dengklek membawa pulang batu akik seharga x. 

- lihat() menyatakan Pak Blangkon ingin tahu harga tertinggi untuk batu akik yang dimiliki Pak Dengklek pada saat ini. 

- jual() menyatakan Pak Dengklek menjual batu akik dengan harga tertinggi kepada Pak Blangkon. 

Berikut contoh operasinya dan perilaku yang diharapkan: 

- simpan(5), harga-harga batu akik yang disimpan: [5]. 

- simpan(7), harga-harga batu akik yang disimpan: [5, 7]. 

- simpan(3), harga-harga batu akik yang disimpan: [5, 7, 3]. 

- lihat(), laporkan bahwa 7 merupakan harga tertinggi dari batu akik yang disimpan. 

- jual(), harga-harga batu akik yang tersisa: [5, 3]. 

- lihat(), laporkan bahwa 5 merupakan harga tertinggi dari batu akik yang disimpan. 

Mari kita mulai dengan solusi sederhana. Solusi paling mudah adalah membuat sebuah _array_ dan variabel yang menunjukkan posisi terakhir elemen pada _array_ . Untuk setiap operasi simpan(x), isikan nilai x pada elemen _array_ yang ditunjuk, geser variabel penunjuk ke belakang, lalu urutkan data secara menaik. Operasi lihat() dapat dilayani dengan mengembalikan elemen terbesar yang dipastikan berada di paling belakang _array_ . Operasi jual() dapat dilayani dengan menggeser variabel penunjuk ke depan, sehingga elemen terbesar kini tidak dianggap berada di dalam _array_ . 

Misalkan _N_ menyatakan banyaknya elemen yang terisi pada _array_ . Jika pengurutan yang digunakan adalah _quicksort_ , maka operasi simpan(x) berlangsung dalam _O_ ( _N_ log _N_ ). Operasi lihat() dan jual() berlangsung dalam _O_ (1). Perhatikan bahwa pengurutan akan lebih efisien jika digunakan _insertion sort_ , sehingga kompleksitas simpan(x) menjadi _O_ ( _N_ ). Kompleksitas dari solusi sederhana ini ditunjukkan pada Tabel 10.1. 

Solusi sederhana ini tidak efisien ketika banyak dilakukan operasi add( _x_ ). Kita akan mempelajari bagaimana _heap_ mengatasi masalah ini secara efisien. 
Tabel 10.1: Kompleksitas solusi Hobi Batu Akik dengan solusi sederhana. 

|Operasi|Dengan_insertion sort_|
|---|---|
|simpan(x)|_O_(_N_)|
|lihat()|_O_(1)|
|jual()|_O_(1)|

![Gambar 10.5: Contoh _binary heap_ .](/images/pkd/gambar_10_5.png)

*







Gambar 10.5: Contoh _binary heap_ .*

## **Konsep** **_Heap_** 

Secara umum, _heap_ mendukung operasi-operasi sebagai berikut: 

- _push_ , yaitu memasukkan elemen baru ke penyimpanan. 

- _pop_ , yaitu membuang elemen **terbesar** dari penyimpanan. 

- _top_ , yaitu mengakses elemen **terbesar** dari penyimpanan. 

Operasi _heap_ tersebut dapat diimplementasikan dengan berbagai cara. Kita akan mempelajari salah satunya, yaitu _binary heap_ . 

## **Struktur** **_Binary Heap_** 

Struktur data _Binary Heap_ memiliki sifat: 

- Berstruktur _complete binary tree_ . 

- Setiap _node_ merepresentasikan elemen yang disimpan pada _heap_ . 

- Setiap _node_ memiliki nilai yang **lebih besar** daripada _node_ anak-anaknya. 

Pada gambar 10.6, pohon tersebut bukanlah sebuah _binary heap_ . Perhatikan _node_ yang ditandai. _Node_ tersebut memiliki nilai 7, sementara salah satu anaknya memiliki

![Gambar 10.6: Contoh bukan _binary heap_ .](/images/pkd/gambar_10_6.png)

* 





Gambar 10.6: Contoh bukan _binary heap_ .*

![Gambar 10.7: Tahap 1: Bentuk awal _heap_ .](/images/pkd/gambar_10_7.png)

*


Gambar 10.7: Tahap 1: Bentuk awal _heap_ .*

![Gambar 10.8: Tahap 2: Kondisi _heap_ setelah ditambahkan _node_ baru pada bagian akhir _complete binary tree_ .](/images/pkd/gambar_10_8.png)

*





Gambar 10.8: Tahap 2: Kondisi _heap_ setelah ditambahkan _node_ baru pada bagian akhir _complete binary tree_ .*

nilai 9. Ini melanggar aturan setiap _node_ memiliki nilai yang **lebih besar** daripada _node_ anak-anaknya. 

_Binary heap_ perlu memiliki struktur seperti ini untuk menjamin operasi-operasinya dapat dilakukan secara efisien. Misalkan _N_ adalah banyaknya elemen yang sedang disimpan. Operasi _push_ dan _pop_ bekerja dalam _O_ (log _N_ ), sementara _top_ bekerja dalam _O_ (1). Kita akan melihat satu per satu bagaimana operasi tersebut dilaksanakan. 

## **Operasi** **_Push_** 

Operasi _push_ pada _binary heap_ dilakukan dengan 2 tahap: 

1. Tambahkan _node_ baru di posisi yang memenuhi aturan _complete binary tree_ . 

2. Selama elemen _node_ yang merupakan orang tua langsung dari elemen ini memiliki nilai yang lebih kecil, tukar nilai elemen kedua _node_ tersebut. 

Sebagai contoh, misalkan hendak ditambahkan elemen bernilai 8 ke suatu _binary heap_ yang ditunjukkan pada Gambar 10.7. Untuk selanjutnya, Gambar 10.8 sampai dengan Gambar 10.11 menyimulasikan secara bertahap untuk operasi penambahan elemen. 

Kasus terburuk terjadi ketika pertukaran yang terjadi paling banyak. Hal ini terjadi ketika elemen yang dimasukkan merupakan nilai yang paling besar pada _heap_ . Banyaknya pertukaran yang terjadi sebanding dengan kedalaman dari _complete binary tree_ , yaitu _O_ (log _N_ ). Dengan demikian, kompleksitas untuk operasi _push_ adalah _O_ (log _N_ ). 

## **Operasi** **_Pop_** 

Operasi _pop_ pada _binary heap_ dilakukan dengan 3 tahap:

![Gambar 10.9: Tahap 3: Penukaran nilai pada _node_ baru dengan _parent_ -nya karena nilainya lebih kecil.](/images/pkd/gambar_10_9.png)

* 


Gambar 10.9: Tahap 3: Penukaran nilai pada _node_ baru dengan _parent_ -nya karena nilainya lebih kecil.*

![Gambar 10.10: Tahap 4: Penukaran lanjutan nilai pada _node_ baru dengan _parent_ -nya karena nilainya juga lebih kecil.](/images/pkd/gambar_10_10.png)

*





Gambar 10.10: Tahap 4: Penukaran lanjutan nilai pada _node_ baru dengan _parent_ -nya karena nilainya juga lebih kecil.*

![Gambar 10.11: Tahap 5: _Node_ baru telah memenuhi kondisi yang diperlukan pada _heap_ , operasi _push_ selesai](/images/pkd/gambar_10_11.png)

*





Gambar 10.11: Tahap 5: _Node_ baru telah memenuhi kondisi yang diperlukan pada _heap_ , operasi _push_ selesai*

![Gambar 10.12: Tahap 1: Struktur _heap_ setelah elemen _root_ dengan elemen terakhir ditukar.](/images/pkd/gambar_10_12.png)

*


- Gambar 10.12: Tahap 1: Struktur _heap_ setelah elemen _root_ dengan elemen terakhir ditukar.*

![Gambar 10.13: Tahap 2: Hapus elemen terakhir pada _heap_ .](/images/pkd/gambar_10_13.png)

*





Gambar 10.13: Tahap 2: Hapus elemen terakhir pada _heap_ .*

1. Tukar posisi elemen pada _root_ dengan elemen terakhir mengikuti aturan _complete binary tree_ . 

2. Buang elemen terakhir _binary heap_ , yang telah berisi elemen dari _root_ . 

3. Selama elemen yang ditukar ke posisi _root_ memiliki anak langsung yang berelemen lebih besar, tukar elemen tersebut dengan salah anaknya yang memiliki elemen **terbesar** . 

Misalkan akan dilakukan _pop_ pada _heap_ pada Gambar 10.11. Untuk selanjutnya, Gambar 10.12 sampai dengan Gambar 10.16 akan menggambarkan simulasi secara bertahap untuk operasi _pop_ . 

Kasus terburuk juga terjadi ketika pertukaran yang terjadi paling banyak. Hal ini terjadi ketika elemen yang ditempatkan di _root_ cukup kecil, sehingga perlu ditukar sampai ke tingkat paling bawah. Banyaknya pertukaran yang terjadi sebanding dengan kedalaman

![Gambar 10.14: Tahap 3: Perbaiki struktur _heap_ dengan menukar elemen pada _root_ dengan anaknya yang bernilai terbesar.](/images/pkd/gambar_10_14.png)

* 





- Gambar 10.14: Tahap 3: Perbaiki struktur _heap_ dengan menukar elemen pada _root_ dengan anaknya yang bernilai terbesar.*

![Gambar 10.15: Tahap 4: Lanjutkan penukaran terhadap anaknya yang bernilai terbesar.](/images/pkd/gambar_10_15.png)

*


Gambar 10.15: Tahap 4: Lanjutkan penukaran terhadap anaknya yang bernilai terbesar.*

![Gambar 10.16: Tahap 5: Kini sudah tidak ada anak yang bernilai lebih besar, operasi _pop_ selesai.](/images/pkd/gambar_10_16.png)

*





Gambar 10.16: Tahap 5: Kini sudah tidak ada anak yang bernilai lebih besar, operasi _pop_ selesai.*

dari _complete binary tree_ . Dengan demikian, kompleksitas untuk operasi _pop_ adalah _O_ (log _N_ ). 

## **Operasi** **_Top_** 

Operasi _top_ adalah operasi untuk mengambil nilai terbesar pada _heap_ . Karena setiap _node_ memiliki nilai yang **lebih besar** daripada _node_ anak-anaknya, maka nilai terbesar dari seluruh _heap_ selalu terletak di _root_ . Oleh karena itu, operasi ini cukup mengembalikan nilai dari _root_ . Kompleksitas operasi ini adalah _O_ (1). 

Dengan demikian, berkat penerapan _heap_ , seluruh operasi pada persoalan Hobi Batu Akik dapat dilakukan dengan efisien. Tabel 10.2 menunjukkan kompleksitas masing-masing operasi untuk solusi dengan _insertion sort_ dan dengan _heap_ . 

Tabel 10.2: Perbandingan kompleksitas solusi Hobi Batu Akik. 

|Operasi|Dengan_insertion sort_|Dengan_heap_|
|---|---|---|
|simpan(x)|_O_(_N_)|_O_(log_N_)|
|lihat()|_O_(1)|_O_(1)|
|jual()|_O_(1)|_O_(log_N_)|



## **Implementasi** **_Binary Heap_** 

Untuk mengimplementasikan _binary heap_ , dibutuhkan implementasi dari _tree_ . Implementasi representasi _tree_ dapat menggunakan teknik representasi graf yang telah

![Gambar 10.17: Contoh penomoran indeks _complete binary tree_ pada _array_ .](/images/pkd/gambar_10_17.png)

* 
Gambar 10.17: Contoh penomoran indeks _complete binary tree_ pada _array_ .*

dipelajari sebelumnya. Namun, untuk _tree_ dengan kondisi tertentu, kita dapat menggunakan representasi yang lebih sederhana. Terutama pada kasus ini, yang mana _tree_ yang diperlukan adalah _complete binary tree_ . 

_Complete binary tree_ dapat direpresentasikan dengan sebuah _array_ . Misalkan _array_ ini bersifat _zero-based_ , yaitu dimulai dari indeks 0. Elemen pada indeks ke- _i_ menyatakan elemen pada _node_ ke- _i_ . Anak kiri dari _node_ ke- _i_ adalah _node_ ke-(2 _i_ + 1). Anak kanan dari _node_ ke- _i_ adalah _node_ ke-(2 _i_ + 2). 

Dengan logika yang serupa, orang tua dari _node_ ke- _i_ adalah *node* ke-$\lfloor \frac{i-1}{2} \rfloor$. Apabila</sup> Anda memutuskan untuk menggunakan _array one-based_ , maka rumusnya menjadi: 

- Anak kiri: 2 _i_ . 

- Anak kanan: 2 _i_ + 1. 

- Orang tua: _⌊i/_ 2 _⌋_ 

Karena panjang _array_ dapat bertambah atau berkurang, diperlukan _array_ yang ukurannya dinamis. Namun, pada contoh ini, kita akan menggunakan _array_ berukuran statis dan sebuah variabel yang menyatakan ukuran _array_ saat ini. Ukuran _array_ statis ini bisa dibuat sebesar banyaknya operasi _push_ paling banyak yang mungkin dilakukan, yang misalnya dinyatakan sebagai _maxSize_ . Algoritma 53 menunjukkan prosedur untuk melakukan inisialisasi pada _heap_ . 

**Algoritma 53** Inisialisasi pada _heap_ , _arrHeap_ dan _size_ merupakan variabel global. 

- 1: _arrHeap ←_ **new integer** [ _maxSize_ ] _▷_ Buat _array arrHeap_ berukuran _maxSize_ 2: **procedure** INITIALIZEHEAP() 3: _size ←_ 0 _▷_ Variabel yang menunjukkan ukuran _array_ saat ini. 4: **end procedure** 
Untuk memudahkan penulisan kode, mari definisikan fungsi pembantu yang ditunjukkan pada Algoritma 54. Secara berturut-turut, fungsi tersebut adalah fungsi untuk mencari indeks orang tua, anak kiri, maupun anak kanan dari suatu _node_ . Algoritma 55 sampai dengan Algoritma 57 menunjukkan implementasi untuk operasi _push_ , _pop_ , dan _top_ . 

**Algoritma 54** Fungsi-fungsi pembantu yang memudahkan implementasi _heap_ . 

- 1: **function** GETPARENT( _x_ ) 2: **return** ( _x −_ 1) **div** 2 

- 3: **end function** 

- 4: **function** GETLEFT( _x_ ) 

- 5: **return** 2 _x_ + 1 

- 6: **end function** 

- 7: **function** GETRIGHT( _x_ ) 

- 8: **return** 2 _x_ + 2 

- 9: **end function** 

**Algoritma 55** Prosedur untuk melakukan _push_ pada _heap_ . 

- 1: **procedure** PUSH( _val_ ) 

- 2: _i ← size_ 3: _arrHeap_ [ _i_ ] _← val_ 4: **while** ( _i >_ 0) _∧_ ( _arrHeap_ [ _i_ ] _> arrHeap_ [GETPARENT( _i_ )]) **do** 5: SWAP( _arrHeap_ [ _i_ ] _, arrHeap_ [GETPARENT( _i_ )]) 6: _i ←_ GETPARENT( _i_ ) 

- 7: **end while** 

- 8: _size ← size_ + 1 

- 9: **end procedure** 

## **Pembangunan** **_Heap_ Secara Efisien** 

Ketika Anda memiliki data _N_ elemen, dan hendak dimasukkan ke dalam _heap_ , Anda dapat: 

1. Membuat _heap_ kosong, lalu melakukan _push_ satu per satu hingga seluruh data dimuat _heap_ . Kompleksitasnya _O_ ( _N_ log _N_ ), atau 

2. Membuat _array_ dengan _N_ elemen, lalu _array_ ini dibuat menjadi _heap_ dalam _O_ ( _N_ ) menggunakan cara yang lebih efisien. 

Untuk membuat _heap_ dari _N_ elemen secara efisien, kita dapat membuat _array_ dengan _N_ elemen, lalu isi _array_ ini dengan elemen-elemen yang akan dimasukkan pada _heap_ . Kemudian lakukan langkah berikut untuk masing-masing _node_ , mulai dari tingkat kedua dari paling bawah sampai ke tingkat paling atas: 

1. Misalkan _node_ ini adalah _node x_ . 

2. Jadikan _subtree_ yang bermula pada _node x_ ini agar membentuk _heap_ dengan suatu operasi baru, yaitu **_heapify_** . 
### **Algoritma 56** Prosedur untuk melakukan _pop_ pada _heap_ . 

- 1: **procedure** POP() 2: SWAP( _arrHeap_ [0] _, arrHeap_ [ _size −_ 1]) 3: _size ← size −_ 1 _▷_ Lakukan pembuangan pada elemen terakhir 4: _i ←_ 0 5: _swapped ← true_ 6: **while** _swapped_ **do** _▷_ Perulangan untuk perbaikan struktur _heap_ 7: _maxIdx ← i_ 8: **if** (GETLEFT( _i_ ) _< size_ ) _∧_ ( _arrHeap_ [ _maxIdx_ ] _< arrHeap_ [GETLEFT( _i_ )]) **then** 9: _maxIdx ←_ GETLEFT( _i_ ) 

- 10: **end if** 11: **if** (GETRIGHT( _i_ ) _< size_ ) _∧_ ( _arrHeap_ [ _maxIdx_ ] _< arrHeap_ [GETRIGHT( _i_ )]) **then** 12: _maxIdx ←_ GETRIGHT( _i_ ) 13: **end if** 14: SWAP( _arrHeap_ [ _i_ ] _, arrHeap_ [ _maxIdx_ ]) 15: _swapped ←_ ( _maxIdx̸_ = _i_ ) _▷ true_ bila terjadi pertukaran 16: _i ← maxIdx_ 17: **end while** 18: **end procedure** 

### **Algoritma 57** Fungsi untuk melakukan _top_ pada _heap_ 

- 1: **function** TOP() 

- 2: **return** _arrHeap_ [0] 

- 3: **end function**

![Gambar 10.18: Operasi _heapify_ hanya dapat bekerja apabila _subtree_ kiri dan _subtree_ kanan dari _root_ telah membentuk _heap_ .](/images/pkd/gambar_10_18.png)

* 


Gambar 10.18: Operasi _heapify_ hanya dapat bekerja apabila _subtree_ kiri dan _subtree_ kanan dari _root_ telah membentuk _heap_ .*

**_Heapify_** adalah operasi untuk membentuk sebuah _heap_ yang bermula pada suatu _node_ , dengan asumsi anak kiri dan anak kanan _node_ tersebut sudah membentuk _heap_ . 

Berhubung kedua anak telah membentuk _heap_ , kita cukup memindahkan elemen _root_ ke posisi yang tepat. Jika elemen _root_ sudah lebih besar daripada elemen anaknya, tidak ada yang perlu dilakukan. Sementara bila elemen _root_ lebih kecil daripada salah satu elemen anaknya, tukar elemennya dengan elemen salah satu anaknya yang **paling besar** . Kegiatan ini sebenarnya sangat mirip dengan yang kita lakukan pada operasi _pop_ . _Heapify_ dapat diimplementasikan seperti yang ditunjukkan pada Algoritma 58. 

**Algoritma 58** Prosedur untuk melakukan _heapify_ pada _heap_ . 

```pascal
1:   procedure HEAPIFY( rootIdx )
2:       i ← rootIdx
3:       swapped ← true
4:       while swapped do
5:           maxIdx ← i
6:           if (GETLEFT( i ) < size ) ∧ ( arrHeap [ maxIdx ] < arrHeap [GETLEFT( i )]) then
7:               maxIdx ← GETLEFT( i )
8:           end if
9:           if (GETRIGHT( i ) < size ) ∧ ( arrHeap [ maxIdx ] < arrHeap [GETRIGHT( i )]) then
10:              maxIdx ← GETRIGHT( i )
11:          end if
12:          SWAP( arrHeap [ i ] , arrHeap [ maxIdx ])
13:          swapped ← ( maxIdx̸ = i ) ▷ true bila terjadi pertukaran
14:          i ← maxIdx
15:      end while
16:  end procedure
```

** 

Dengan adanya operasi _heapify_ , operasi _pop_ sendiri dapat kita sederhanakan seperti yang ditunjukkan pada Algoritma 59. 

Sekali melakukan _heapify_ , kasus terburuknya adalah elemen _root_ dipindahkan hingga ke paling bawah _tree_ . Jadi kompleksitasnya adalah _O_ ( _H_ ), dengan _H_ adalah ketinggian dari _complete binary tree_ . Berhubung _H_ = _O_ (log _N_ ), dengan _N_ adalah banyaknya elemen pada _heap_ , kompleksitas _heapify_ adalah _O_ (log _N_ ). 
### **Algoritma 59** Operasi _pop_ yang disederhanakan dengan _heapify_ .

![Gambar 10.19: Ilustrasi urutan pelaksanaan _heapify_ . Angka pada _node_ menyatakan urutan pelaksanaan _heapify_ .](/images/pkd/gambar_10_19.png)

* 





Gambar 10.19: Ilustrasi urutan pelaksanaan _heapify_ . Angka pada _node_ menyatakan urutan pelaksanaan _heapify_ .*

### **Implementasi Pembangunan** **_Heap_ Secara Efisien** 

Setelah memahami _heapify_ , kita dapat menulis prosedur pembangunan _heap_ dari _array A_ berisi _N_ elemen secara efisien. Prosedur ini ditunjukkan pada Algoritma 60. Elemen terakhir yang berada pada tingkat kedua paling bawah dapat ditemukan dengan mudah, yaitu elemen dengan indeks _N/_ 2 dibulatkan ke bawah dan dikurangi 1. 





### **Analisis Pembangunan** **_Heap_ Secara Efisien** 

Proses _heapify_ melakukan _N/_ 2 kali operasi yang masing-masing memiliki kompleksitas waktu _O_ (log _N_ ), sehingga kompleksitas akhirnya terkesan _O_ ( _N_ log _N_ ). Namun pada kasus ini, sebenarnya setiap _heapify_ tidak benar-benar _O_ (log _N_ ). Kenyataannya, banyak operasi _heapify_ yang dilakukan pada tingkat bawah, yang relatif lebih cepat dari _heapify_ pada tingkat di atas. Perhitungan secara matematis$^{15}$ membuktikan bahwa kompleksitas keseluruhan MAKEHEAP adalah _O_ ( _N_ ). 
## **Catatan Implementasi** **_Heap_** 

Tentu saja, Anda dapat membuat _heap_ dengan urutan yang terbalik, yaitu elemen terkecilnya di atas. Dengan demikian, operasi yang didukung adalah mencari atau menghapus elemen terkecil. Biasanya _heap_ dengan sifat ini disebut dengan **min-heap** , sementara _heap_ dengan elemen terbesar di atas disebut dengan **max-heap** . Agar lebih rapi, Anda dapat menggunakan **struct** (C) atau **class** (C++) pada implementasi _heap_ . Bagi pengguna C++, struktur data **priority_queue** dari _header_ **queue** merupakan struktur data _heap_ . 

Pada ilmu komputer, _heap_ dapat digunakan sebagai _priority queue_ , yaitu antrean yang terurut menurut suatu kriteria. Sifat _heap_ juga dapat digunakan untuk optimisasi suatu algoritma. Contoh paling nyatanya adalah untuk mempercepat algoritma Dijkstra, yang akan kita pelajari pada Bab 11. Berbagai solusi persoalan _greedy_ juga dapat diimplementasikan secara efisien dengan _heap_ . _Heap_ dapat pula digunakan untuk pengurutan yang efisien, dan akan dibahas pada bagian berikutnya. 

Dengan mempelajari _heap_ , Anda memperdalam pemahaman tentang bagaimana penggunaan struktur data yang tepat dapat membantu menyelesaikan persoalan tertentu secara efisien. 

## **Heapsort** 

Apakah Anda masih ingat dengan _selection sort_ ? Berikut adalah ringkasan langkahlangkahnya: 

1. Pilih elemen terkecil, lalu tempatkan di paling awal data. 

2. Ulangi hingga seluruh data terurut menaik. 

Pada _selection sort_ , langkah pencarian elemen terkecil dilakukan dengan _linear search_ . Langkah ini bisa kita optimisasikan menggunakan struktur data _heap_ , yang bisa mencari elemen terkecil dengan kompleksitas logaritmik. Algoritma pengurutan menggunakan _heap_ ini dinamakan **_heapsort_** . Implementasinya ditunjukkan pada Algoritma 61. 

**Algoritma 61** Prosedur _heapsort_ untuk mengurutkan _array A_ dengan ukuran _N_ secara menaik. 

- 1: **procedure** HEAPSORT( _A, N_ ) 2: MAKEHEAP(A, N) 

- 3: **for** _i ←_ 0 _, N −_ 1 **do** 4: _A_ [ _i_ ] _←_ TOP() 

- 5: POP() 

      - Heap yang dibuat adalah _min-heap_ 

   - Simpan elemen terkecil ke-i pada posisi ke-i 

      - Hapus elemen terkecil ke-i dari _heap_ 

- 6: **end for** 

- 7: **end procedure** 

Mari kita analisis kompleksitas dari algoritma _heapsort_ . Sebagaimana dijelaskan pada bagian sebelumnya, operasi MAKEHEAP memiliki kompleksitas waktu _O_ ( _N_ ). Kemudian, kita melakukan _N_ kali operasi POP, yang masing-masing memiliki kompleksitas waktu _O_ (log _N_ ). Maka, kompleksitas waktu dari algoritma _heapsort_ adalah _O_ ( _N_ + _N_ log _N_ ) = _O_ ( _N_ log _N_ ). 

_Heapsort_ memiliki kompleksitas waktu yang sama dengan _quicksort_ maupun _merge sort_ , yakni _O_ ( _N_ log _N_ ). Namun, _heapsort_ memiliki keuntungan yang tidak dimiliki keduanya, yaitu bisa melakukan _partial sort_ (pengurutan parsial). 
Pengurutan parsial adalah aktivitas mengurutkan _K_ elemen terkecil (atau terbesar) saja dari suatu _array_ . _Selection sort_ juga bisa melakukan pengurutan parsial, namun membutuhkan waktu _O_ ( _NK_ ). Dengan _heapsort_ , untuk melakukan pengurutan parsial kita cukup melakukan operasi POP sebanyak _K_ kali saja. Kompleksitas waktunya menjadi _O_ ( _N_ + _K_ log _N_ ), yang lebih baik dari _O_ ( _NK_ ).
