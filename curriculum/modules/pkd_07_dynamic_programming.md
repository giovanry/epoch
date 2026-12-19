# PKD Bab 7: Dynamic Programming (DP)

> **Sumber Resmi Materi Teori:** Buku *Pemrograman Kompetitif Dasar* (PKD) - Ikatan Alumni Tim Olimpiade Komputer Indonesia (IA-TOKI).  
> Jalur: **OSN Informatika (Buku PKD & C++)**

---

**_Dynamic programming_ (DP)** sejatinya adalah _brute force_ yang dioptimasi. Seperti _greedy_ , persoalan yang dapat diselesaikan dengan DP jika persoalan tersebut memiliki subpersoalan. Perbedaannya, DP tidak melakukan _greedy choice_ , melainkan mencoba seluruh kemungkinan yang ada. DP ini sendiri merupakan topik yang sangat luas dan memerlukan latihan yang mendalam agar dapat menguasai topik ini. 

## **Konsep** **_Dynamic Programming_** 

DP merupakan metode penyelesaian persoalan yang melibatkan pengambilan keputusan dengan memanfaatkan informasi dari penyelesaian subpersoalan yang sama namun lebih kecil. Solusi subpersoalan tersebut hanya dihitung satu kali dan disimpan di memori. Sama seperti _greedy_ , solusi DP dapat bekerja hanya jika solusi optimal dari persoalan dapat ditentukan dari solusi optimal subpersoalan tersebut. 

Terdapat dua cara mengimplementasikan DP: 

- **_Top-down_** : diimplementasikan secara rekursif sambil mencatat nilai yang sudah ditemukan (memoisasi). 

- **_Bottom-up_** : diimplementasikan secara iteratif dengan menghitung mulai dari kasus yang kecil ke besar. 

Kita akan menggunakan contoh soal _Coin Change_ berikut sebagai sarana mempelajari teknik DP. 

Contoh Soal 7.1: _Coin Change_ 

Diberikan _M_ jenis koin, masing-masing jenis bernilai _a_ 1 _, a_ 2 _,..., aM_ rupiah. Asumsikan banyaknya koin untuk setiap nominal yang ada tak terbatas. Tentukan banyaknya koin paling sedikit untuk membayar **tepat** sebesar _N_ rupiah! 

Contoh soal tersebut sudah dibahas pada bab sebelumnya dan dapat dibuktikan bahwa soal tersebut tidak dapat diselesaikan dengan _greedy_ . Mari kita selesaikan soal tersebut menggunakan DP. 

## **_Top-down_** 

Pendekatan _top-down_ biasa juga disebut **memoisasi** . Kata memoisasi berasal dari "memo", yang artinya catatan. Pada _top-down_ , penyelesaian masalah dimulai dari kasus yang besar. Untuk menyelesaikan kasus yang besar, dibutuhkan solusi dari kasus yang lebih kecil. Karena solusi kasus yang lebih kecil belum ada, maka kita akan mencarinya terlebih dahulu, lalu mencatat hasilnya. Hal ini dilakukan secara rekursif. 

Pada soal _Coin Change_ , anggaplah kita membayar _N_ rupiah dengan koin-koin **satu per satu** . Pastilah terdapat **koin pertama** yang kita bayarkan. Jika nilai koin itu adalah _ak_ , maka **sisa uang** yang perlu kita bayar adalah _N − ak_ . Dalam kasus ini, terdapat _M_ **pilihan** koin untuk _ak_ . Perhatikan bahwa penukaran _N − ak_ merupakan suatu subpersoalan 
yang serupa dengan persoalan awalnya. Artinya, cara yang sama untuk menyelesaikan subpersoalan dapat digunakan sehingga strategi penyelesaian secara rekursif dapat digunakan. 

### **Solusi Rekursif** 

Definisikan sebuah fungsi _f_ ( _x_ ) sebagai banyaknya koin minimum yang dibutuhkan untuk membayar tepat _x_ rupiah. Kita dapat mencoba-coba satu koin yang ingin kita gunakan. Jika suatu koin _ak_ digunakan, maka kita membutuhkan _f_ ( _x − ak_ ) koin ditambah satu koin _ak_ , atau dapat ditulis _f_ ( _x_ ) = _f_ ( _x − ak_ )+ 1. Pencarian nilai _f_ ( _x − ak_ ) dilakukan secara rekursif, kita kembali mencoba-coba koin yang ingin digunakan. Pilihan yang terbaik akan memberikan nilai _f_ ( _x − ak_ )+ 1 sekecil mungkin, sehingga kita cukup mencoba semua kemungkinan _ak_ , dan ambil yang hasil _f_ ( _x − ak_ )+ 1 terkecil. 

Dalam solusi rekursif, kita harus menentukan **_base case_** dari _f_ ( _x_ ). Kasus terkecilnya adalah _f_ (0), yang artinya kita hendak membayar 0 rupiah. Membayar 0 rupiah tidak membutuhkan satu pun koin, sehingga _f_ (0) = 0. Secara matematis, hubungan rekursif ini dituliskan: 





Kita implementasikan _f_ ( _x_ ) sebagai fungsi SOLVE( _x_ ) pada Algoritma 27. 

**Algoritma 27** Penyelesaian _Coin Change_ secara rekursif. 

```pascal
1:   function SOLVE( x )
2:       if ( x = 0) then
3:           return 0
4:       end if
5:       best ← ∞
6:       for k ← 1 , M do
7:           if ( ak ≤ x ) then
8:               best ← min( best, SOLVE( x − ak )+ 1)
9:           end if
10:      end for
11:      return best
12:  end function
```

** 

▶▶ Sekilas Info ◀◀ 

Pada penulisan program, nilai ∞ dapat diwujudkan dengan nilai yang mendekati batas atas tipe data bilangan. Misalnya pada `integer` 32 bit, nilai yang dapat digunakan adalah 2.000.000.000. Nilai ini dapat disesuaikan menjadi nilai yang lebih besar atau kecil, bergantung pada soal dan mungkin-tidaknya nilai ini dioperasikan untuk menghindari _integer overflow_ .

![Gambar 7.1: Pohon rekursi setelah pemanggilan _f_ (12).](/images/pkd/gambar_7_1.png)

* 


Gambar 7.1: Pohon rekursi setelah pemanggilan _f_ (12).*

Jawaban akhirnya ada pada SOLVE( _N_ ). 

Mari kita lihat pohon rekursi yang dihasilkan oleh fungsi _f_ . Pohon rekursi untuk _f_ (12) dengan nominal koin 1, 6, dan 10 rupiah dapat dilihat pada Gambar 7.1. 

Jika diperhatikan pada pohon rekursi, terdapat _O_ ( _M_ ) cabang untuk setiap pemanggilan _f_ . Untuk menghitung nilai _f_ ( _N_ ), kita akan memiliki pohon rekursi yang kira-kira sedalam _O_ ( _N_ ). Berarti kira-kira dilakukan $\mathcal{O}(M^N)$ pemanggilan fungsi. Karena itu, solusi ini membutuhkan $\mathcal{O}(M^N)$ operasi, yang mana banyaknya operasi ini eksponensial. 

Biasanya solusi eksponensial berjalan sangat lambat. Cobalah Anda hitung nilai $\mathcal{O}(M^N)$ dengan _M_ = 3 dan _N_ = 100, untuk menyadari betapa lambatnya solusi ini! Tentu kita tidak ingin memiliki solusi eksponensial pada pemrograman kompetitif, kecuali pada soal-soal tertentu yang tidak memiliki solusi polinomial. Karena itu, kita harus melakukan sebuah optimisasi. 

### **Optimasi dengan Memoisasi** 

Jika diperhatikan, ternyata banyak _f_ ( _x_ ) yang dihitung berkali-kali. Sebagai contoh, _f_ (5) dan _f_ (4) pada pohon rekursi di Gambar 7.1 muncul berkali-kali. Kita dapat melakukan memoisasi agar nilai _f_ ( _x_ ) hanya dihitung tepat satu kali saja. 

Perhatikan bahwa hanya ada _N_ + 1 kemungkinan _x_ untuk _f_ ( _x_ ), yaitu 0 sampai _N_ . Kita dapat mencatat hasil perhitungan _f_ ( _x_ ) setelah menghitungnya.Jika suatu ketika kita kembali memerlukan nilai _f_ ( _x_ ), kita tidak perlu menghitungnya kembali. 

Algoritma 28 merupakan implementasi penyelesaian _Coin Change_ dengan memoisasi. Asumsikan untuk menghitung suatu nilai _f_ ( _x_ ), kita membutuhkan _O_ ( _M_ ) iterasi. Maka, untuk menghitung nilai _f_ ( _x_ ) untuk seluruh _x_ , kita membutuhkan _O_ ( _NM_ ) operasi. Banyaknya operasi ini polinomial terhadap _N_ dan _M_ , dan **jauh lebih cepat** daripada solusi rekursif sebelumnya. 
**Algoritma 28** Penyelesaian _Coin Change_ secara _top-down_ . 

```pascal
1:   function SOLVE( x )
2:       if ( x = 0) then
3:           return 0
4:       end if
5:       if computed [ x ] then
6:           return memo [ x ] ▷ Sudah pernah dihitung, langsung kembalikan
7:       end if
8:       best ← ∞
9:       for k ← 1 , M do
10:          if ( ak ≤ x ) then
11:              best ← min( best, SOLVE( x − ak )+ 1)
12:          end if
13:      end for
14:      computed [ x ] ← true ▷ Tandai bahwa sudah pernah dihitung
15:      memo [ x ] ← best ▷ Simpan hasil perhitungan
16:      return best
17:  end function
```

** 

### **Analisis** **_Top-down_** 

_Top-down_ merupakan transformasi alami dari rumus rekursif, sehingga biasanya mudah diimplementasikan. Urutan pengisian tabel tidak penting dan hanya menghitung nilai dari fungsi jika hanya diperlukan. Ketika seluruh tabel memo pada akhirnya terisi, bisa saja lebih lambat karena adanya _overhead_ pemanggilan fungsi. 

## **_Bottom-up_** 

Pada _bottom-up_ , penyelesaian masalah dimulai dari kasus yang kecil. Ketika merumuskan rumus rekursif, kita mengetahui jawaban kasus yang paling kecil, yaitu _base case_ . Informasi ini digunakan untuk menyelesaikan kasus yang lebih besar. _Bottom-up_ biasanya dianalogikan dengan pengisian "tabel DP". Berbeda dengan _top-down_ , _bottom-up_ ini dilakukan secara iteratif. 

Kali ini kita akan mencoba menyelesaikan _Coin Change_ secara _bottom-up_ . Pada _bottom-up_ , kita hitung semua nilai _f_ ( _x_ ) untuk semua nilai _x_ dari 0 sampai _N_ secara menaik. Nilai dari _f_ ( _x_ ) disimpan dalam _array f_ [ _x_ ]. 

Dengan mudah Anda dapat memperhatikan bahwa kompleksitas solusi dengan _bottomup_ pada Algoritma 29 adalah _O_ ( _NM_ ). Kompleksitas ini sama seperti dengan cara _topdown_ . Kenyataannya, sebenarnya keduanya merupakan algoritma **yang sama** , hanya berbeda di arah pencarian jawaban. 

### **Pengisian Tabel** 

Cara _bottom-up_ yang dijelaskan sebelumnya terkesan seperti "mengisi tabel". Pada bagian ini, kita akan coba simulasikan _bottom-up_ untuk menghitung _f_ (12) dengan nominal 
**Algoritma 29** Penyelesaian _Coin Change_ secara _bottom-up_ . 





Tabel 7.1: Tahap 1: Siapkan tabel untuk menyimpan nilai _f_ . Mula-mula tabel tersebut kosong. 

|_x_<br>_f_(_x_)|0|1|2|3|4|5|6|7|8|9|10|11|12|
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|



koin 1, 6, dan 10 rupiah. Mula-mula, kita memiliki tabel _f_ ( _x_ ) untuk nilai _x_ dari 0 sampai 12, seperti pada Tabel 7.1. 

Berikutnya, kita akan mengisi _f_ (1). Satu-satunya pilihan adalah menukarkan dengan koin 1, karena kita tidak bisa menggunakan koin 6 atau 10. Maka _f_ (1) = _f_ (1 _−_ 1) + 1 = _f_ (0)+ 1. Dengan demikian, nilai tabel akan menjadi seperti pada Tabel 7.3. 

Hal serupa terjadi ketika kita mengisi _f_ (2) _, f_ (3) _, f_ (4) _,_ dan _f_ (5). Satu-satunya pilihan adalah menukarkan dengan koin 1, karena kita tidak bisa menggunakan koin 6 atau 10. Sehingga, _f_ (2) = _f_ (1)+ 1 _, f_ (3) = _f_ (2)+ 1, dan seterusnya. Dengan demikian, nilai tabel akan menjadi seperti pada Tabel 7.4. 

Langkah berikutnya adalah mengisi _f_ (6). Kali ini, terdapat pilihan untuk menggunakan koin 1 atau 6 terlebih dahulu, sehingga: 

Tabel 7.2: Tahap 2: Isi _base case_ yaitu _f_ (0) = 0. 

|_x_<br>_f_(_x_)|0<br>0|1|2|3|4|5|6|7|8|9|10|11|12|
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|


Tabel 7.4: Tahap 4: Isi tabel setelah pengisian _f_ (2) sampai _f_ (5). 









Memang benar, untuk membayar 6 kita hanya membutuhkan 1 koin. Dengan demikian, nilai tabel menjadi seperti pada Tabel 7.5. 

Lakukan hal serupa untuk _x_ = 7 sampai _x_ = 9. Saat pengisian _f_ (10), terdapat pilihan untuk menggunakan koin 1, 6, atau 10 terlebih dahulu, sehingga: 





Kembali, dapat dicek bahwa untuk membayar 10 kita hanya membutuhkan 1 koin, yaitu langsung menggunakan koin 10 (tanpa 1 dan 6). Kita dapat lakukan hal serupa untuk pengisian _f_ (11) dan _f_ (12) sebagai berikut: 

Tabel 7.5: Tahap 5: Isi tabel setelah pengisian _f_ (6). 

|_x_|0|1|2|3|4|5|6|7|8|9|10|11|12|
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
|_f_(_x_)|0|1|2|3|4|5|1|||||||
Tabel 7.6: Tahap 6: Isi akhir tabel. _x_ 0 1 2 3 4 5 6 7 8 9 10 11 12 _f_ ( _x_ ) 0 1 2 3 4 5 1 2 3 4 1 2 2 

_f_ (11) = min( _f_ (11 _−_ 1)+ 1 _, f_ (11 _−_ 6)+ 1 _, f_ (11 _−_ 10)+ 1) = min( _f_ (10)+ 1 _, f_ (5)+ 1 _, f_ (1)+ 1) = min(1 + 1 _,_ 5 + 1 _,_ 1 + 1) = min(2 _,_ 6 _,_ 2) = 2 

_f_ (12) = min( _f_ (12 _−_ 1)+ 1 _, f_ (12 _−_ 6)+ 1 _, f_ (12 _−_ 10)+ 1) = min( _f_ (11)+ 1 _, f_ (6)+ 1 _, f_ (2)+ 1) = min(2 + 1 _,_ 1 + 1 _,_ 2 + 1) = min(3 _,_ 2 _,_ 3) = 2 

Maka, tabel akhirnya dapat dilihat pada Tabel 7.6. 

### **Analisis** **_Bottom-Up_** 

_Bottom-up_ tidak mengalami perlambatan dari _overhead_ pemanggilan fungsi. _Bottomup_ juga memungkinkan penggunaan teknik DP lanjutan seperti _flying table_ , kombinasi dengan struktur data _tree_ , atau teknik-teknik lanjutan lainnya. Namun, Anda harus memikirkan urutan pengisian nilai tabel. Selain itu, semua tabel harus diisi nilainya walaupun tidak dibutuhkan akhirnya. 

### ▶▶ Sekilas Info ◀◀ 

Karena sifatnya yang memanfaatkan subpersoalan, soal yang dapat diselesaikan secara _greedy_ biasanya dapat juga diselesaikan secara DP, meski biasanya lebih lambat dari segi kompleksitas waktu. Jika Anda tidak dapat memformulasikan solusi _greedy_ , cobalah selesaikan secara DP! Selain itu, kebenaran solusi DP lebih mudah untuk dibuktikan. Sehingga solusi DP dapat digunakan untuk menguji kebenaran solusi _greedy_ Anda. 

## **Contoh-contoh DP Sederhana** 

Untuk membiasakan diri berpikir secara DP, kita akan selesaikan beberapa contoh persoalan DP sederhana. 
## **_Knapsack_** 

Contoh Soal 7.2: _Knapsack_ 

Diberikan _N_ buah barang, dinomori dari 1 sampai _N_ . Barang ke- _i_ memiliki harga _vi_ rupiah dan berat _wi_ gram. Kita memiliki tas yang berkapasitas _G_ gram. Kita ingin memasukkan beberapa barang ke dalam tas, sedemikian sehingga jumlah berat dari barang-barang yang kita masukan tidak lebih dari kapasitas tas dan jumlah harganya sebanyak mungkin. 

### **Contoh** 

Jika tersedia 5 buah barang sebagai berikut: 

|Nomor Barang|Harga|Berat|
|---|---|---|
|1|6|5|
|2|5|4|
|3|4|3|
|4|6|7|
|5|4|4|



Jika kita memiliki kapasitas sebesar 14, solusi terbaik adalah mengambil barang ke 1, 2, dan 5. Total harga yang diperoleh adalah 6 + 5 + 4 = 15. 

Perhatikan bahwa untuk setiap barang, terdapat dua pilihan yang dapat kita lakukan: ambil atau tinggalkan. Jika barang tersebut diambil, kapasitas tas kita berkurang dan harga barang yang kita dapatkan bertambah. Jika barang tersebut tidak diambil, tidak terjadi perubahan. Dengan demikian, kita bisa memformulasikan sebuah fungsi _dp_ ( _i, c_ ) sebagai jumlah harga maksimum yang mungkin diperoleh, jika kita hanya mempunyai barang ke-1 sampai ke- _i_ dan sisa kapasitas tas kita adalah _c_ gram. Untuk menghitung fungsi _dp_ ( _i, c_ ), kita akan mencoba apakah kita akan memasukkan barang ke- _i_ ke tas atau tidak. 

Jika _i_ = 0, maka berarti tidak ada barang yang tersedia. Ini berarti _dp_ ( _i, c_ ) = 0. Kasus ini menjadi _base case_ . Selain kasus _base case_ , untuk setiap _i_ dan _c_ , kita memiliki paling banyak dua pilihan: 

- Kasus 1: Mengambil barang ke- _i_ Jika kita memasukkan barang ke- _i_ ke tas, maka kita akan menyisakan barang ke-1 sampai ke-( _i−_ 1) dan sisa kapasitas tas menjadi _c−wi_ . Harga barang yang didapatkan pada kasus ini adalah _dp_ ( _i −_ 1 _, c − wi_ ) ditambah dengan harga yang kita peroleh pada barang ke- _i_ , atau dapat dituliskan _dp_ ( _i, c_ ) = _dp_ ( _i −_ 1 _, c − wi_ )+ _vi_ . Karena kita memiliki kapasitas tas _c_ , kasus ini hanya boleh dipertimbangkan jika _c ≥ wi_ . 

- Kasus 2: Tidak mengambil barang ke- _i_ Jika kita tidak memasukkan barang ke- _i_ ke tas, maka kita akan menyisakan barang ke-1 sampai ke-( _i −_ 1) dan sisa kapasitas tas masih tetap _c_ . Harga barang didapatkan pada kasus ini adalah _dp_ ( _i −_ 1 _, c_ ), tanpa tambahan apapun (kita tidak mengambil barang ke- _i_ ), atau dapat dituliskan _dp_ ( _i, c_ ) = _dp_ ( _i −_ 1 _, c_ ). 

Dari kedua pilihan keputusan tersebut, kita tertarik dengan pilihan yang menghasilkan 
nilai terbesar. Dengan demikian _dp_ ( _i, c_ ) dapat dirumuskan sebagai berikut: 





### **Analisis Kompleksitas** 

Terdapat _O_ ( _N_ ) nilai berbeda untuk nilai _i_ dan _O_ ( _G_ ) nilai berbeda untuk nilai _c_ pada _dp_ ( _i, c_ ). Dibutuhkan _O_ (1) untuk menghitung _dp_ ( _i, c_ ). Sehingga untuk menghitung seluruh nilai _dp_ ( _i, c_ ) untuk seluruh _i_ dan _c_ dibutuhkan waktu _O_ ( _NG_ ). 

Kita implementasikan _dp_ ( _i, c_ ) sebagai fungsi SOLVE( _i, c_ ) pada Algoritma 30. Jawaban akhirnya ada pada SOLVE( _N, G_ ). 

Pengisian tabel DP secara _bottom-up_ dapat dilihat pada Algoritma 31. 

**Algoritma 30** _Knapsack_ secara _top-down_ . 

```pascal
1:   function SOLVE( i, c )
2:       if ( i = 0) then
3:           return 0
4:       end if
5:       if computed [ i ][ c ] then
6:           return memo [ i ][ c ]
7:       end if
8:       best ← SOLVE( i − 1 , c )
9:       if ( c ≥ w [ i ]) then
10:          best ← max( best, SOLVE( i − 1 , c − w [ i ])+ v [ i ])
11:      end if
12:      computed [ i ][ c ] ← true
13:      memo [ i ][ c ] ← best
14:      return best
15:  end function
```

** 

### **Optimisasi Memori pada** **_Bottom-Up_** 

Terdapat sifat khusus pada perhitungan DP _Knapsack_ secara _bottom-up_ . Perhatikan bahwa untuk menghitung nilai _dp_ ( _i,_ _), hanya dibutuhkan informasi _dp_ ( _i −_ 1 _,_ _). Informasi _dp_ (0 _,_ _), _dp_ (1 _,_ _), _dp_ (2 _,_ _), ..., _dp_ ( _i −_ 2 _,_ _) tidak lagi dibutuhkan. Dengan demikian, kita dapat menghemat memori dengan tidak lagi menyimpan informasi yang sudah tidak dibutuhkan. 

Untuk mewujudkannya, kita dapat membuat tabel DP yang hanya berukuran 2 _×_ G. Pada awalnya, baris ke-0 digunakan untuk menyimpan _dp_ (0 _,_ _), dan baris ke-1 untuk _dp_ (1 _,_ _). Untuk perhitungan _dp_ (2 _,_ _), kita tidak lagi membutuhkan _dp_ (0 _,_ _), sehingga baris menyimpan _dp_ (0 _,_ _) dapat ditimpa untuk menyimpan _dp_ (2 _,_ _). Demikian pula untuk _dp_ (3 _,_ _), yang dapat menimpa baris yang menyimpan _dp_ (1 _,_ _). Secara umum, _dp_ ( _x,_ _) akan disimpan 
**Algoritma 31** _Knapsack_ secara _bottom-up_ . 

```pascal
1:   function SOLVE()
2:       for c ← 0 , G do ▷ Base case
3:       dp [0][ c ] ← 0
4:   end for
5:   for i ← 1 , N do ▷ Isi "tabel" dari kasus yang kecil ke besar
6:   for c ← 0 , G do
7:       best ← dp [ i − 1][ c ]
8:       if ( c ≥ w [ i ]) then
9:           best ← max( best, dp [ i − 1][ c − w [ i ]]+ v [ i ])
10:      end if
11:      dp [ i ][ c ] ← best
12:  end for
13:  end for
14:  return dp [ N ][ G ]
15:  end function
```

** 

**Algoritma 32** _Knapsack_ secara _bottom-up_ dengan optimisasi _flying table_ . 

```pascal
1:   function SOLVE()
2:       dp ← new integer [2][ G + 1]
3:       for c ← 0 , G do
4:           dp [0][ c ] ← 0
5:       end for
6:       for i ← 1 , N do
7:           iNow ← i mod 2
8:           iPrev ← 1 − iNow ▷ Bernilai 0 atau 1 yang merupakan kebalikan dari iNow
9:           for c ← 0 , G do
10:              best ← dp [ iPrev ][ c ]
11:              if ( c ≥ w [ i ]) then
12:                  best ← max( best, dp [ iPrev ][ c − w [ i ]]+ v [ i ])
13:              end if
14:              dp [ iNow ][ c ] ← best
15:          end for
16:      end for
17:      return dp [ N mod 2][ G ]
18:  end function
```

** 
pada baris ke-( _x_ mod 2). Optimisasi seperti ini disebut dengan _flying table_ atau _rolling array_ , dan ditunjukkan pada Algoritma 32. 

Dengan optimisasi ini, kebutuhan memorinya berkurang dari _O_ ( _NG_ ) menjadi _O_ ( _G_ ). Perlu diperhatikan bahwa _flying table_ hanya mengurangi kompleksitas memori. Kompleksitas waktu untuk perhitungan DP tetaplah sama. 

Lebih jauh lagi, kita dapat menghilangkan dimensi _i_ pada DP secara sepenuhnya, sehingga cukup digunakan tabel 1 dimensi berukuran G. Perhatikan bahwa pengisian _dp_ ( _i, c_ ) hanya bergantung pada dua nilai, yaitu _dp_ ( _i −_ 1 _, c_ ) dan _dp_ ( _i −_ 1 _, c − w_ [ _i_ ]), atau dengan kata lain, nilai yang tepat berada "di atas" dan "di atas kiri" sel sebuah tabel DP. Observasi ini memungkinkan kita untuk mengisi suatu _dp_ ( _i, c_ ) dengan _c_ yang menurun dari _G_ sampai dengan _w_ [ _i_ ], dan langsung menimpa sel tabel _dp_ ( _i −_ 1 _, c_ ). Pengisian perlu dilakukan dengan _c_ yang menurun (atau bila dilihat pada tabel DP, dari kanan ke kiri) supaya nilai yang disimpan pada kolom _c − w_ [ _i_ ] masih merupakan nilai _dp_ ( _i −_ 1 _, c − w_ [ _i_ ]), bukan _dp_ ( _i, c − w_ [ _i_ ]). Optimisasi lanjutan ini ditunjukkan pada Algoritma 33. 

Mengoptimisasi memori DP dari 2 _×_ G menjadi G saja mungkin tidak signifikan. Penjelasan mengenai teknik _flying table_ lebih lanjut ini hanya bertujuan untuk menunjukkan bahwa terdapat hal-hal menarik yang dapat dilakukan ketika DP diimplementasikan secara _bottom-up_ . 

**Algoritma 33** _Knapsack_ secara _bottom-up_ dengan optimisasi _flying table_ lebih jauh. 

```pascal
1:   function SOLVE()
2:       dp ← new integer [ G + 1]
3:       for c ← 0 , G do
4:           dp [ c ] ← 0
5:       end for
6:       for i ← 1 , N do
7:           for c ← G down to w [ i ] do
8:               dp [ c ] ← max( dp [ c ] , dp [ c − w [ i ]]+ v [ i ])
9:           end for
10:      end for
11:      return dp [ G ]
12:  end function
```

** 

## **_Coin Change_** 

_Coin Change_ merupakan salah satu persoalan DP klasik. Persoalan DP _Coin Change_ memiliki 2 variasi. Variasi pertama adalah dengan jumlah koin tak hingga. Kita sudah mempelajari variasi ini serta cara penyelesaiannya di subbab sebelumnya. Variasi kedua adalah jika tiap koin hanya berjumlah satu buah, seperti yang tertera pada deskripsi soal berikut. 

Contoh Soal 7.3: _Coin Change_ Diberikan _M_ jenis koin, masing-masing jenis bernilai _a_ 1 _, a_ 2 _,..., aM_ rupiah. Asumsikan 
banyaknya koin untuk setiap nominal adalah **satu buah** . Tentukan banyaknya koin paling sedikit untuk membayar **tepat** sebesar _N_ rupiah! 

### **Contoh** 

Diberikan koin-koin [1 _,_ 1 _,_ 1 _,_ 5 _,_ 5 _,_ 5 _,_ 7]. Jika kita ingin menukar 15 rupiah, solusinya adalah dengan menggunakan tiga keping 5. Namun jika kita ingin menukar 20 rupiah, maka solusinya adalah dengan menggunakan koin-koin 1 _,_ 1 _,_ 1 _,_ 5 _,_ 5 dan 7. 

Kita tidak dapat menerapkan solusi dengan asumsi jumlah koin tak berhingga yang sudah dijelaskan di subbab sebelumnya. Pada kasus ini, kita dapat menerapkan intuisi yang serupa dengan persoalan _Knapsack_ . Definisikan fungsi _dp_ ( _i, c_ ) sebagai koin minimum yang diperlukan untuk menukar _c_ rupiah, jika kita hanya mempunyai koin ke-1 sampai ke- _i_ . Jika _c_ = 0, artinya kita ingin menukar 0 rupiah, sehingga jumlah koin minimum adalah 0. Sementara jika _i_ = 0 dan _c >_ 0, artinya tidak ada koin yang tersedia untuk menukar _c_ , sehingga _dp_ (0 _, c_ ) = ∞. 

Selain _base case_ tersebut, kita memiliki paling banyak dua pilihan, mengambil koin ke- _i_ , atau tidak mengambil koin ke- _i_ . Jika kita mengambil koin ke- _i_ , maka kita mendapatkan subpersoalan _dp_ ( _i −_ 1 _, c − ai_ ), sementara jika kita tidak mengambil koin ke- _i_ , kita mendapatkan subpersoalan _dp_ ( _i −_ 1 _, c_ ). Dari kedua kemungkinan tersebut, pilih yang memberikan nilai terkecil. Dengan demikian, _dp_ ( _i, c_ ) dapat dirumuskan sebagai berikut: 





### **Analisis Kompleksitas** 

Terdapat _O_ ( _N_ ) nilai berbeda untuk nilai _i_ dan _O_ ( _G_ ) nilai berbeda untuk nilai _c_ pada _dp_ ( _i, c_ ). Dibutuhkan _O_ (1) untuk menghitung _dp_ ( _i, c_ ). Sehingga untuk menghitung seluruh nilai _dp_ ( _i, c_ ) untuk seluruh _i_ dan _c_ dibutuhkan waktu _O_ ( _NG_ ). 

Kita implementasikan _dp_ ( _i, c_ ) sebagai fungsi SOLVE( _i, c_ ). Implementasi dapat dilihat pada Algoritma 34. Jawaban akhirnya ada pada SOLVE( _N, G_ ). 

Implementasinya sebagai DP _bottom-up_ dapat diperhatikan di Algoritma 35. 

## **_Longest Common Subsequence_** 

Contoh Soal 7.4: _Longest Common Subsequence_ (LCS) 

Diberikan 2 buah string _A_ dan _B_ . Panjang kedua string tidak harus sama. Berapa panjang string terpanjang yang merupakan _subsequence_ dari A dan B? 

_Subsequence_ dari sebuah string adalah string lain yang dapat dibentuk dengan menghapus beberapa (boleh nol) karakter dari string asli tanpa mengubah urutan- 
|**Algo**|**ritma 34**_Coin Change_ secara_top-down_.||
|---|---|---|
|1:|**function** SOLVE(_i,c_)||
|2:|**if**(_c_=0)**then**<br>||
|3:|**return**0<br>||
|4:|**end if**||
|5:|**if**(_i_=0)**then**<br>||
|6:|**return**∞<br>||
|7:|**end if**<br>||
|8:|**if**_computed_[_i_][_c_]**then**<br>||
|9:|**return**_memo_[_i_][_c_]||
|10:|**end if**||
|11:|_best ←_SOLVE(_i−_1_,c_)<br>||
|12:|**if**(_c ≥a_[_i_])**then**||
|13:|_best ←_min(_best,_SOLVE(_i−_1_,c−a_[_i_])+1)||
|14:|**end if**<br>||
|15:|_computed_[_i_][_c_]_←true_<br>||
|16:|_memo_[_i_][_c_]_←best_<br>||
|17:|**return**_best_||
|18:|**end function**||
|**Algo**|**ritma 35**_Coin Change_ secara_bottom-up_.||
|1:|**function** SOLVE()||
|2:|**for**_c ←_1_, G_**do**<br>|_▷Base case_ 1|
|3:|_dp_[0][_c_]_←_∞||
|4:|**end for**||
|5:|**for**_i ←_0_, N_ **do**|_▷Base case_ 2|
|6:|_dp_[_i_][0]_←_0<br>||
|7:|**end for**||
|8:|**for**_i ←_1_, N_ **do**<br>_▷_Isi "tabel" dari ka|sus yang kecil ke besar|
|9:|**for**_c ←_0_, G_**do**<br>||
|10:|_best ←dp_[_i−_1][_c_]<br>||
|11:|**if**(_c ≥a_[_i_])**then**||
|12:|_best ←_min(_best,dp_[_i−_1][_c−a_[_i_]]+1)||
|13:|**end if**||
|14:|_dp_[_i_][_c_]_←best_||
|15:|**end for**||
|16:|**end for**||
|17:|**return**_dp_[_N_][_G_]||
|18:|**end function**||
nya. Sebagai contoh, "gak", "oak", "gerak", dan "gerobak" adalah _subsequence_ dari "gerobak", sementara "garuk", "ombak", "gerebek", dan "georbak" bukan. 

### **Contoh** 

A = "ajaib" 

B = "badai" 

LCS dari A dan B adalah "aai", dengan panjang 3. 

Kita bisa definisikan _dp_ ( _i, j_ ) sebagai panjang _subsequence_ terpanjang dari i karakter pertama dari A dan j karakter pertama dari B. Jika karakter ke-i dari A, atau dinotasikan dengan _Ai_ sama dengan _B j_ , maka kita bisa memasangkan karakter tersebut sebagai kandidat _subsequence_ . Jika _Ai̸_ = _B j_ , maka _Ai_ tidak bisa dipasangkan dengan _B j_ . Dalam kasus ini, kita perlu mengecek subpersoalan untuk mencari LCS dari _i_ karakter pertama pada _A_ dan _j −_ 1 karakter pertama pada _B_ , atau _i −_ 1 karakter pertama pada _A_ dan _j_ karakter pertama pada _B_ , lalu dipilih yang menghasilkan LCS terpanjang. Dari sini kita juga bisa lihat bahwa jika _i_ atau _j_ adalah 0, maka _dp_ ( _i, j_ ) = 0. Ini adalah _base case_ dari persoalan LCS. 

Dengan demikian _dp_ ( _i, j_ ) dapat dirumuskan sebagai berikut: 





### **Analisis Kompleksitas** 

Jika panjang string _A_ adalah M dan panjang string _B_ adalah N, maka terdapat _O_ ( _M_ ) nilai berbeda untuk nilai _i_ dan _O_ ( _N_ ) nilai berbeda untuk nilai _j_ pada _dp_ ( _i, j_ ). Dibutuhkan _O_ (1) untuk menghitung _dp_ ( _i, j_ ). Sehingga untuk menghitung seluruh nilai _dp_ ( _i, j_ ) untuk seluruh _i_ dan _j_ dibutuhkan waktu _O_ ( _NM_ ). 

Kita implementasikan _dp_ ( _i, j_ ) sebagai fungsi SOLVE( _i, j_ ) pada Algoritma 36. Jawaban akhirnya ada pada SOLVE( _M, N_ ). Implementasinya secara _bottom-up_ dapat diperhatikan di Algoritma 37. 

## **Memotong Kayu** 

Contoh Soal 7.5: Memotong kayu (Diadopsi dari UVa 10003 - Cutting Sticks$^{11}$ ) 

Kita akan memotong sebuah batang kayu dengan panjang _M_ meter pada _N_ titik menjadi _N_ + 1 bagian. Titik ke- _i_ berada di _Li_ meter dari ujung kiri, dengan 1 _≤ i ≤ N_ . Untuk memotong sebatang kayu menjadi dua, kita memerlukan usaha **sebesar panjang kayu yang sedang kita potong** . Cari urutan pemotongan sedemikian sehingga total usaha yang dibutuhkan minimum! 

### **Contoh** 
|**Algo**|**ritma 36**LCS secara_top-down_.|
|---|---|
|1:|**function** SOLVE(_i, j_)<br>|
|2:|**if**(_i_=0_∨j_=0)**then**|
|3:|**return**0<br>|
|4:|**end if**<br>|
|5:|**if**_computed_[_i_][_j_]**then**|
|6:|**return**_memo_[_i_][_j_]|
|7:|**end if**|
|8:|**if**(_A_[_i_] =_B_[_j_])**then**|
|9:|_best ←_SOLVE(_i−_1_, j −_1)+1|
|10:|**else**<br>|
|11:|_best ←_max(SOLVE(_i−_1_, j_)_,_SOLVE(_i, j −_1))|
|12:|**end if**|
|13:|_computed_[_i_][_j_]_←true_<br>|
|14:|_memo_[_i_][_j_]_←best_|
|15:|**return**_best_|
|16:|**end function**|
|**Algo**|**ritma 37**LCS secara_bottom-up_.|
|1:|**function** SOLVE()|
|2:|**for**_i ←_0_, M_ **do**<br>_▷Base case_|
|3:|_dp_[_i_][0]_←_0|
|4:|**end for**|
|5:|**for** _j ←_0_, N_ **do**|
|6:|_dp_[0][_j_]_←_0|
|7:|**end for**|
|8:|**for**_i ←_1_, M_ **do**<br>_▷_Isi "tabel" dari kasus yang kecil ke besar|
|9:|**for** _j ←_1_, N_ **do**|
|10:|**if**(_A_[_i_] =_B_[_j_])**then**|
|11:|_dp_[_i_][_c_]_←dp_[_i−_1][_j −_1]+1|
|12:|**else**|
|13:|_dp_[_i_][_c_]_←_max(_dp_[_i−_1][_j_]_,dp_[_i_][_j −_1])|
|14:|**end if**|
|15:|**end for**|
|16:|**end for**<br>|
|17:|**return**_dp_[_M_][_N_]|
|18:|**end function**|
Contoh, terdapat sebuah kayu dengan panjang 10 meter dan terdapat 3 titik potongan pada 2 meter, 4 meter, dan 7 meter dari ujung kiri.

![Gambar 7.2: Ilustrasi pemotongan kayu.](/images/pkd/gambar_7_2.png)

* 





Gambar 7.2: Ilustrasi pemotongan kayu.*

Kita bisa memotong pada titik 2, titik 4, lalu titik 7 dan memerlukan usaha 10 + 8 + 6 = 24.

![Gambar 7.3: Langkah pemotongan kayu.](/images/pkd/gambar_7_3.png)

* 





Gambar 7.3: Langkah pemotongan kayu.*

Cara lain adalah memotong pada titik 4, titik 2, lalu titik 7 dan memerlukan usaha 10 + 4 + 6 = 20.

![Gambar 7.4: Langkah pemotongan kayu yang lebih optimal.](/images/pkd/gambar_7_4.png)

* 





Gambar 7.4: Langkah pemotongan kayu yang lebih optimal.*

Perhatikan bahwa untuk pemotongan pertama, terdapat _N_ pilihan lokasi pemotongan. Jika kita memotong di posisi _Lm_ , maka didapatkan dua batang, yang mana batang pertama perlu dipotong di titik _L_ 1 _, L_ 2 _,..., Lm−_ 1 dan batang kedua di _Lm_ +1 _, Lm_ +2 _,..., LN_ . Dari sini kita mendapatkan subpersoalan yang serupa. Pemotongan bisa dilanjutkan secara rekursif, 
dan kita pilih posisi pemotongan yang ke depannya membutuhkan usaha terkecil.

![Gambar 7.5: Penomoran posisi pemotongan kayu.](/images/pkd/gambar_7_5.png)

* 





Gambar 7.5: Penomoran posisi pemotongan kayu.*

Definisikan sebuah fungsi _dp_ ( _ℓ, r_ ) sebagai jumlah usaha minimum yang mungkin diperoleh, jika kita hanya perlu memotong di _Lℓ, Lℓ_ +1 _,..., Lr_ . Untuk kemudahan, asumsikan pula _L_ 0 = 0 dan _LN_ +1 = _M_ . Untuk menghitung _dp_ ( _ℓ, r_ ) kita dapat mencoba titik mana yang kita potong pertama kali. Jika kita memotong di _Lm_ ( _ℓ ≤ m ≤ r_ ), maka kita akan mendapatkan dua potongan. 

Dengan demikian, total usaha yang dibutuhkan jika kita melakukan pemotongan di _Lm_ adalah jumlah dari: 

- Total usaha minimum dari potongan pertama, yaitu _dp_ ( _ℓ, m −_ 1). 

- Total usaha minimum dari potongan kedua, yaitu _dp_ ( _m_ + 1 _, r_ ). 

- Usaha untuk pemotongan ini, yaitu _Lr_ +1 _− Lℓ−_ 1. 

Ketika _ℓ> r_ , artinya sudah tidak ada pemotongan yang perlu dilakukan. Usaha yang dibutuhkan untuk kasus ini adalah 0, atau _dp_ ( _ℓ, r_ ) = 0. 

Dengan demikian, kita dapat merumuskan nilai DP sebagai berikut: 





### **Analisis Kompleksitas** 

Terdapat _O_ ( _N_ ) nilai berbeda untuk nilai _ℓ_ dan _O_ ( _N_ ) nilai berbeda untuk nilai _r_ pada _dp_ ( _ℓ, r_ ). Dibutuhkan iterasi sebanyak _O_ ( _N_ ) untuk menghitung _dp_ ( _ℓ, r_ ). Sehingga untuk menghitung seluruh nilai _dp_ ( _ℓ, r_ ) untuk seluruh _ℓ_ dan _r_ dibutuhkan waktu $\mathcal{O}(N^3)$. 

Kita implementasikan _dp_ ( _ℓ, r_ ) sebagai fungsi SOLVE( _ℓ, r_ ) di Algoritma 38. Jawaban akhirnya ada pada SOLVE(1 _, N_ ). Implementasi secara _bottom-up_ dapat diperhatikan di Algoritma 39. 

Perhatikan bahwa implementasi metode _bottom-up_ lebih rumit dibandingkan dengan implementasi _top-down_ . Hal ini dikarenakan pengisian "tabel" dilakukan secara "tidak biasa". Pada kasus ini, urutan pengisian adalah 

- _dp_ [1][1] _, dp_ [2][2] _,..., dp_ [ _N_ ][ _N_ ], 

- lalu _dp_ [1][2] _, dp_ [2][3] _,..., dp_ [ _N −_ 1][ _N_ ], 

- lalu _dp_ [1][3] _, dp_ [2][4] _,..., dp_ [ _N −_ 2][ _N_ ], 

- lalu _dp_ [1][4] _, dp_ [2][5] _,..., dp_ [ _N −_ 3][ _N_ ], 

- dan seterusnya sampai _dp_ [1][ _N_ ]. 

Ingat bahwa pengisian "tabel" harus dilakukan dari kasus yang kecil ke besar. Definisi "kasus kecil" pada masalah ini adalah kayu dengan titik-titik pemotongan yang lebih sedikit. Dari contoh ini kita mempelajari bahwa urutan pengisian "tabel" pada DP _bottom-up_ tidak 
**Algoritma 38** Solusi Memotong Kayu menggunakan _top-down_ . 1: **function** SOLVE( _ℓ, r_ ) 2: **if** ( _ℓ> r_ ) **then** 3: **return** 0 4: **end if** 5: **if** _computed_ [ _ℓ_ ][ _r_ ] **then** 6: **return** _memo_ [ _ℓ_ ][ _r_ ] 7: **end if** 8: _best ←_ ∞ 9: _cost ← L_ [ _r_ + 1] _− L_ [ _ℓ −_ 1] 10: **for** _m ← ℓ, r_ **do** 11: _best ←_ min( _best,_ SOLVE( _ℓ, m −_ 1)+ SOLVE( _m_ + 1 _, r_ )+ _cost_ ) 12: **end for** 13: _computed_ [ _ℓ_ ][ _r_ ] _← true_ 14: _memo_ [ _ℓ_ ][ _r_ ] _← best_ 15: **return** _best_ 16: **end function** 

**Algoritma 39** Solusi Memotong Kayu menggunakan _bottom-up_ . 

```pascal
1:   function SOLVE()
2:       ▷ Base case
3:       for ℓ ← 0 , N + 1 do
4:           for r ← 0 , ℓ − 1 do
5:               dp [ ℓ ][ r ] ← 0
6:           end for
7:       end for
8:       ▷ Isi "tabel" mulai dari kasus yang kecil
9:       for gap ← 0 , N − 1 do
10:          for ℓ ← 1 , N − gap do
11:              r ← ℓ + gap
12:              best ← ∞
13:              cost ← L [ r + 1] − L [ ℓ − 1]
14:              for m ← ℓ, r do
15:                  best ← min( best, dp [ ℓ ][ m − 1]+ dp [ m + 1][ r ]+ cost )
16:              end for
17:              dp [ ℓ ][ r ] ← best
18:          end for
19:      end for
20:      return dp [1][ N ]
21:  end function
```

** 
selalu biasa. Jika urutan pengisiannya salah, maka hasil akhir yang didapatkan juga bisa jadi salah. Hal in terjadi ketika kita hendak menyelesaikan kasus yang besar, tetapi hasil untuk kasus-kasus yang lebih kecil belum tersedia. Untuk mengetahui urutan pengisian "tabel", Anda perlu mengamati apa definisi "kasus kecil" pada masalah yang dihadapi.
