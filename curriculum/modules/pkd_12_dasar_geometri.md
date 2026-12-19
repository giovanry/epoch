# PKD Bab 12: Dasar-Dasar Geometri

> **Sumber Resmi Materi Teori:** Buku *Pemrograman Kompetitif Dasar* (PKD) - Ikatan Alumni Tim Olimpiade Komputer Indonesia (IA-TOKI).  
> Jalur: **OSN Informatika (Buku PKD & C++)**

---

Geometri merupakan materi yang dapat yang diujikan pada pemrograman kompetitif. Untuk menyelesaikan soal yang memiliki unsur geometri, diperlukan kemampuan untuk memodelkan bidang spasial dan menghitung sifat-sifat objek spasial seperti jarak, luas, volume, bentuk, dan sebagainya. Bab ini mengulas dasar-dasar geometri dan cara memodelkannya pada pemrograman. 

## **Titik** 

**Titik** merupakan elemen mendasar pada dunia geometri. Titik dapat didefinisikan pada 2 dimensi, 3 dimensi, atau lebih. 

Pada bidang 2 dimensi, titik dapat dianggap berada pada suatu koordinat ( _x, y_ ). Representasi titik pada program dapat diwujudkan dengan tipe data komposit yang menyimpan nilai _x_ dan _y_ . Tipe data ini misalnya **record** (Pascal), **struct** (C) atau **class** (C++/Java). Alternatif lainnya adalah menggunakan tipe data untuk merepresentasikan _tuple_ , apabila bahasa pemrograman yang Anda gunakan mendukungnya. 

## **Jarak Euclidean** 

Salah satu persoalan yang muncul pada geometri komputasional adalah menghitung jarak antara 2 titik. **Jarak Euclidean** adalah definisi jarak yang umum digunakan pada bidang 2 dimensi atau ruang 3 dimensi. Jarak pada bidang 2 dimensi dari dua titik _A_ ( _x, y_ ) dan _B_ ( _x, y_ ) adalah:

![Gambar 12.1: Jarak Euclidean dari titik A dan B.](/images/pkd/gambar_12_1.png)

* 





Gambar 12.1: Jarak Euclidean dari titik A dan B.*
Sebagai contoh, jika diberikan titik ( _−_ 2 _, −_ 3) dan (6 _,_ 3), jarak euclidean dari kedua titik tersebut adalah 10. 

## **Jarak Manhattan** 

Jarak Manhattan adalah definisi jarak lain yang juga biasa dipakai. Jarak Manhattan dihitung dari selisih antara jarak masing-masing sumbu secara independen. Pada bidang 2 dimensi, jarak Manhattan 2 titik adalah:

![Gambar 12.2: Jarak Manhattan dari titik A dan B.](/images/pkd/gambar_12_2.png)

* 





Gambar 12.2: Jarak Manhattan dari titik A dan B.*

Sebagai contoh, jika diberikan titik ( _−_ 2 _, −_ 3) dan (6 _,_ 3), jarak manhattan dari kedua titik tersebut adalah 14. 

## **Garis** 

**Garis** merupakan himpunan seluruh titik ( _x, y_ ), yang memenuhi suatu persamaan _Ax_ + _By_ = _C_ , dengan _A_ , _B_ , dan _C_ merupakan suatu bilangan riil. Bentuk lain dari persamaan garis yang umum adalah _y_ = _mx_ + _c_ , dengan _m_ dan _c_ suatu bilangan riil. Pada representasi ini, _m_ disebut juga dengan **gradien** , sementara _c_ disebut konstanta. Perlu diperhatikan bahwa garis memiliki panjang yang tidak terbatas. 

Untuk kemudahan, mari kita sebut representasi _Ax_ + _By_ = _C_ sebagai representasi _⟨A, B,C⟩_ dan representasi _y_ = _mx_ + _c_ sebagai _⟨m, c⟩_ .

![Gambar 12.3: Contoh garis pada bidang 2 dimensi.](/images/pkd/gambar_12_3.png)

* 


Gambar 12.3: Contoh garis pada bidang 2 dimensi.*

Untuk merepresentasikan garis, kita dapat membuat kelompok data yang menyimpan nilai _⟨A, B,C⟩_ , atau _⟨m, c⟩_ , bergantung pada persamaan yang Anda gunakan. Apabila ditelusuri, kedua persamaan ini sebenarnya berkaitan: 









## **Garis Vertikal** 

Hati-hati saat merepresentasikan garis vertikal, misalnya _x_ = 3 seperti pada gambar 12.4. Representasi _⟨A, B,C⟩_ dapat merepresentasikannya, yaitu dengan _A_ = 1 _, B_ = 0 _,C_ = 3. Sementara representasi _⟨m, c⟩_ memiliki kesulitan, karena nilai _m_ yang tidak terdefinisi: 





Untuk kasus yang mungkin terdapat garis vertikal, representasi _⟨A, B,C⟩_ lebih disarankan.

![Gambar 12.4: Contoh garis vertikal](/images/pkd/gambar_12_4.png)

* 


Gambar 12.4: Contoh garis vertikal*

![Gambar 12.5: Garis tegas menyatakan segmen garis, dan garis putus-putus menyatakan garis.](/images/pkd/gambar_12_5.png)

*





Gambar 12.5: Garis tegas menyatakan segmen garis, dan garis putus-putus menyatakan garis.*

## **Segmen Garis** 

**Segmen garis** merupakan garis yang terdefinisi dari suatu titik ( _x_ 1 _, y_ 1) ke titik ( _x_ 2 _, y_ 2). Berbeda dengan garis, segmen garis memiliki panjang yang berhingga, yaitu terbatas di ujung-ujungnya saja. Segmen garis dapat direpresentasikan dengan dua titik, yaitu kedua ujungnya. 

Anda dapat menggunakan rumus jarak euclidean antara dua titik ujung segmen garis untuk mengetahui panjang dari segmen garis tersebut. 

## **Segitiga** 

**Segitiga** merupakan bangun 2 dimensi yang paling mendasar. Segitiga terdiri dari 3 titik sudut, yang mana antar titik sudut terhubung oleh segmen garis. Berdasarkan

![Gambar 12.6: Contoh segitiga berturut-turut dari kiri ke kanan: segitiga sama kaki, sama sisi, siku-siku, dan sembarang.](/images/pkd/gambar_12_6.png)

* 
Gambar 12.6: Contoh segitiga berturut-turut dari kiri ke kanan: segitiga sama kaki, sama sisi, siku-siku, dan sembarang.*

![Gambar 12.7: Segitiga siku-siku dengan panjang sisi tegak lurus _a_ dan _b_ , serta panjang sisi miring _c_ .](/images/pkd/gambar_12_7.png)

*





Gambar 12.7: Segitiga siku-siku dengan panjang sisi tegak lurus _a_ dan _b_ , serta panjang sisi miring _c_ .*

panjang segmen garisnya, segitiga dapat berupa segitiga sama kaki, sama sisi, siku-siku, atau sembarang. 

## **Teorema Pythagoras** 

Pada segitiga siku-siku, kita dapat mengetahui panjang sisi miringnya menggunakan rumus Teorema Pythagoras. 

Misalkan kedua sisi yang tegak lurus dari suatu segitiga siku-siku memiliki panjang _a_ dan _b_ , sementara panjang sisi miringnya adalah _c_ . Menurut Teorema Pythagoras, berlaku hubungan: 





Rumus tersebut dapat digunakan untuk menghitung panjang suatu sisi segitiga sikusiku jika diketahui panjang kedua sisi lainnya. 

## **Luas Segitiga** 

Rumus klasik dari luas segitiga dengan panjang alas _a_ dan tinggi _t_ adalah: 





Ada kalanya kita tidak tahu tinggi dari segitiga, sehingga rumus sebelumnya tidak dapat digunakan. Alternatif lain adalah menggunakan **rumus Heron** , yaitu:

![Gambar 12.8: Tinggi dan alas dari segitiga yang dapat digunakan untuk pencarian luas.](/images/pkd/gambar_12_8.png)

* 


Gambar 12.8: Tinggi dan alas dari segitiga yang dapat digunakan untuk pencarian luas.*

![Gambar 12.9: Segitiga sembarang dengan panjang sisi _a_ , _b_ , dan _c_ .](/images/pkd/gambar_12_9.png)

*





Gambar 12.9: Segitiga sembarang dengan panjang sisi _a_ , _b_ , dan _c_ .*





## **Sudut Segitiga** 

Jumlah sudut-sudut pada suatu segitiga adalah $180^\circ$ . 

Sifat yang mirip juga ditemukan pada segi- _N_ . Untuk segi- _N_ , jumlah sudut-sudutnya adalah $180(N - 2)^\circ$ . Misalnya untuk segi-4, jumlah sudut-sudutnya adalah $180(4 - 2)^\circ = 360^\circ$ 

## **Lingkaran** 

Lingkaran dengan titik pusat ( _xp, yp_ ) dan jari-jari _r_ merupakan himpunan seluruh titik ( _x, y_ ) yang memenuhi $(x - x_p)^2 + (y - y_p)^2 = r^2$ . Jari-jari lingkaran biasa juga disebut dengan **radius** .

![Gambar 12.10: Jumlah sudut segitiga.](/images/pkd/gambar_12_10.png)

* 





Gambar 12.10: Jumlah sudut segitiga.*

![Gambar 12.11: Contoh lingkaran dengan titik pusat di ( _xp, yp_ ) dan jari-jari _r_ .](/images/pkd/gambar_12_11.png)

*


Gambar 12.11: Contoh lingkaran dengan titik pusat di ( _xp, yp_ ) dan jari-jari _r_ .*

Beberapa properti lingkaran yang umum: 

- Luas dari lingkaran dengan jari-jari _r_ adalah $\pi r^2$ . 

- Keliling dari lingkaran dengan jari-jari _r_ adalah 2 _πr_ . 

- Diameter lingkaran merupakan dua kali jari-jari, atau 2 _r_ . 

Konstanta _π_ (pi) merupakan konstanta dalam matematika yang dapat digunakan dalam pencarian luas atau keliling lingkaran. 

> [!NOTE]
> **Sekilas Info:** Hati-hati! Nilai $\pi$ **tidak sama dengan** $\frac{22}{7}$. Penggunaan $\frac{22}{7}$ hanyalah aproksimasi dari nilai $\pi$ yang sesungguhnya.  
> $\pi = 3.14159265359\dots$, sedangkan $\frac{22}{7} = 3.14285714285\dots$


Untuk perhitungan pada kompetisi pemrograman, Anda dapat menggunakan nilai _π_ yang diberikan pada soal. Jika soal tidak memberikan nilai _π_ yang digunakan, Anda dapat mencarinya dengan fungsi _arc-cosinus_ , yaitu fungsi pada trigonometri. Nilai _π_ didapatkan dari: 

- Pascal: _arccos_ ( _−_ 1) 

- C++: _acos_ ( _−_ 1) (memerlukan include cmath) 

## **Presisi Bilangan Riil** 

Pada kompetisi pemrograman, disarankan selalu mengutamakan penggunaan bilangan bulat daripada bilangan riil. Hal ini dikarenakan komputer memiliki keterbatasan dalam 
merepresentasikan bilangan riil. Representasi bilangan riil dari angka 1 bisa jadi adalah 0.999999999999 atau 1.00000000001. Akibatnya, perhitungan yang melibatkan bilangan riil kurang akurat jika dibandingkan dengan perhitungan dengan bilangan bulat. Masalah lainnya adalah dalam hal memeriksa kesamaan dua bilangan. Nilai dari ekspresi (1 _._ 0 _/_ 3 _∗_ 3 = 3 _._ 0) mungkin saja mengembalikan _false_ . 

Sebagai ilustrasi, perhatikan contoh soal berikut. 

Contoh Soal 12.1: Potongan Pizza 

Pak Dengklek sedang memesan pizza pada suatu restoran. Ia menemukan dua buah menu pizza. Pizza pertama memiliki jari-jari A inci dan akan dibagi menjadi B potong sama rata. Sementara pizza kedua memiliki jari-jari C inci dan akan dibagi menjadi D potong sama rata. Pak Dengklek penasaran, apakah satu potong pada pizza pertama memiliki luas yang sama dengan satu potong pada pizza kedua. Bantulah Pak Dengklek mencari jawabannya! 

**Algoritma 71** Solusi Potongan Pizza versi 1. 

- 1: **function** CHECKPIZZA( _A, B,C, D_ ) 

- 2: **return** ( _π × A × A_ ) _/B_ = ( _π ×C ×C_ ) _/D_ 

- 3: **end function** 

Soal Potongan Pizza ini cukup sederhana. Solusi yang mudah terpikirkan adalah dengan menghitung luas masing masing potongan pizza, lalu melakukan perbandingan seperti pada Algoritma 71. 

**Algoritma 72** Solusi Potongan Pizza versi 2. 

- 1: **function** CHECKPIZZA( _A, B,C, D_ ) 

- 2: **return** ( _A × A_ ) _/B_ = ( _C ×C_ ) _/D_ 

- 3: **end function** 

Namun, _π_ muncul pada kedua ruas di Algoritma 71. Kita dapat menghilangkan _π_ sehingga didapatkan perbandingan seperti pada Algoritma 72. 

**Algoritma 73** Solusi Potongan Pizza versi 3. 

- 1: **function** CHECKPIZZA( _A, B,C, D_ ) 

- 2: **return** _A × A × D_ = _C ×C × B_ 

- 3: **end function** 

Terakhir, kita dapat pindahkan _B_ di ruas kiri serta _D_ di ruas kanan untuk mendapatkan perbandingan pada Algoritma 73. Meskipun ketiga algoritma ini sama secara matematis, Algoritma 73 lebih aman dibandingkan 2 algoritma lainnya. Pada Algoritma 73, tidak ada pembagian sama sekali, juga tidak ada pemakaian nilai _π_ , sehingga perhitungan dapat dilakukan pada bilangan bulat. 
Jika terpaksa menggunakan bilangan riil, seperti `real` atau `double` , Anda perlu menggunakan teknik khusus untuk memeriksa kesamaan dua bilangan riil. Caranya adalah mengambil selisih mutlak dari kedua bilangan tersebut, lalu bandingkan hasilnya dengan suatu nilai toleransi yang sangat kecil seperti $10^{-9}$ . Nilai toleransi ini biasa disebut dengan **_epsilon_** ( _ε_ ). Apabila selisih mutlaknya lebih kecil dari nilai toleransi, maka kedua bilangan tersebut dapat dianggap sama. 

**Algoritma 74** Memeriksa kesamaan bilangan riil _a_ dan _b_ dengan nilai toleransi _ε_ . 

- 1: **function** ISEQUAL( _a, b_ ) 

- 2: **return** ABS( _a − b_ ) < _ε_ 

- 3: **end function** 

Pada Algoritma 74, ABS merupakan fungsi harga mutlak. Fungsi ABS( _x_ ) mengembalikan nilai _−x_ apabila _x_ bernilai negatif, dan _x_ pada kasus lainnya. Kita dapat menggunakan ISEQUAL untuk memeriksa apakah _a ≤ b_ atau _a < b_ , untuk bilangan riil _a_ dan _b_ , seperti yang ditunjukkan pada Algoritma 75 dan Algoritma 76. 

**Algoritma 75** Memeriksa apakah _a ≤ b_ untuk tipe data bilangan riil. 

- 1: **function** ISLESSEQ( _a, b_ ) 

- 2: **return** ISEQUAL( _a, b_ ) _∨_ ( _a < b_ ) 

- 3: **end function** 

**Algoritma 76** Memeriksa apakah _a < b_ untuk tipe data bilangan riil. 

- 1: **function** ISLESS( _a, b_ ) 

- 2: **return** ( **not** ISEQUAL( _a, b_ )) _∧_ ( _a < b_ ) 

- 3: **end function**
