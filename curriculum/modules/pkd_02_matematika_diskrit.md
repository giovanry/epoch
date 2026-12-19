# PKD Bab 2: Matematika Diskret Dasar

> **Sumber Resmi Materi Teori:** Buku *Pemrograman Kompetitif Dasar* (PKD) - Ikatan Alumni Tim Olimpiade Komputer Indonesia (IA-TOKI).  
> Jalur: **OSN Informatika (Buku PKD & C++)**

---

Matematika diskret merupakan cabang matematika yang mempelajari tentang sifat bilangan bulat, logika, kombinatorika, dan graf. Ilmu pada jenis matematika ini digunakan sebagai dasar ilmu komputer secara umum. Pada bagian ini, kita akan mencakup dasar ilmu matematika diskret yang umum digunakan dalam pemrograman kompetitif. 

## **Arimetika Modular** 

**Modulo** merupakan suatu operator matematika untuk mendapatkan sisa bagi suatu bilangan terhadap suatu bilangan lainnya. Operasi modulo bisa dilambangkan dengan mod pada bahasa Pascal atau % pada bahasa C/C++ atau Java. Operasi _a_ mod _m_ biasa dibaca " _a_ modulo _m_ ", dan memberikan sisa hasil bagi _a_ oleh _m_ . Sebagai contoh: 

- 5 mod 3 = 2 

- 10 mod 2 = 0 

- 21 mod 6 = 3 

Sifat-sifat dasar dari operasi modulo adalah: 

- ( _a_ + _b_ ) mod _m_ = (( _a_ mod _m_ )+( _b_ mod _m_ )) mod _m_ 

- ( _a − b_ ) mod _m_ = (( _a_ mod _m_ ) _−_ ( _b_ mod _m_ )) mod _m_ 

- ( _a × b_ ) mod _m_ = (( _a_ mod _m_ ) _×_ ( _b_ mod _m_ )) mod _m_ 

- _a_$^{b_}$ mod _m_ = ( _a_ mod _m_ )$^{b_}$ mod _m_ 

- ( _−a_ ) mod _m_ = ( _−_ ( _a_ mod _m_ )+ _m_ ) mod _m_ 

Sifat-sifat tersebut dapat dimanfaatkan untuk mempermudah perhitungan modulo. Sebagai contoh, Anda diberikan bilangan _n_ dan _k_ , lalu diminta menghitung hasil _n_ ! mod _k_ . Pada contoh ini, _n_ ! = _n ×_ ( _n −_ 1) _×_ ( _n −_ 2) _× ... ×_ 1. Seandainya kita menghitung _n_ ! terlebih dahulu, kemudian baru dimodulo _k_ , kemungkinan besar kita akan mendapatkan _integer overflow_ . Ingat bahwa _n_ ! dapat bernilai sangat besar dan tidak dapat direpresentasikan dengan tipe data primitif _integer_ . Solusinya adalah melakukan modulo pada setiap fase perkalian. Contoh implementasi dapat dilihat pada Algoritma 2. Perhatikan pada baris ke-4, hasil perkalian selalu dimodulo untuk mencegah _integer overflow_ . 

**Algoritma 2** Fungsi faktorial dengan memanfaatkan modulo. 

```pascal
1:   function MODULARFACTORIAL( n, k )
2:       result ← 1
3:       for i ← 1 , n do
4:           result ← ( result × i ) mod k
5:       end for
6:       return result
7:   end function
```

** 

Anda perlu berhati-hati pada kasus pembagian, karena aritmetika modular tidak serta-merta bekerja. Diketahui sifat berikut: 


Contoh: 





Pada aritmetika modular, $\frac{a}{b} \pmod m$ biasa ditulis sebagai:</sup> 





dengan $b^{-1}$ adalah **modular multiplicative inverse** dari _b_ . Perhitungan _Modular multiplicative inverse_ tidak dibahas pada buku ini. Namun, jika Anda penasaran, _modular multiplicative inverse_ dapat dihitung menggunakan algoritma _extended euclid_$^{5}$ atau memanfaatkan teorema Euler.$^{6}$ 

## **Bilangan Prima** 

**Bilangan prima** merupakan bilangan bulat positif yang tepat memiliki dua faktor (pembagi), yaitu 1 dan dirinya sendiri. Beberapa contoh bilangan prima adalah 2 _,_ 3 _,_ 5 _,_ 13 _,_ 97. 

Lawan dari bilangan prima adalah **bilangan komposit** . Bilangan komposit adalah bilangan yang memiliki lebih dari dua faktor. Contoh dari bilangan komposit adalah 6 _,_ 14 _,_ 20 _,_ 25. 

## **Uji Keprimaan (** **_Primality Testing_ )** 

Aktivitas untuk mengecek apakah suatu bilangan bulat _N_ adalah bilangan prima disebut dengan **uji keprimaan** ( _primality testing_ ). Solusi yang mudah untuk mengecek apakah _N_ merupakan bilangan prima dapat dilakukan dengan mengecek apakah ada bilangan selain 1 dan _N_ yang habis membagi _N_ . Kita dapat melakukan iterasi dari 2 hingga _N −_ 1 untuk mengetahui apakah ada bilangan selain 1 dan _N_ yang habis membagi _N_ . Kompleksitas waktu untuk solusi ini adalah _O_ ( _N_ ). Solusi ini dapat dilihat pada Algoritma 3. 

Terdapat solusi uji keprimaan yang lebih cepat daripada _O_ ( _N_ ). Manfaatkan observasi bahwa jika _N_ = _a × b_ , dan _a ≤ b_ , maka _a ≤_ _~~√~~ N_ dan _b ≥_ _~~√~~ N_ . Kita tidak perlu memeriksa _b_ ; seandainya _N_ habis dibagi _b_ , tentu _N_ habis dibagi _a_ . Jadi kita hanya perlu memeriksa hingga _~~√~~ N_ . Jadi kompleksitas waktunya adalah _O_ ( _~~√~~ N_ ). Solusi ini dapat dilihat pada Algoritma 4. 

## **Pembangkitan Bilangan Prima (** **_Prime Generation_ )** 

Aktivitas untuk mendapatkan bilangan-bilangan prima disebut dengan pembangkitan bilangan prima. Misalnya, kita ingin mengetahui himpunan bilangan prima yang tidak lebih daripada _N_ . 
### **Algoritma 3** Uji keprimaan dengan melakukan pengecekan dari 2 sampai N-1. 

- 1: **function** ISPRIMENAIVE( _N_ ) 2: **if** _N ≤_ 1 **then** 3: **return** _false_ 4: **end if** 5: **for** _i ←_ 2 _, N −_ 1 **do** 6: **if** _N_ mod _i_ = 0 **then** 7: **return** _false_ 8: **end if** 9: **end for** 

- 10: **return** _true_ 11: **end function** 

- **Algoritma 4** Uji keprimaan dengan melakukan pengecekan dari 2 sampai _~~√~~ N_ . 1: **function** ISPRIMESQRT( _N_ ) 2: **if** _N ≤_ 1 **then** 3: **return** _false_ 4: **end if** 5: _i ←_ 2 6: **while** _i × i ≤ N_ **do** _▷_ Pertidaksamaan ini ekuivalen dengan _i ≤_ _~~√~~ N_ 7: **if** _N_ mod _i_ = 0 **then** 8: **return** _false_ 9: **end if** 

- 10: _i ← i_ + 1 11: **end while** 12: **return** _true_ 13: **end function** 

### **Algoritma 5** Pembangkitan Bilangan Prima dengan iterasi dan uji keprimaan. 

```pascal
1:   function SIMPLEPRIMEGENERATION( N )
2:       primeList ←{}
3:       for i ← 2 , N do
4:           if ISPRIMESQRT( i ) then
5:               primeList ← primeList ∪{i}
6:           end if
7:       end for
8:       return primeList
9:   end function
```

** 
### **Pembangkitan Prima Menggunakan Iterasi** 

Solusi sederhana dari pembangkitan bilangan bilangan prima adalah dengan iterasi dan uji keprimaan, seperti yang tertera pada Algoritma 5. 

Pada metode pembangkitan bilangan prima menggunakan iterasi, kita akan menguji keprimaan setiap angka dari 2 hingga _N_ . Uji keprimaan suatu bilangan _X_ yang mana _X ≤ N_ memiliki kompleksitas _O_ ( _~~√~~ X_ ). Kita tahu bahwa _~~√~~ X ≤_ _~~√~~ N_ , dan kita akan melakukan pengujian prima sebanyak _N_ bilangan. Maka kompleksitas akhirnya adalah _O_ ( _N_ _~~√~~ N_ ). 

### **Sieve of Eratosthenes** 

Terdapat solusi yang lebih cepat untuk membangkitkan bilangan prima, yaitu saringan Eratosthenes, atau **Sieve of Eratosthenes** . Ide utama utama dari algoritma ini adalah mengeliminasi bilangan-bilangan dari calon bilangan prima, yaitu bilangan komposit. 

Kita tahu bahwa suatu bilangan komposit _c_ dapat dinyatakan sebagai _c_ = _p × q_ , dengan _p_ suatu bilangan prima. Seandainya kita mengetahui suatu bilangan prima, kita dapat mengeliminasi kelipatan-kelipatan bilangan tersebut dari calon bilangan prima. 

Contoh: jika diketahui 7 adalah bilangan prima, maka 14, 21, 28, ... dieliminasi dari calon bilangan prima. 

Berikut prosedur dari Sieve of Eratosthenes: 

1. Awalnya seluruh bilangan bulat dari 2 hingga N belum dieliminasi. 

2. Lakukan iterasi dari 2 hingga N: 

   - a) Jika bilangan ini belum dieliminasi, artinya bilangan ini merupakan bilangan prima. 

   - b) Lakukan iterasi untuk mengeliminasi kelipatan bilangan tersebut. 

Algoritma 6 menunjukkan implementasi Sieve of Eratosthenes. Untuk mengimplementasikannya, kita dapat menggunakan _array boolean_ untuk menyimpan informasi apakah suatu bilangan telah tereliminasi. Untuk mencari bilangan prima yang _≤ N_ , diperlukan memori sebesar _O_ ( _N_ ). Untuk kompleksitas waktu, perhitungan matematis$^{7}$ membuktikan bahwa solusi bekerja dalam _O_ ( _N_ log (log _N_ )). 

Perhatikan baris ke-8 yang berisi _j_ = _i × i_ . Di sini, _j_ menyatakan kelipatan _i_ yang akan dieliminasi. Perhatikan bahwa _j_ dimulai dari _i × i_ , bukan 2 _i_ . Alasannya adalah 2 _i,_ 3 _i,_ 4 _i,...,_ ( _i −_ 1) _i_ pasti sudah tereliminasi pada iterasi-iterasi sebelumnya. 

## **FPB dan KPK** 

Ketika masih SD, kita pernah belajar memfaktorkan bilangan dengan pohon faktor. Melalui faktorisasi prima, kita dapat menyatakan suatu bilangan sebagai hasil perkalian faktor primanya. Contoh: 7875 = 3$^{2}$ _×_ 5$^{3}$ _×_ 7. 

Faktor Persekutuan Terbesar (FPB) dan Kelipatan Persekutuan Terkecil (KPK) dapat dicari melalui faktorisasi prima. Untuk setiap bilangan prima, kita menggunakan pangkat terkecil untuk FPB dan pangkat terbesar untuk KPK. 

Sebagai contoh, diketahui: 

- 4725 = 3$^{3}$ _×_ 5$^{2}$ _×_ 7 
### **Algoritma 6** Sieve of Eratosthenes 

```pascal
1:   function SIEVEOFERATOSTHENES( N )
2:       eleminated ← new boolean [ N + 1] ▷ Siapkan array boolean eleminated
3:       FILLARRAY( eleminated, false ) ▷ Isi seluruh elemen eleminated dengan false
4:       primeList ←{}
5:       for i ← 2 , N do
6:           if not eleminated [ i ] then
7:               primeList ← primeList ∪{i}
8:               j ← i × i
9:               while j ≤ n do
10:                  eleminated [ j ] ← true
11:                  j ← j + i
12:              end while
13:          end if
14:      end for
15:      return primeList
16:  end function
```

** _•_ 7875 = 3$^{2}$ _×_ 5$^{3}$ _×_ 7 Maka: 

- _FPB_ (4725 _,_ 7875) = 3$^{2}$ _×_ 5$^{2}$ _×_ 7 = 1525 

- _KPK_ (4725 _,_ 7875) = 3$^{3}$ _×_ 5$^{3}$ _×_ 7 = 23625 

Sebagai catatan, terdapat pula sifat: 





Pencarian FPB suatu bilangan menggunakan pohon faktor cukup merepotkan. Kita perlu mencari faktor prima bilangan tersebut, dan jika faktor primanya besar, tentu akan menghabiskan banyak waktu. Terdapat algoritma yang dapat mencari _FPB_ ( _a, b_ ) dalam _O_ (log (min ( _a, b_ ))), yaitu **Algoritma Euclid** .$^{8}$ 

Algoritma ini sangat pendek, dan dapat diimplementasikan dengan mudah seperti pada Algoritma 7. 

- **Algoritma 7** Algoritma Euclid untuk mencari FPB secara rekursif. 1: **function** EUCLID( _a, b_ ) 2: **if** _b_ = 0 **then** 3: **return** _a_ 4: **else** 5: **return** EUCLID( _b, a_ mod _b_ ) 6: **end if** 7: **end function** 
## **_Pigeonhole Principle_ (PHP)** 

Konsep PHP berbunyi: 

Jika ada _N_ ekor burung dan _M_ sangkar, yang memenuhi _N > M_ , maka pasti ada sangkar yang berisi setidaknya 2 ekor burung. 

Secara matematis, jika ada _N_ ekor burung dan _M_ sangkar, maka pasti ada sangkar yang berisi setidaknya � _MN_ � ekor burung. 

Contoh Soal 2.1: Subhimpunan Terbagi 

Anda diberikan sebuah _array A_ berisi _N_ bilangan bulat non-negatif. Anda ditantang untuk memilih angka-angka dari _array_ -nya yang jika dijumlahkan habis dibagi _N_ . Angka di suatu indeks _array_ tidak boleh dipilih lebih dari sekali. 

Apabila mungkin, cetak indeks angka-angka yang Anda ambil. Sementara apabila tidak mungkin, cetak " `tidak mungkin` ". 

### **Batasan** 





- _Array A_ hanya berisi bilangan bulat non-negatif. 

Inti soal ini adalah mencari apakah pada _array_ berukuran _N_ , terdapat subhimpunan tidak kosong yang jumlahan elemen-elemennya habis dibagi _N_ . 

Mari kita coba mengerjakan versi lebih mudah dari soal ini: bagaimana jika yang diminta subbarisan, bukan subhimpunan? 

Anggap _array A_ dimulai dari indeks 1 ( _one-based_ ). Misalkan kita memiliki fungsi: 





Untuk _sum_ (0), sesuai definisi nilainya adalah 0. 

Perhatikan bahwa kita dapat mendefinisikan jumlahan dari subbarisan _A_ [ _ℓ..r_ ] menggunakan _sum_ : 





Jika subbarisan _A_ [ _ℓ..r_ ] habis dibagi _N_ , maka ( _sum_ ( _r_ ) _− sum_ ( _ℓ −_ 1)) mod _N_ = 0. Kita dapat menuliskan ini dengan _sum_ ( _r_ ) mod _N_ = _sum_ ( _ℓ −_ 1) mod _N_ . 

**Observasi 1** : Ada _N_ kemungkinan nilai ( _sum_ ( _x_ ) mod _N_ ), yaitu [0 _..N −_ 1]. 

**Observasi 2** : Ada _N_ + 1 nilai _x_ untuk ( _sum_ ( _x_ ) mod _N_ ), yaitu untuk _x ∈_ [0 _..N_ ]. 

Ingat bahwa _sum_ (0) ada agar jumlahan subbarisan _A_ [1 _..k_ ] untuk tiap _k_ dapat kita nyatakan dalam bentuk: ( _sum_ ( _k_ ) _− sum_ (0)). 
**Observasi 3** : Jika ada _N_ + 1 kemungkinan nilai _x_ dan ada _N_ kemungkinan nilai _sum_ ( _x_ ) mod _N_ , maka pasti ada _a_ dan _b_ , sehingga _sum_ ( _b_ ) mod _N_ = _sum_ ( _a_ ) mod _N_ . 

Subbarisan yang menjadi solusi adalah _A_ [ _a_ + 1 _..b_ ]. Dengan observasi ini, kita menyelesaikan versi mudah dari soal awal kita. 

Dengan menyelesaikan versi mudah, ternyata kita justru dapat menyelesaikan soal tersebut. Suatu subbarisan dari _A_ pasti juga merupakan subhimpunan dari _A_ . Ternyata, _selalu_ ada cara untuk menjawab pertanyaan Pak Dengklek. Yakni, keluaran " `tidak mungkin` " tidak akan pernah terjadi. Implementasinya cukup sederhana: lihat Algoritma 8. 

**Algoritma 8** Solusi persoalan Subhimpunan Terbagi. 

```pascal
1:   function FINDDIVISIBLESUBSEQUENCE( A, N )
2:       sum ← new integer [ N + 1] ▷ Inisialisasi array sum [0 ..N ]
3:       sum [0] ← 0
4:       for i ← 1 , N do
5:           sum [ i ] ← sum [ i − 1]+ A [ i ]
6:       end for
7:       seenInIndex ← new integer [ N ] ▷ Inisialisasi array seenInIndex [0 ..N − 1]
8:       FILLARRAY( seenInIndex, − 1) ▷ Isi seenInIndex dengan -1
9:       for i ← 0 , N do
10:          if seenInIndex [ sum [ i ] mod N ] = − 1 then
11:              seenInIndex [ sum [ i ] mod N ] ← i
12:          else
13:              a ← seenInIndex [ sum [ i ] mod N ]
14:              b ← i
15:              return [ a + 1 , a + 2 , ..., b ] ▷ Kembalikan indeks-indeks solusinya
16:          end if
17:      end for
18:  end function
```

** 

## **Kombinatorika** 

Kombinatorika adalah ilmu yang mempelajari penyusunan dari objek-objek,$^{9}$ seperti menghitung banyaknya kemungkinan dari susunan objek menurut aturan tertentu. Mampu memahami sifat-sifat dari penyusunan objek dapat membantu pemecahan masalah dengan algoritma. Terdapat beberapa dasar teknik menghitung banyaknya penyusunan objek, yang akan dibahas pada bagian ini. 

## **Aturan Perkalian dan Aturan Penjumlahan** 

Contoh Soal 2.2: Kota 1 

Terdapat 3 buah kota yaitu A, B, dan C. Kota A dan kota B terhubung oleh 3 jalur berbeda yaitu _e_ 1, _e_ 2, dan _e_ 3. Sedangkan kota B dan kota C terhubung oleh 2 jalur 
berbeda yaitu _e_ 4 dan _e_ 5. Berapa banyak cara berbeda untuk menuju kota C dari kota A? 





Apabila kita hitung satu per satu, maka cara yang berbeda untuk menuju kota C dari kota A adalah sebagai berikut: 

- Melalui jalur _e_ 1 kemudian jalur _e_ 4. 

- Melalui jalur _e_ 1 kemudian jalur _e_ 5. 

- Melalui jalur _e_ 2 kemudian jalur _e_ 4. 

- Melalui jalur _e_ 2 kemudian jalur _e_ 5. 

- Melalui jalur _e_ 3 kemudian jalur _e_ 4. 

- Melalui jalur _e_ 3 kemudian jalur _e_ 5. 

Dengan kata lain, terdapat 6 cara berbeda untuk menuju kota C dari kota A. Namun, apabila jumlah kota dan jalur yang ada sangatlah banyak, kita tidak mungkin menulis satu per satu cara yang berbeda. Karena itulah kita dapat menggunakan **aturan perkalian** . 

Misalkan suatu proses dapat dibagi menjadi _N_ subproses independen yang mana terdapat _ai_ cara untuk menyelesaikan subproses ke- _i_ . Menurut aturan perkalian, banyak cara yang berbeda untuk menyelesaikan proses tersebut adalah _a_ 1 _× a_ 2 _× a_ 3 _× ... × aN_ . 

Kita akan mencoba mencari banyaknya cara menuju kota C dari kota A menggunakan aturan perkalian. Anggaplah bahwa: 

- Perjalanan dari kota A menuju kota B merupakan subproses pertama, yang mana terdapat 3 cara untuk menyelesaikan subproses tersebut. 

- Perjalanan dari kota B menuju kota C merupakan subproses kedua, yang mana terdapat 2 cara untuk menyelesaikan subproses tersebut. 

Karena perjalanan dari kota A menuju kota B dan dari kota B menuju kota C merupakan 2 subproses yang berbeda, maka kita dapat menggunakan aturan perkalian. Banyak cara berbeda dari kota A menuju kota C adalah 3 _×_ 2 = 6. 

Contoh Soal 2.3: Kota 2 

Contoh soal ini merupakan lanjutan dari Kota 1. 

Deskripsi soal, jumlah kota dan jalur serta susunan jalur yang ada sama persis dengan soal tersebut. 

Tambahkan 1 jalur lagi, yaitu _e_ 6 yang menghubungkan kota A dan C. Berapa banyak cara berbeda untuk menuju kota C dari kota A? 


Dengan mencoba satu per satu setiap cara, maka terdapat 7 cara yang berbeda, yaitu 6 cara sesuai dengan soal sebelumnya, ditambah dengan menggunakan jalur _e_ 6. 

Apabila kita menggunakan aturan perkalian, maka didapatkan banyak cara yang berbeda adalah 3 _×_ 2 _×_ 1 = 6 yang mana jawaban tersebut tidaklah tepat. Kita tidak dapat menggunakan aturan perkalian dalam permasalahan ini, karena antara perjalanan dari kota A menuju kota C melalui kota B dengan tanpa melalui kota B merupakan 2 proses yang berbeda. Oleh karena itu, kita dapat menggunakan **aturan penjumlahan** . 

Misalkan suatu proses dapat dibagi menjadi _N_ himpunan proses berbeda yaitu _H_ 1 _, H_ 2 _, H_ 3 _, ..., HN_ dengan setiap himpunannya saling lepas (tidak beririsan). Menurut aturan penjumlahan, banyak cara yang berbeda untuk menyelesaikan proses tersebut adalah _|H_ 1 _|_ + _|H_ 2 _|_ + _|H_ 3 _|_ + _..._ + _|HN |_ dengan _|Hi|_ merupakan banyaknya cara berbeda untuk menyelesaikan proses ke- _i_ . 

Kita akan mencoba mencari banyaknya cara menuju kota C dari kota A menggunakan aturan perkalian. Proses perjalanan dari kota A menuju kota C dapat kita bagi menjadi 2 himpunan proses yang berbeda, yaitu: 

- Dari kota A menuju kota C melalui kota B, yang dapat kita dapatkan dengan aturan perkalian seperti yang dibahas pada permasalahan sebelumnya, yaitu 6 cara berbeda, dan 

- Dari kota A langsung menuju kota C, yang mana terdapat 1 cara, yaitu melalui jalur _e_ 6. 

Dengan aturan penjumlahan, banyak cara berbeda dari kota A menuju kota C adalah 6 + 1 = 7 cara berbeda. 

Untuk aturan penjumlahan, hati-hati apabila terdapat irisan dari himpunan proses tersebut. Ketika terdapat irisan, maka solusi yang kita dapatkan dengan aturan penjumlahan menjadi tidak tepat, karena ada solusi yang terhitung lebih dari sekali. Agar solusi tersebut menjadi tepat, gunakan **Prinsip Inklusi-Eksklusi** pada teori himpunan. 

## **Permutasi** 

**Permutasi** adalah pemilihan urutan beberapa elemen dari suatu himpunan. Untuk menyelesaikan soal-soal permutasi, dibutuhkan pemahaman konsep faktorial. 

Sebagai pengingat, faktorial dari _N_ , atau dinotasikan sebagai _N_ !, merupakan hasil perkalian dari semua bilangan asli kurang dari atau sama dengan _N_ . Fungsi faktorial dirumuskan sebagai berikut: 
_N_ ! = _N ×_ ( _N −_ 1) _×_ ( _N −_ 2) _× ... ×_ 3 _×_ 2 _×_ 1 

Dengan 0! = 1. 

Contoh: 5! = 5 _×_ 4 _×_ 3 _×_ 2 _×_ 1 = 120. 

Sebelum masuk ke permutasi, kita perlu mengetahui tentang **aturan pembagian** yang terkadang disebut juga sebagai redundansi. Menurut aturan pembagian, apabila terdapat _K_ susunan cara berbeda yang kita anggap merupakan 1 cara yang sama, maka kita dapat membagi total keseluruhan cara dengan _K_ , sehingga _K_ cara tersebut dianggap sama sebagai 1 cara. 

Sebagai contoh, banyak kata berbeda yang disusun dari huruf-huruf penyusun "TOKI" adalah 4! (menggunakan aturan perkalian). Apabila kita ganti soal tersebut, yaitu kata berbeda yang disusun dari huruf-huruf penyusun "BACA", solusi 4! merupakan solusi yang salah. Sebab, terdapat 2 buah huruf ’A’. Sebagai contoh: _BA_ 1 _CA_ 2 dan _BA_ 2 _CA_ 1 pada dasarnya merupakan kata yang sama. Terdapat 2! cara berbeda tetapi yang kita anggap sama, yaitu penggunaan _A_ 1 _A_ 2 dan _A_ 2 _A_ 1. Sehingga menurut aturan pembagian, banyak kata berbeda yang dapat kita bentuk dari huruf-huruf penyusun kata "BACA" adalah: 









Terdapat 5 anak (sebut saja A, B, C, D, dan E) yang sedang mengikuti sebuah kompetisi. Dalam kompetisi tersebut akan diambil 3 peserta sebagai pemenang. Berapa banyak susunan pemenang yang berbeda dari kelima orang tersebut? 

Anggap bahwa kita mengambil semua anak sebagai pemenang, sehingga terdapat 5! = 120 susunan pemenang yang berbeda (ABCDE, ABCED, ABDCE, ..., EDCBA). Apabila kita hanya mengambil 3 peserta saja, perhatikan bahwa terdapat 2 cara berbeda yang kita anggap sama. Contoh: (ABC)DE dan (ABC)ED merupakan cara yang sama, karena 3 peserta yang menang adalah A, B, dan C. Dengan menggunakan aturan pembagian, maka banyak susunan pemenang yang berbeda adalah: 





Secara umum, apabila terdapat _N_ anak dan kita mengambil semua anak sebagai pemenang, maka terdapat _N_ ! susunan cara berbeda. Tetapi apabila kita hanya mengambil _R_ anak saja, maka akan terdapat ( _N − R_ )! susunan berbeda yang kita anggap sama. Dengan aturan pembagian, banyak susunan berbeda adalah: 





Inilah yang kita kenal dengan istilah permutasi. Secara formal, misalkan terdapat _n_ objek dan kita akan mengambil _r_ objek dari _n_ objek tersebut yang mana _r < n_ dan urutan pengambilan diperhitungkan. Banyak cara pengambilan yang berbeda adalah permutasi _r_ terhadap _n_ : 


### **Permutasi Elemen Berulang** 

Contoh Soal 2.5: Megagiga 

Berapa banyak kata berbeda yang disusun dari huruf-huruf penyusun kata "MEGAGIGA"? 

### Observasi: 

- Terdapat 8 huruf, sehingga banyak kata yang dapat disusun adalah 8!. 

- Terdapat 3 huruf ’G’ sehingga terdapat 6 kata berbeda yang kita anggap sama ( _G_ 1 _G_ 2 _G_ 3, _G_ 1 _G_ 3 _G_ 2, ..., _G_ 3 _G_ 2 _G_ 1). 

Dengan aturan pembagian, maka banyak kata yang dapat disusun mengingat kesamaan kata pada huruf G adalah $\frac{8!}{3!}$ . Perlu kita perhatikan pula bahwa terdapat 2 huruf A, sehingga dengan cara yang sama akan didapatkan banyak kata yang berbeda adalah: 









Secara umum, jika terdapat _N_ huruf, banyak kata yang dapat kita susun adalah _N_ !. Apabila terdapat _K_ huruf dengan setiap hurufnya memiliki _Ri_ huruf yang sama, maka dengan aturan pembagian banyak kata berbeda yang dapat disusun adalah: 





Inilah yang kita kenal dengan permutasi elemen berulang. Secara formal, misalkan terdapat _n_ objek dan terdapat _k_ objek yang mana setiap objeknya memiliki _ri_ elemen yang berulang, maka banyaknya cara berbeda dalam menyusun objek tersebut adalah: 





### **Permutasi Melingkar** 

Contoh Soal 2.6: Duduk Melingkar 

Terdapat 4 anak, sebut saja A, B, C, dan D. Berapa banyak susunan posisi duduk yang berbeda apabila mereka duduk melingkar? 

Banyak susunan posisi duduk yang berbeda apabila mereka duduk seperti biasa (tidak melingkar) adalah 4! = 24. Perhatikan bahwa posisi duduk ABCD, BCDA, CDAB, dan 
DABC merupakan susunan yang sama apabila mereka duduk melingkar, karena susunan tersebut merupakan rotasi dari susunan yang lainnya. Dengan kata lain terdapat 4 cara berbeda yang kita anggap sama. Dengan aturan pembagian, banyak susunan posisi duduk yang berbeda adalah: 





Secara umum, banyaknya susunan posisi duduk yang berbeda apabila _N_ anak duduk seperti biasa (tidak melingkar) adalah _N_ !. Untuk setiap konfigurasi duduk yang ada, kita dapat melakukan rotasi beberapa kali terhadap konfigurasi tersebut dan menghasilkan posisi duduk yang sama. Akan ada tepat _N_ buah rotasi yang mungkin, misalnya untuk konfigurasi _A_ 1 _, A_ 2 _, A_ 3 _,..., AN−_ 1 _, AN_ : 

- Rotasi 0 kali: _A_ 1 _, A_ 2 _, A_ 3 _,..., AN−_ 1 _, AN_ 

- Rotasi 1 kali: _A_ 2 _, A_ 3 _, A_ 4 _,..., AN , A_ 1 

- Rotasi 2 kali: _A_ 3 _, A_ 4 _, A_ 5 _,..., A_ 1 _, A_ 2 

- _..._ 

- Rotasi _N −_ 1 kali: _AN , A_ 1 _, A_ 2 _,..., AN−_ 2 _, AN−_ 1 

Maka dengan aturan pembagian, banyak susunan posisi duduk yang berbeda adalah: 





Inilah yang kita kenal dengan istilah permutasi melingkar, atau permutasi yang disusun melingkar. Banyaknya susunan yang berbeda dari permutasi melingkar terhadap _n_ objek adalah: 





## **Kombinasi** 

Contoh Soal 2.7: Seleksi 

Terdapat 5 anak (sebut saja A, B, C, D, dan E) yang mana akan dipilih 3 anak untuk mengikuti kompetisi. Berapa banyak susunan tim berbeda yang dapat dibentuk? 

Soal ini berbeda dengan permutasi, karena susunan ABC dan BAC merupakan susunan yang sama, yaitu 1 tim terdiri dari A, B, dan C. Apabila kita anggap bahwa mereka merupakan susunan yang berbeda, maka banyaknya susunan tim adalah $\frac{P(5, 2)}{2} = \frac{120}{2} = 60$. Untuk setiap susunan yang terdiri dari anggota yang sama akan terhitung 6 susunan berbeda yang mana seharusnya hanya dihitung sebagai 1 susunan yang sama, contohnya: ABC, ACB, BAC, BCA, CAB, CBA merupakan 1 susunan yang sama. Oleh karena itu dengan aturan pembagian, banyaknya susunan tim yang berbeda adalah $\frac{60}{6} = 10$ susunan berbeda. 

Untuk secara umumnya, misalkan terdapat _N_ anak dan akan kita ambil _R_ anak untuk dibentuk sebagai 1 tim. Apabila urutan susunan diperhitungkan, maka banyaknya susunan 
tim adalah $\frac{P(N, R)}{R!}$ susunan berbeda yang mana seharusnya hanya dihitung sebagai 1 susunan yang sama. Dengan aturan pembagian, banyaknya susunan tim yang berbeda adalah: 





Inilah yang kita kenal dengan istilah **kombinasi** . Secara formal, jika terdapat _n_ objek dan kita akan mengambil _r_ objek dari _n_ objek tersebut dengan _r < n_ dan urutan pengambilan tidak diperhitungkan, maka banyaknya cara pengambilan yang berbeda adalah kombinasi _r_ terhadap _n_ : 





### **Kombinasi dengan Perulangan** 

Contoh Soal 2.8: Beli Kue 

Pak Dengklek ingin membeli kue pada toko kue yang menjual 3 jenis kue, yaitu rasa coklat, stroberi, dan kopi. Apabila Pak Dengklek ingin membeli 4 buah kue, maka berapa banyak kombinasi kue berbeda yang Pak Dengklek dapat beli? 

Perhatikan bahwa membeli coklat-stroberi dengan stroberi-coklat akan menghasilkan kombinasi yang sama. Kita dapat membeli suatu jenis kue beberapa kali atau bahkan tidak membeli sama sekali. Contoh soal ini dapat dimodelkan secara matematis menjadi mencari banyaknya kemungkinan nilai A, B, dan C yang memenuhi _A_ + _B_ + _C_ = 4 dan _A, B,C ≥_ 0. 

Untuk penyelesaiannya, kita dapat membagi 4 kue tersebut menjadi 3 bagian. Untuk mempermudah ilustrasi tersebut, kita gunakan lambang `o` yang berarti kue, dan `|` yang berarti pembatas. Bagian kiri merupakan kue A, bagian tengah merupakan kue B, dan bagian kanan merupakan kue C. Sebagai contoh: 

- `(o|o|oo)` menyatakan 1 kue A, 1 kue B, dan 2 kue C. 

- `(oo|oo|)` menyatakan 2 kue A, 2 kue B, dan 0 kue C. 

Dengan kata lain, semua susunan yang mungkin adalah: 

- `(oooo||)` 

- `(ooo|o|)` 

- `(oo|oo|)` 

- ... 

- `(||oooo)` yang tidak lain merupakan $C(6, 2) = \frac{6!}{4! \times 2!} = 15$ susunan berbeda. 

Secara umum, kita ingin mencari banyaknya susunan nilai berbeda dari _X_ 1 _, X_ 2 _, X_ 3 _,..., Xr_ yang mana _X_ 1 + _X_ 2 + _X_ 3 + _..._ + _Xr_ = _n_ . Untuk membagi _n_ objek tersebut menjadi _r_ bagian, maka akan dibutuhkan _r −_ 1 buah pembatas, sehingga akan terdapat _n_ + _r −_ 1 buah objek, yang mana kita akan memilih _r −_ 1 objek untuk menjadi simbol `|` . Dengan kata lain, 
banyaknya susunan nilai yang berbeda adalah $\binom{n+r-1}{r-1}$ . Inilah yang kita kenal dengan istilah **kombinasi dengan perulangan** . 

Secara formal, jika terdapat _r_ jenis objek dan kita akan mengambil _n_ objek, dengan tiap jenisnya dapat diambil 0 atau beberapa kali, maka banyaknya cara berbeda yang memenuhi syarat tersebut adalah sebagai berikut: 





## **Segitiga Pascal** 

**Segitiga Pascal** merupakan susunan dari koefisien-koefisien binomial dalam bentuk segitiga. Nilai dari baris ke- _n_ suku ke- _r_ adalah $\binom{n}{r}$ 

Contoh Segitiga Pascal: 

- Baris ke-1: 1 

- Baris ke-2: 1 1 

- Baris ke-3: 1 2 1 

- Baris ke-4: 1 3 3 1 

- Baris ke-5: 1 4 6 4 1 

Untuk memahami lebih dalam tentang Segitiga Pascal, simak contoh kasus berikut. 

Contoh Soal 2.9: Kombinasi Subhimpunan 

Diberikan suatu himpunan _S_ = _{X_ 1 _, X_ 2 _,..., Xn}_ . Berapa banyak cara untuk memilih _r_ objek dari _S_ ? 

Terdapat 2 kasus: 

- Kasus 1: _Xn_ dipilih. 

- Artinya, _r −_ 1 objek harus dipilih dari himpunan _{X_ 1 _, X_ 2 _, X_ 3 _,..., Xn−_ 1 _}_ . Banyaknya cara berbeda dari kasus ini adalah $\binom{n-1}{r-1}$ 

- Kasus 2: _Xn_ tidak dipilih. Artinya, _r_ objek harus dipilih dari himpunan _{X_ 1 _, X_ 2 _, X_ 3 _,..., Xn}_ . Banyaknya cara berbeda dari kasus ini adalah $\binom{n-1}{r}$ . 

Dengan aturan penjumlahan dari kasus 1 dan kasus 2, kita dapatkan $\binom{n}{r} = \binom{n-1}{r-1} + \binom{n-1}{r}$ . Persamaan itulah yang sering kita gunakan dalam membuat Segitiga Pascal, karena $\binom{n}{r}$ juga menyatakan baris ke- _n_ dan kolom ke- _r_ pada Segitiga Pascal. 

Dalam dunia pemrograman, kadang kala dibutuhkan perhitungan seluruh nilai $\binom{n}{r}$ yang memenuhi _n ≤ N_ , untuk suatu _N_ tertentu. Pencarian nilai dari $\binom{n}{r}$ dengan menghitung faktorial memiliki kompleksitas _O_ ( _n_ ). Apabila seluruh nilai kombinasi dicari dengan cara tersebut, kompleksitas akhirnya adalah $\mathcal{O}(N^3)$. Namun, dengan menggunakan persamaan $\binom{n}{r} = \binom{n-1}{r-1} + \binom{n-1}{r}$ , maka secara keseluruhan kompleksitasnya dapat menjadi $\mathcal{O}(N^2)$. 

Algoritma 9 merupakan implementasi untuk pencarian seluruh nilai kombinasi $\binom{n}{r}$ yang memenuhi _n ≤ N_ , untuk suatu _N_ . 
|**Algo**<br>1: **p**|**ritma 9**Penggunaan Segitiga Pascal untuk mencari kombinasi.<br>**rocedure** PRECOMPUTECOMBINATION(_N_)<br> <br>|
|---|---|
|2:|_C ←_**new integer**[_N_+1][_N_+1]<br>_▷_Sediakan_C_berukuran(_N_+1)_×_(_N_+1)|
|3:|**for**_i ←_0_, N_ **do**|
|4:|_C_[_i_][0]_←_1|
|5:|**for** _j ←_1_, i−_1**do**|
|6:|_C_[_i_][_j_] =_C_[_i−_1][_j −_1]+_C_[_i−_1][_j_]<br>|
|7:|**end for**|
|8:|_C_[_i_][_i_]_←_1|
|9:|**end for**|
|10: **e**|**nd procedure**|
