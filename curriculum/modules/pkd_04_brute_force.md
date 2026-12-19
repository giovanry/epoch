# PKD Bab 4: Brute Force (Complete Search)

> **Sumber Resmi Materi Teori:** Buku *Pemrograman Kompetitif Dasar* (PKD) - Ikatan Alumni Tim Olimpiade Komputer Indonesia (IA-TOKI).  
> Jalur: **OSN Informatika (Buku PKD & C++)**

---

**_Brute force_** adalah salah satu strategi penyelesaian masalah. _Brute force_ merupakan strategi yang sederhana, serta pasti menemukan solusi yang kita harapkan, walaupun pada umumnya memerlukan waktu yang cukup lama. 

▶▶ Sekilas Info ◀◀ 

Pada kompetisi dengan sistem penilaian parsial seperti OSN atau IOI, umumnya subsoal-subsoal awal dapat diselesaikan dengan _brute force_ . 

## **Konsep** **_Brute Force_** 

_Brute force_ bukan merupakan suatu algoritma khusus, melainkan suatu strategi penyelesaian masalah. Sebutan lain dari _brute force_ adalah _complete search_ dan _exhaustive search_ . Prinsip dari strategi ini hanya satu, yaitu **mencoba semua kemungkinan** . 

_Brute force_ **menjamin** solusi pasti benar karena menelusuri seluruh kemungkinan. Akibatnya, secara umum _brute force_ bekerja dengan lambat, terutama ketika terdapat banyak kemungkinan solusi yang perlu dicoba. Sebagai contoh, salah satu penggunaan strategi _brute force_ adalah dalam mengerjakan permasalahan _Subset Sum_ . 

Contoh Soal 4.1: _Subset Sum_ 

Diberikan _N_ buah bilangan _{a_ 1 _, a_ 2 _,..., aN }_ dan sebuah bilangan _K_ . Apakah terdapat sebuah subhimpunan sedemikian sehingga jumlahan dari elemen-elemennya sama dengan _K_ ? Bila ya, maka keluarkan "YA". Selain itu, keluarkan "TIDAK". 

### **Batasan** 

- 1 _≤ N ≤_ 15 

- _•_ 1 _≤ K ≤_ $10^{5}$ 

- 1 _≤ ai ≤_ $10^{5}$ 

## **Penyelesaian dengan Teknik** **_Brute Force_** 

Ingat bahwa prinsip dari strategi _brute force_ adalah menelusuri semua kemungkinan. Dengan kata lain, kita mencoba membangkitkan seluruh kemungkinan, lalu mencari jawaban dari permasalahan kita melalui seluruh kemungkinan tersebut. Dalam membangkitkan seluruh kemungkinan, kita dapat melakukannya secara iteratif maupun rekursif. 

Sebagai contoh, kita kembali ke permasalahan _Subset Sum_ . Untuk setiap elemen, terdapat dua kemungkinan, yaitu memilih bilangan tersebut untuk dimasukkan ke subhimpunan atau tidak. Selanjutnya, kita akan menelusuri semua kemungkinan pilihan yang ada. Jika terdapat pemilihan yang jumlahan elemen-elemennya sama dengan _K_ , maka terdapat solusi. Hal ini dapat dengan mudah diimplementasikan secara rekursif. 
Selanjutnya, mari kita analisis performa strategi _brute force_ untuk permasalahan _Subset Sum_ . Untuk setiap elemen, terdapat 2 pilihan, yaitu dipilih atau tidak. Karena terdapat N elemen, maka terdapat $2^{N_}$ kemungkinan. Maka, kompleksitas solusi _brute force_ adalah _O_ ($2^{N_}$ ). Untuk nilai _N_ terbesar, $2^{N_}$ = $2^{15}$ = 32 _._ 768, yang masih cukup dalam operasi komputer per detik pada umumnya (100 juta). 

Algoritma untuk menyelesaikan permasalahan _Subset Sum_ dapat ditemukan pada Algoritma 16 serta Algoritma 17. 

**Algoritma 16** Solusi permasalahan _Subset Sum_ . 

- 1: **function** SOLVE( _i, sum_ ) 2: **if** _i > N_ **then** 3: **if** _sum_ = _K_ **then** 4: **return** _true_ 5: **else** 6: **return** _false_ 7: **end if** 8: **end if** 9: _option_ 1 _←_ SOLVE( _i_ + 1 _, sum_ + _ai_ ) _▷_ Pilih elemen _ai_ 

- 10: _option_ 2 _←_ SOLVE( _i_ + 1 _, sum_ ) _▷_ Tidak pilih elemen _ai_ 11: **return** _option_ 1 _∨ option_ 2 12: **end function** 

**Algoritma 17** Fungsi pemanggil solusi. 

- 1: **function** SOLVESUBSETSUM() 

- 2: **return** SOLVE(1 _,_ 0) 

- 3: **end function** 

## **Optimisasi Teknik** **_Brute Force_** 

Bisakah solusi pada Algoritma 16 dibuat menjadi lebih cepat? Perhatikan kasus ketika _sum_ telah melebihi _K_ . Karena semua _ai_ bernilai positif, maka _sum_ tidak akan mengecil. Karena itu, bila _sum_ sudah melebihi _K_ , dipastikan tidak akan tercapai sebuah solusi. 

Dari sini, kita bisa mengoptimisasi fungsi SOLVE menjadi fungsi OPTIMIZEDSOLVE yang akan menghentikan suatu penelusuran kemungkinan apabila jumlahan elemen yang dipilih sudah melebihi K. Algoritma penyelesaian _Subset Sum_ dengan optimasi tersebut dapat dilihat di Algoritma 18. 

Optimisasi yang dilakukan oleh OPTIMIZEDSOLVE pada Algoritma 18 biasa disebut sebagai **pruning** (pemangkasan). _Pruning_ merupakan optimisasi dengan mengurangi ruang pencarian dengan cara menghindari pencarian yang sudah pasti salah. 

Meskipun mengurangi ruang pencarian, _pruning_ umumnya tidak mengurangi kompleksitas solusi. Sebab, biasanya terdapat kasus yang mana _pruning_ tidak mengurangi ruang pencarian secara signifikan. Pada kasus ini, solusi dapat dianggap tetap bekerja dalam _O_ ($2^{N_}$ ). 
**Algoritma 18** Solusi permasalahan _Subset Sum_ yang dioptimasi. 

```pascal
1:   function OPTIMIZEDSOLVE( i, sum )
2:       if i > N then
3:           if sum = K then
4:               return true
5:           else
6:               return false
7:           end if
8:       end if
9:       if sum > K then
10:          return false
11:      end if
12:      option 1 ← OPTIMIZEDSOLVE( i + 1 , sum + ai ) ▷ Pilih elemen ai
13:      option 2 ← OPTIMIZEDSOLVE( i + 1 , sum ) ▷ Tidak pilih elemen ai
14:      return option 1 ∨ option 2
15:  end function
```

** 

Selanjutnya, mari kita lihat contoh yang mana optimisasi dapat mempercepat solusi secara signifikan. 

Contoh Soal 4.2: Mengatur Persamaan 

Diberikan sebuah persamaan: _p_ + _q_ + _r_ = 0. Masing-masing dari _p_ , _q_ , dan _r_ harus merupakan anggota dari _{a_ 1 _, a_ 2 _,..., aN }_ . Diketahui pula bahwa semua nilai _{a_ 1 _, a_ 2 _,..., aN }_ unik. Berapa banyak triplet _⟨p, q, r⟩_ berbeda yang memenuhi persamaan tersebut? 

### **Batasan** 

- 1 _≤ N ≤_ 2 _._ 000 

_• −_ $10^{5}$ _≤ ai ≤_ $10^{5}$ 

Salah satu solusi untuk menyelesaikan permasalahan tersebut adalah dengan melakukan _brute force_ seluruh nilai _p_ , _q_ , dan _r_ yang mungkin, seperti yang tertera pada Algoritma 19. Karena setiap variabel memiliki _N_ kemungkinan nilai, maka kompleksitas waktu solusi tersebut adalah $\mathcal{O}(N^3)$. Tentunya terlalu lambat untuk nilai _N_ yang mencapai 2.000. 

Apakah ada solusi yang lebih baik? Sebenarnya, kita bisa mengambil suatu observasi sederhana yang cukup berguna untuk mempercepat solusi kita. 

**Observasi** : Jika kita sudah menentukan nilai _p_ dan _q_ , maka nilai _r_ haruslah _−_ ( _p_ + _q_ ). 

Berdasarkan observasi tersebut, kita dapat mencoba semua kemungkinan _p_ dan _q_ , lalu memeriksa apakah _−_ ( _p_ + _q_ ) terdapat di dalam array. Untuk mempercepat, pencarian _−_ ( _p_ + _q_ ) bisa menggunakan _binary search_ . Implementasi solusi tersebut terdapat pada Algoritma 20. 

Pada Algoritma 20, fungsi EXIST( _r_ ) adalah fungsi untuk memeriksa keberadaan _r_ di himpunan _{a_ 1 _, a_ 2 _,..., aN }_ dengan menggunakan _binary search_ (tentunya setelah diurutkan). Kompleksitas dari COUNTTRIPLETSFAST sendiri adalah _O_ ( _N_$^{2}$ log _N_ ). 
**Algoritma 19** Solusi permasalahan Mengatur Persamaan. 1: **function** COUNTTRIPLETS() 2: _count ←_ 0 3: **for** _i ←_ 1 _, N_ **do** 4: **for** _j ←_ 1 _, N_ **do** 5: **for** _k ←_ 1 _, N_ **do** 6: _p ← a_ [ _i_ ] 7: _q ← a_ [ _j_ ] 8: _r ← a_ [ _k_ ] 9: **if** ( _p_ + _q_ + _r_ ) = 0 **then** 10: _count ← count_ + 1 11: **end if** 12: **end for** 13: **end for** 14: **end for** 15: **return** _count_ 16: **end function** 

**Algoritma 20** Solusi permasalahan Mengatur Persamaan yang dioptimasi. 1: **function** COUNTTRIPLETSFAST() 2: _count ←_ 0 3: **for** _i ←_ 1 _, N_ **do** 4: **for** _j ←_ 1 _, N_ **do** 5: _p ← a_ [ _i_ ] 6: _q ← a_ [ _j_ ] 7: _r ←−_ ( _p_ + _q_ ) 8: **if** EXIST( _r_ ) **then** 9: _count ← count_ + 1 10: **end if** 11: **end for** 12: **end for** 13: **return** _count_ 14: **end function** 
Kompleksitas _O_ ( _N_$^{2}$ log _N_ ) sudah cukup untuk _N_ yang mencapai 2.000. Dari sini kita belajar bahwa optimisasi pada pencarian kadang diperlukan, meskipun ide dasarnya adalah _brute force_ .
