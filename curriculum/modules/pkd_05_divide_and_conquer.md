# PKD Bab 5: Divide and Conquer

> **Sumber Resmi Materi Teori:** Buku *Pemrograman Kompetitif Dasar* (PKD) - Ikatan Alumni Tim Olimpiade Komputer Indonesia (IA-TOKI).  
> Jalur: **OSN Informatika (Buku PKD & C++)**

---

**_Divide and conquer_** ( _D&C_ ) adalah metode penyelesaian masalah dengan cara membagi masalah menjadi beberapa submasalah yang lebih kecil dan sederhana, kemudian menyelesaikan masing-masing submasalah tersebut, lalu menggabungkannya kembali menjadi sebuah solusi yang utuh. Prinsip _divide and conquer_ banyak digunakan pada struktur data lanjutan dan geometri komputasional. 

## **Konsep** **_Divide and Conquer_** 

Jika suatu masalah dapat dibagi menjadi beberapa submasalah serupa yang lebih kecil dan independen, kemudian solusi dari masing-masing submasalah dapat digabungkan, maka _divide and conquer_ dapat digunakan.

![Gambar 5.1: Ilustrasi proses _divide and conquer_ .](/images/pkd/gambar_5_1.png)

* 





Gambar 5.1: Ilustrasi proses _divide and conquer_ .*

Gambar 5.1 mengilustrasikan proses _divide and conquer_ . Proses tersebut terdiri dari tiga tahap yaitu: 

1. _Divide_ : membagi masalah menjadi masalah-masalah yang lebih kecil. Biasanya menjadi setengahnya atau mendekati setengahnya. 

2. _Conquer_ : ketika sebuah masalah sudah cukup kecil untuk diselesaikan, langsung selesaikan masalah tersebut. 

3. _Combine_ : menggabungkan solusi dari masalah-masalah yang lebih kecil menjadi solusi untuk masalah yang lebih besar. 

## **Studi Kasus 1:** **_Merge Sort_** 

**_Merge sort_** adalah algoritma pengurutan yang memiliki kompleksitas _O_ ( _N_ log _N_ ). Algoritma _merge sort_ terus membagi _array_ yang ingin diurutkan menjadi dua sampai tersisa satu elemen, kemudian menggabungkannya kembali sambil mengurutkannya. Inti pengurutan _merge sort_ ada pada tahap _combine_ . 

Cara kerja algoritma ini adalah: 
1. _Divide_ : jika _array_ yang akan diurutkan lebih dari 1 elemen, bagi _array_ tersebut menjadi dua _array_ sama besar (atau mendekati sama besar jika panjang _array_ tersebut ganjil). Kemudian lakukan _merge sort_ pada masing-masing _subarray_ tersebut. 

2. _Conquer_ : ketika _array_ berisi hanya 1 elemen, tidak perlu lakukan apapun. _Array_ yang berisi 1 elemen sudah pasti terurut. 

3. _Combine_ : saat kita memiliki dua _array_ yang telah terurut, kita bisa menggabungkan ( _merge_ ) keduanya menjadi sebuah _array_ yang terurut. 

Mengapa _array_ yang berukuran 1 bisa kita katakan sudah terurut? Jika ada sebuah _array_ berukuran 1 (contohnya [42]), maka elemen tersebut tidak memiliki elemen lain yang bisa dibandingkan dengan elemen tersebut. Jadi, _array_ tersebut sudah terurut. 

## **Contoh Eksekusi** **_Merge Sort_** 

Diberikan sebuah _array_ [5 _,_ 2 _,_ 7 _,_ 6 _,_ 1 _,_ 8 _,_ 9 _,_ 3]. Kita ingin mengurutkan _array_ tersebut menggunakan _merge sort_ . Gambar 5.2 hingga Gambar 5.8 mengilustrasikan proses yang terjadi dari awal hingga _array_ tersebut terurut. 

Kita memulai proses pengurutan dari tahap _divide_ . Kita akan membagi _array_ menjadi beberapa _subarray_ hingga masing-masing memiliki 1 elemen.

![Gambar 5.2: Langkah 1: Karena ukuran _array_ lebih dari 1 elemen, kita bagi _array_ yang kita miliki menjadi dua bagian.](/images/pkd/gambar_5_2.png)

* 





- Gambar 5.2: Langkah 1: Karena ukuran _array_ lebih dari 1 elemen, kita bagi _array_ yang kita miliki menjadi dua bagian.*

![Gambar 5.3: Langkah 2: _Array_ yang kita miliki masih lebih dari 1 elemen, bagi lagi masingmasing menjadi dua.](/images/pkd/gambar_5_3.png)

*





- Gambar 5.3: Langkah 2: _Array_ yang kita miliki masih lebih dari 1 elemen, bagi lagi masingmasing menjadi dua.*

![Gambar 5.4: Langkah 3: _Array_ yang kita miliki masih lebih dari 1 elemen, bagi lagi masingmasing menjadi dua.](/images/pkd/gambar_5_4.png)

*





- Gambar 5.4: Langkah 3: _Array_ yang kita miliki masih lebih dari 1 elemen, bagi lagi masingmasing menjadi dua.*

Kini kita memiliki kumpulan _array_ yang dengan panjang satu. Secara definisi, masingmasing _array_ tersebut telah terurut. Selanjutnya, kita masuk ke tahap _combine_ untuk 
_Studi Kasus 1: Merge Sort_ 

menyatukan kembali masing-masing _array_ menjadi satu _array_ utuh yang terurut. Hal ini dilakukan dengan menggabungkan 2 _array_ yang bersebelahan dan memastikan _array_ gabungannya tetap terurut.

![Gambar 5.5: Langkah 4: Kumpulan _array_ dengan panjang satu yang masing-masing telah terurut.](/images/pkd/gambar_5_5.png)

* 





- Gambar 5.5: Langkah 4: Kumpulan _array_ dengan panjang satu yang masing-masing telah terurut.*

![Gambar 5.6: Langkah 5: Gabungkan 2 _array_ yang bersebelahan. Pastikan _array_ gabungan tetap terurut.](/images/pkd/gambar_5_6.png)

*





- Gambar 5.6: Langkah 5: Gabungkan 2 _array_ yang bersebelahan. Pastikan _array_ gabungan tetap terurut.*

![Gambar 5.7: Langkah 6: Gabungkan lagi 2 _array_ yang bersebelahan. Pastikan _array_ gabungan tetap terurut.](/images/pkd/gambar_5_7.png)

*





- Gambar 5.7: Langkah 6: Gabungkan lagi 2 _array_ yang bersebelahan. Pastikan _array_ gabungan tetap terurut.*

![Gambar 5.8: Langkah 7: Gabungkan lagi dan akhirnya didapatkan _array_ awal yang telah terurut.](/images/pkd/gambar_5_8.png)

*









- Gambar 5.8: Langkah 7: Gabungkan lagi dan akhirnya didapatkan _array_ awal yang telah terurut.*

## **Menggabungkan Dua** **_Array_ yang Terurut** 

Bagaimana cara menggabungkan dua _array_ yang telah terurut menjadi sebuah _array_ yang terurut? 

**Observasi** : elemen terkecil (terkiri) dari _array_ gabungan pasti merupakan salah satu dari elemen terkecil (terkiri) di antara kedua _array_ . Dengan kata lain, kita selalu mengambil nilai terkecil dari kedua _array_ yang belum dimasukkan ke _array_ gabungan sebagai elemen selanjutnya di _array_ gabungan.

![Gambar 5.9: Diberikan 2 buah _array_ yang sudah terurut, kita ingin menggabungkannya menjadi satu _array_ yang terurut.](/images/pkd/gambar_5_9.png)

* 


- Gambar 5.9: Diberikan 2 buah _array_ yang sudah terurut, kita ingin menggabungkannya menjadi satu _array_ yang terurut.*

Sebagai contoh, diberikan 2 buah _array_ terurut [2 _,_ 5 _,_ 6 _,_ 7] dan [1 _,_ 3 _,_ 8 _,_ 9]. Untuk menggabungkan keduanya, kita akan membandingkan elemen terkecil yang belum dipilih dari masing-masing _array_ dan memilih yang terkecil. Gambar 5.10 hingga Gambar 5.17 mengilustrasikan proses penggabungan dari awal sampai akhir.

![Gambar 5.10: Langkah 1: Bandingkan 1 dan 2. Karena 1 _≤_ 2, kita ambil 1 sebagai elemen pertama di _array_ gabungan.](/images/pkd/gambar_5_10.png)

* 





- Gambar 5.10: Langkah 1: Bandingkan 1 dan 2. Karena 1 _≤_ 2, kita ambil 1 sebagai elemen pertama di _array_ gabungan.*

Ulangi hal serupa sampai salah satu atau kedua _array_ habis.

![Gambar 5.11: Langkah 2: Bandingkan 2 dengan 3. Ambil 2 sebagai elemen selanjutnya karena 2 _≤_ 3](/images/pkd/gambar_5_11.png)

* 





- Gambar 5.11: Langkah 2: Bandingkan 2 dengan 3. Ambil 2 sebagai elemen selanjutnya karena 2 _≤_ 3*

![Gambar 5.12: Langkah 3: Bandingkan 5 dengan 3. Ambil 3 sebagai elemen selanjutnya karena 3 _≤_ 5](/images/pkd/gambar_5_12.png)

*





- Gambar 5.12: Langkah 3: Bandingkan 5 dengan 3. Ambil 3 sebagai elemen selanjutnya karena 3 _≤_ 5*

![Gambar 5.13: Langkah 4: Bandingkan 5 dengan 8. Ambil 5 sebagai elemen selanjutnya karena 5 _≤_ 8](/images/pkd/gambar_5_13.png)

*





- Gambar 5.13: Langkah 4: Bandingkan 5 dengan 8. Ambil 5 sebagai elemen selanjutnya karena 5 _≤_ 8*
_Studi Kasus 1: Merge Sort_

![Gambar 5.14: Langkah 5: Bandingkan 6 dengan 8. Ambil 6 sebagai elemen selanjutnya karena 6 _≤_ 8](/images/pkd/gambar_5_14.png)

* 









- Gambar 5.14: Langkah 5: Bandingkan 6 dengan 8. Ambil 6 sebagai elemen selanjutnya karena 6 _≤_ 8*

![Gambar 5.15: Langkah 6: Bandingkan 7 dengan 8. Ambil 7 sebagai elemen selanjutnya karena 7 _≤_ 8](/images/pkd/gambar_5_15.png)

*





- Gambar 5.15: Langkah 6: Bandingkan 7 dengan 8. Ambil 7 sebagai elemen selanjutnya karena 7 _≤_ 8*

![Gambar 5.16: Langkah 7: Ketika salah satu _array_ telah habis, _array_ yang masih bersisa tinggal ditempelkan di akhir _array_ gabungan.](/images/pkd/gambar_5_16.png)

*





Gambar 5.16: Langkah 7: Ketika salah satu _array_ telah habis, _array_ yang masih bersisa tinggal ditempelkan di akhir _array_ gabungan.*

![Gambar 5.17: Proses penggabungan telah selesai. _Array_ telah terurut.](/images/pkd/gambar_5_17.png)

*





Gambar 5.17: Proses penggabungan telah selesai. _Array_ telah terurut.*

Berapa kompleksitas proses ini? Misalkan kedua _array_ terurut yang akan digabung adalah _A_ dan _B_ . Pada setiap langkah, salah satu elemen dari _A_ atau _B_ dipindahkan ke dalam _array_ gabungan. Total terdapat _|A|_ + _|B|_ elemen yang dipindahkan, sehingga kompleksitasnya _O_ ( _|A|_ + _|B|_ ). 

## **Implementasi** **_Merge Sort_** 

Algoritma 21 adalah implementasi dari prosedur utama _merge sort_ . Prosedur ini akan mengurutkan _array_ dari indeks _left_ hingga _right_ . Prosedur ini secara rekursif akan melakukan proses _divide_ . Jika kita memiliki array dengan panjang _N_ , maka awalnya kita akan memanggil MERGESORT( _arr,_ 1 _, N_ ). 

Perhatikan bahwa prosedur MERGESORT pada Algoritma 21 memanggil prosedur MERGE. Prosedur ini akan menggabungkan dua _array_ yang terurut. Namun secara implementasinya, kita hanya menggunakan satu buah _array_ saja. kedua _subarray_ kita bedakan 
**Algoritma 21** Algoritma _merge sort_ . 

- 1: **procedure** MERGESORT( _arr, left, right_ ) 

- 2: **if** _le ft_ = _right_ **then** 3: **return** _▷_ Tinggal 1 elemen, sudah pasti terurut 4: **else** 5: _mid ←_ ( _le ft_ + _right_ ) **div** 2 6: MERGESORT( _arr, left, mid_ ) 7: MERGESORT( _arr, mid_ + 1 _, right_ ) 8: MERGE( _arr, le ft, mid, mid_ + 1 _, right_ ) 9: **end if** 

- 10: **end procedure** 

berdasarkan indeksnya, yang mana _array_ pertama memiliki indeks _arr_ [ _aLe ft..aRight_ ] sementara _array_ kedua memiliki indeks _arr_ [ _bLeft..bRight_ ]. Prosedur ini akan membuat _array arr_ [ _aLeft..bRight_ ] menjadi terurut. Prosedur ini dapat dilihat pada Algoritma 22. 

### **Analisis Algoritma** **_Merge Sort_** 

Misalkan _N_ adalah ukuran dari _array_ . Dengan proses membagi _array_ menjadi dua _array_ sama besar secara terus-menerus, banyak kedalaman rekursif dari _merge sort_ adalah _O_ (log _N_ ). Untuk setiap kedalaman, dilakukan _divide_ dan _combine_ . 

Proses _divide_ dan _conquer_ bekerja dalam _O_ (1). Sedangkan proses _combine_ melakukan operasi sebanyak elemen hasil penggabungan. Total elemen yang diproses di tiap kedalaman adalah _O_ ( _N_ ).

![Gambar 5.18: Visualisasi hasil pembagian di masing-masing kedalaman.](/images/pkd/gambar_5_18.png)

* 







Gambar 5.18: Visualisasi hasil pembagian di masing-masing kedalaman.*

- Pada kedalaman 1, proses _combine_ bekerja dalam _O_ (2 _× N/_ 2). Total _N_ elemen diproses. 

- Pada kedalaman 2, proses _combine_ bekerja dalam _O_ (4 _× N/_ 4). Total _N_ elemen diproses. 

- Pada kedalaman 3, proses _combine_ bekerja dalam _O_ (8 _× N/_ 8). Total _N_ elemen diproses. 

- ... dan seterusnya 

Dengan _O_ (log _N_ ) menyatakan banyaknya kedalaman dan dibutuhkan operasi sebanyak _O_ ( _N_ ) pada tiap kedalaman, total kompleksitas dari _merge sort_ adalah _O_ ( _N_ log _N_ ). 

Bisa dibandingkan bahwa algoritma pengurutan menggunakan _merge sort_ jauh lebih cepat dari algoritma pengurutan $\mathcal{O}(N^2)$ seperti _bubble sort_ . Karena itu, _merge sort_ 
_Studi Kasus 1: Merge Sort_ 

**Algoritma 22** Algoritma untuk menggabungkan 2 _array_ yang terurut. 1: **procedure** MERGE( _arr, aLeft, aRight, bLeft, bRight_ ) 2: _size ← bRight − aLe ft_ + 1 _▷_ Hitung banyaknya elemen hasil gabungan 3: _temp ←_ **new integer** [ _size_ ] _▷_ Buat _array_ sementara 4: _tIndex ←_ 0 5: _aIndex ← aLe ft_ 6: _bIndex ← bLe ft_ 7: _▷_ Selama kedua _subarray_ masih ada isinya, ambil yang terkecil dan isi ke _temp_ 8: **while** ( _aIndex ≤ aRight_ ) _∧_ ( _bIndex ≤ bRight_ ) **do** 9: **if** _arr_ [ _aIndex_ ] _≤ arr_ [ _bIndex_ ] **then** 10: _temp_ [ _tIndex_ ] _← arr_ [ _aIndex_ ] 11: _aIndex ← aIndex_ + 1 12: **else** 13: _temp_ [ _tIndex_ ] _← arr_ [ _bIndex_ ] 14: _bIndex ← bIndex_ + 1 15: **end if** 16: _tIndex ← tIndex_ + 1 17: **end while** 18: _▷_ Masukkan _subarray_ yang masih bersisa ke _temp_ 19: _▷_ Hanya salah satu dari kedua while ini yang akan dieksekusi 20: **while** ( _aIndex ≤ aRight_ ) **do** 21: _temp_ [ _tIndex_ ] _← arr_ [ _aIndex_ ] 22: _aIndex ← aIndex_ + 1 23: _tIndex ← tIndex_ + 1 24: **end while** 25: **while** ( _bIndex ≤ bRight_ ) **do** 26: _temp_ [ _tIndex_ ] _← arr_ [ _bIndex_ ] 27: _bIndex ← bIndex_ + 1 28: _tIndex ← tIndex_ + 1 29: **end while** 30: _▷_ Salin isi _array temp_ ke _arr_ 31: **for** _i ←_ 0 _, size −_ 1 **do** 32: _arr_ [ _aLe ft_ + _i_ ] _← temp_ [ _i_ ] 33: **end for** 34: **end procedure** _▷_ Selesai, kini _arr_ [ _aLeft..bRight_ ] telah terurut 
mampu mengurutkan _array_ dengan ratusan ribu elemen dalam waktu singkat. 

_Merge sort_ memiliki sifat **_stable_** . Artinya jika ada dua elemen _a_ 1 dan _a_ 2 yang bernilai sama ( _a_ 1 = _a_ 2) dan pada awalnya _a_ 1 terletak sebelum _a_ 2, maka setelah diurutkan dijamin _a_ 1 akan tetap terletak sebelum _a_ 2. 

## **Studi Kasus 2:** **_Quicksort_** 

Terdapat algoritma pengurutan selain _merge sort_ yang memiliki kompleksitas _O_ ( _N_ log _N_ ), salah satunya adalah **_quicksort_** . _Quicksort_ menggunakan prinsip _divide and conquer_ dalam pengurutannya. Tahapan dari _quicksort_ adalah sebagai berikut: 

1. _Divide_ : pilih suatu elemen yang kita sebut _pivot_ , kemudian kita bagi _array_ menjadi dua sehingga salah satunya selalu _≤ pivot_ dan yang sisanya selalu _> pivot_ . Kemudian, lakukan _quicksort_ pada masing-masing subarray tersebut. 

2. _Conquer_ : ketika _array_ hanya memiliki satu elemen, _array_ tersebut sudah terurut. 

3. _Combine_ : gabungkan _subarray_ dengan menempelkan hasil _quicksort_ bagian kiri dan kanan. 

Kita ingin mengurutkan _array_ [5 _,_ 2 _,_ 7 _,_ 6 _,_ 1 _,_ 8 _,_ 9 _,_ 3] secara menaik. Pilih salah satu elemen, misalnya 5. Kita sebut elemen ini sebagai **_pivot_** (pijakan). 

Kemudian pindahkan seluruh elemen yang lebih kecil sama dengan _pivot_ ( _≤_ 5) ke sebelah kiri dari _pivot_ , dan seluruh elemen yang lebih besar dari _pivot_ ( _>_ 5) ke sebelah kanan dari _pivot_ . Urutan elemen-elemen di satu bagian (sebelah kiri _pivot_ atau kanan _pivot_ ) setelah pemindahan tidaklah penting (boleh acak). Gambar 5.20 merupakan contoh hasil dari proses ini. 

5 2 7 6 1 8 9

![Gambar 5.19: Awal mula _array_ .](/images/pkd/gambar_5_19.png)

* 
Gambar 5.19: Awal mula _array_ .*

![Gambar 5.20: Hasil _array_ setelah proses _divide_ dengan _pivot_ 5. Semua elemen yang berada di sisi kiri memiliki nilai _≤_ 5, sementara elemen pada sisi kanan memiliki nilai > 5.](/images/pkd/gambar_5_20.png)

*





- Gambar 5.20: Hasil _array_ setelah proses _divide_ dengan _pivot_ 5. Semua elemen yang berada di sisi kiri memiliki nilai _≤_ 5, sementara elemen pada sisi kanan memiliki nilai > 5.*

Setelah didapatkan kedua _array_ tersebut, lakukan _quicksort_ serupa untuk bagian kiri dan kanan secara rekursif. _Base case_ dari rekursi ini adalah ketika _array_ yang hendak diurutkan hanya memiliki satu elemen. Dengan langkah tersebut, suatu ketika seluruh array akan menjadi terurut. 

## **Partisi** **_Quicksort_** 

Bagian utama dari _quicksort_ adalah proses partisi (bagian _divide_ ). Sebelum melakukan partisi, pilih satu elemen yang akan dijadikan _pivot_ . Kemudian, lakukan partisi supaya 
_Studi Kasus 2: Quicksort_ 

seluruh elemen yang _≤ pivot_ berada di sebelah kiri dari _pivot_ , dan yang _> pivot_ di sebelah kanannya. Pemilihan elemen _pivot_ dapat dilakukan secara bebas. Bahkan pemilihan _pivot_ dengan cara tertentu dapat mempengaruhi performa algoritma _quicksort_ . Pilihan yang cukup sering dipakai adalah menggunakan elemen di tengah _array_ sebagai _pivot_ . 

Setelah elemen _pivot_ ditentukan, bagaimana cara mempartisi _array_ ? Kita bisa saja menggunakan sebuah perulangan sebanyak _O_ ( _N_ ) dan menampung hasil partisi di suatu _array_ sementara, kemudian menempatkan kembali hasil partisi ke _array_ sebenarnya. Namun cara ini agak merepotkan karena kita perlu membuat _array_ sementara dan memindahkan isi dari _array_ . 

### **Partisi Hoare** 

Ada beberapa algoritma untuk melakukan partisi secara _in place_ atau tanpa _array_ sementara. Kita akan membahas salah satu algoritma partisi yaitu algoritma partisi **Hoare** . Cara kerja algoritma Hoare adalah sebagai berikut: 

1. Pilih sebuah _pivot_ . 

2. Siapkan dua variabel penunjuk, _kiri_ dan _kanan_ dengan masing-masing variabel menunjuk ujung kiri dan ujung kanan dari _array_ . 

3. Gerakkan variabel _kiri_ ke arah kanan, sampai elemen yang ditunjuk _> pivot_ . 

4. Gerakkan variabel _kanan_ ke arah kiri, sampai elemen yang ditunjuk _≤ pivot_ . 

5. Jika _kiri ≤ kanan_ , tukar elemen yang ditunjuk _kiri_ dan _kanan_ , kemudian gerakkan _kiri_ ke kanan satu langkah dan _kanan_ ke kiri satu langkah. 

6. Jika _kiri ≤ kanan_ , maka kembali ke tahap 3. Jika tidak, selesai. 

Mari kita terapkan algoritma tersebut. Asumsikan kita akan melakukan partisi pada suatu _array_ [2 _,_ 5 _,_ 7 _,_ 4 _,_ 6 _,_ 1 _,_ 3 _,_ 8 _,_ 9]. Misalkan kita memilih _pivot_ = 5. Simak Gambar 5.21 hingga Gambar 5.30 yang mengilustrasikan algoritma Hoare dari awal hingga akhir.

![Gambar 5.21: Langkah 1: Kita mulai dengan membuat dua variabel penunjuk, yaitu _kiri_ dan _kanan_ dengan masing-masing variabel menunjuk ujung kiri dan ujung kanan dari _array_ .](/images/pkd/gambar_5_21.png)

* 





- Gambar 5.21: Langkah 1: Kita mulai dengan membuat dua variabel penunjuk, yaitu _kiri_ dan _kanan_ dengan masing-masing variabel menunjuk ujung kiri dan ujung kanan dari _array_ .*

![Gambar 5.22: Gerakkan variabel _kiri_ ke arah kanan, sampai elemen yang ditunjuk _> pivot_ .](/images/pkd/gambar_5_22.png)

*





Gambar 5.22: Gerakkan variabel _kiri_ ke arah kanan, sampai elemen yang ditunjuk _> pivot_ .*

![Gambar 5.23: Gerakkan variabel _kanan_ ke arah kiri, sampai elemen yang ditunjuk _≤ pivot_ .](/images/pkd/gambar_5_23.png)

*


Gambar 5.23: Gerakkan variabel _kanan_ ke arah kiri, sampai elemen yang ditunjuk _≤ pivot_ .*

![Gambar 5.24: Karena _kiri ≤ kanan_ , tukar elemen yang ditunjuk _kiri_ dan _kanan_ , lalu gerakkan _kiri_ ke kanan satu langkah serta _kanan_ ke kiri satu langkah.](/images/pkd/gambar_5_24.png)

*





- Gambar 5.24: Karena _kiri ≤ kanan_ , tukar elemen yang ditunjuk _kiri_ dan _kanan_ , lalu gerakkan _kiri_ ke kanan satu langkah serta _kanan_ ke kiri satu langkah.*

![Gambar 5.25: Karena _kiri ≤ kanan_ , artinya partisi belum selesai.](/images/pkd/gambar_5_25.png)

*





Gambar 5.25: Karena _kiri ≤ kanan_ , artinya partisi belum selesai.*

![Gambar 5.26: Gerakkan kembali variabel _kiri_ ke arah kanan, sampai elemen yang ditunjuk _> pivot_ .](/images/pkd/gambar_5_26.png)

*





- Gambar 5.26: Gerakkan kembali variabel _kiri_ ke arah kanan, sampai elemen yang ditunjuk _> pivot_ .*

![Gambar 5.27: Gerakkan variabel _kanan_ . Kebetulan, elemen yang ditunjuk sudah _≤ pivot_ .](/images/pkd/gambar_5_27.png)

*





- Gambar 5.27: Gerakkan variabel _kanan_ . Kebetulan, elemen yang ditunjuk sudah _≤ pivot_ .*

![Gambar 5.28: Karena _kiri ≤ kanan_ , tukar dan gerakkan variabel _kiri_ dan _kanan_ satu langkah.](/images/pkd/gambar_5_28.png)

*





- Gambar 5.28: Karena _kiri ≤ kanan_ , tukar dan gerakkan variabel _kiri_ dan _kanan_ satu langkah.*
_Studi Kasus 2: Quicksort_

![Gambar 5.29: Kini sudah tidak _kiri ≤ kanan_ , artinya partisi selesai.](/images/pkd/gambar_5_29.png)

* 





Gambar 5.29: Kini sudah tidak _kiri ≤ kanan_ , artinya partisi selesai.*

![Gambar 5.30: Hasil akhir partisi. Perhatikan bahwa seluruh elemen yang _≤ pivot_ berada di kiri, dan sisanya di kanan.](/images/pkd/gambar_5_30.png)

*





Gambar 5.30: Hasil akhir partisi. Perhatikan bahwa seluruh elemen yang _≤ pivot_ berada di kiri, dan sisanya di kanan.*

### **Implementasi Partisi Hoare** 

Implementasi partisi Hoare terdapat di Algoritma 23. 

**Algoritma 23** Implementasi partisi Hoare. 1: **procedure** PARTITION( _arr, left, right, pivot_ ) 2: _pLeft ← le ft_ 3: _pRight ← right_ 4: **while** _pLe ft ≤ pRight_ **do** 5: **while** _arr_ [ _pLe ft_ ] _≤ pivot_ **do** 6: _pLe ft ← pLe ft_ + 1 7: **end while** 8: **while** _arr_ [ _pRight_ ] _> pivot_ **do** 9: _pRight ← pRight −_ 1 10: **end while** 11: **if** _pLe ft ≤ pRight_ **then** 12: SWAP( _arr_ [ _pLe ft_ ] _, arr_ [ _pRight_ ]) 13: _pLe ft ← pLe ft_ + 1 14: _pRight ← pRight −_ 1 15: **end if** 16: **end while** 17: **end procedure** 

### **Analisis Algoritma Partisi Hoare** 

Terdapat dua variabel penunjuk, yang setiap langkahnya selalu bergerak ke satu arah tanpa pernah mundur. Algoritma berhenti ketika variabel _kiri_ dan _kanan_ bertemu. Artinya, setiap elemen _array_ dikunjungi tepat satu kali. Kompleksitasnya adalah _O_ ( _N_ ). 
## **Implementasi Quicksort** 

Setelah kita mengimplementasikan algoritma partisi, mengintegrasikannya ke _quicksort_ cukup mudah. Implementasinya terdapat di Algoritma 24. 

**Algoritma 24** Implementasi _quicksort_ . 1: **procedure** QUICKSORT( _arr, left, right_ ) 2: **if** _le ft ≥ right_ **then** 3: **return** _▷_ Tidak ada elemen yang perlu diurutkan 4: **else** 5: _pivot ← arr_ [( _le ft_ + _right_ ) **div** 2] 6: _pLe ft ← le ft_ 7: _pRight ← right_ 8: **while** _pLe ft ≤ pRight_ **do** 9: **while** _arr_ [ _pLeft_ ] _≤ pivot_ **do** 10: _pLe ft ← pLeft_ + 1 11: **end while** 12: **while** _arr_ [ _pRight_ ] _> pivot_ **do** 13: _pRight ← pRight −_ 1 14: **end while** 15: **if** _pLe ft ≤ pRight_ **then** 16: SWAP( _arr_ [ _pLeft_ ] _, arr_ [ _pRight_ ]) 17: _pLe ft ← pLeft_ + 1 18: _pRight ← pRight −_ 1 19: **end if** 20: **end while** 21: _▷_ Sampai saat ini, dipastikan _pRight < pLeft_ 22: QUICKSORT( _le ft, pRight_ ) 23: QUICKSORT( _pLeft, right_ ) 24: **end if** 25: **end procedure** 

### **Analisis Algoritma Quicksort** 

Pada setiap kedalaman rekursi, _array_ hasil partisi belum tentu memiliki ukuran yang sama. Hasil partisi bergantung pada nilai _pivot_ yang kita pilih. Karena hal ini, kita dapat menganalisis kompleksitas _quicksort_ dalam 3 kasus: 

### **Kasus Terbaik** 

Pembelahan menjadi dua _subarray_ sama besar menjamin kedalaman rekursif **sedangkal mungkin** . Sehingga untuk kasus terbaik, jalannya algoritma menjadi seperti _merge sort_ dan bekerja dalam _O_ ( _N_ log _N_ ). 
_Studi Kasus 2: Quicksort_

![Gambar 5.31: Contoh hasil partisi untuk kasus terbaik.](/images/pkd/gambar_5_31.png)

* 







Gambar 5.31: Contoh hasil partisi untuk kasus terbaik.*

### **Kasus Rata-Rata** 

Pada kebanyakan kasus, ukuran hasil partisi berbeda-beda. Secara rata-rata kompleksitasnya masih dapat dianggap _O_ ( _N_ log _N_ ).$^{10}$

![Gambar 5.32: Contoh hasil partisi untuk kasus rata-rata.](/images/pkd/gambar_5_32.png)

* 



Gambar 5.32: Contoh hasil partisi untuk kasus rata-rata.*

### **Kasus Terburuk** 

Kasus paling buruk: ukuran hasil partisi sangat timpang. Hal ini terjadi ketika partisi membagi _array_ berukuran _N_ menjadi dua _subarray_ yang masing-masing berukuran _N −_ 1 dan 1. Dalam kasus ini, kedalaman rekursif menjadi mendekati _N_ yang mengakibatkan kompleksitas total _quicksort_ menjadi $\mathcal{O}(N^2)$.

![Gambar 5.33: Contoh hasil partisi untuk kasus terburuk.](/images/pkd/gambar_5_33.png)

* 



Gambar 5.33: Contoh hasil partisi untuk kasus terburuk.*

Namun tidak perlu khawatir karena dalam kondisi normal, peluang terjadinya kasus 
terburuk sangat kecil. Artinya, pada sebagian besar kasus, _quicksort_ berjalan dengan sangat cepat. 

## **Pemilihan Pivot** 

Terdapat beberapa strategi pemilihan _pivot_ untuk mencegah hasil partisi yang terlalu timpang: 

- Pilih salah satu elemen secara acak, ketimbang selalu memilih elemen di tengah. 

- Pilih median dari elemen paling depan, tengah, dan paling belakang. 

_Quicksort_ memiliki sifat **tidak** _stable_ . Artinya jika dua elemen _a_ 1 dan _a_ 2 memenuhi: 

- memiliki yang nilai sama, dan 

- sebelum diurutkan _a_ 1 terletak sebelum _a_ 2, 

maka setelah diurutkan, **tidak** dijamin _a_ 1 akan tetap terletak sebelum _a_ 2. 

## **Studi Kasus 3: Mencari Nilai Terbesar** 

Perhatikan contoh soal Nilai Terbesar berikut. 

Contoh Soal 5.1: Nilai Terbesar 

Diberikan sebuah _array A_ yang memiliki _N_ bilangan, carilah nilai terbesar yang ada pada _A_ ! 

Masalah ini dapat diselesaikan dengan mudah menggunakan perulangan biasa. Namun, sekarang mari kita coba selesaikan dengan _divide and conquer_ . 

Pertama kita definisikan tahap-tahapnya: 

- _Divide_ : jika _array_ berukuran besar (lebih dari satu elemen), bagi menjadi dua _subarray_ . Kemudian, lakukan pencarian secara rekursif pada masing-masing _subarray_ tersebut. 

- _Conquer_ : ketika _array_ hanya berisi satu elemen, nilai terbesarnya pasti adalah elemen tersebut. 

- _Combine_ : nilai terbesar dari _array_ adalah maksimum dari nilai terbesar di _subarray_ pertama dan nilai terbesar di _subarray_ kedua. 

### **Implementasi Pencarian Nilai Terbesar** 

Ide pencarian nilai terbesar secara _divide and conquer_ terdapat di Algoritma 25. 
_Studi Kasus 3: Mencari Nilai Terbesar_ 

**Algoritma 25** Pencarian nilai terbesar secara _divide and conquer_ . 

- 1: **function** FINDMAX( _arr, le ft, right_ ) 2: **if** _left_ = _right_ **then** 3: **return** _arr_ [ _le ft_ ] 4: **else** 5: _mid ←_ ( _le ft_ + _right_ ) div 2 6: _le ftMax ←_ FINDMAX( _arr, left, mid_ ) 7: _rightMax ←_ FINDMAX( _arr, mid_ + 1 _, right_ ) 8: **return** max( _le ftMax, rightMax_ ) 9: **end if** 

- 10: **end function** 

### **Analisis Algoritma Mencari Nilai Terbesar**

![Gambar 5.34: Pembagian dan kompleksitas untuk menyelesaikan tiap _subarray_ .](/images/pkd/gambar_5_34.png)

* 





Gambar 5.34: Pembagian dan kompleksitas untuk menyelesaikan tiap _subarray_ .*

Setiap operasi _divide_ , _conquer_ , dan _combine_ bekerja dalam _O_ (1). Pada tiap kedalaman, kompleksitas yang dibutuhkan adalah sebanyak _subarray_ pada kedalaman tersebut. Kedalaman ke- _i_ (dimulai dari 1) memiliki banyak _subarray_ sebanyak $2^{i-1}$ . Sehingga kedalaman ke-1 memiliki $2^{0}$ = 1 _subarray_ , kedalaman ke-2 memiliki $2^{1}$ = 2 _subarray_ , kedalaman ke-3 memiliki $2^{2}$ = 4 _subarray_ , dan seterusnya. 

Maka operasi _conquer_ dilaksanakan sebanyak 1 + 2 + 4 + 8 + _..._ + $2^{L_}$ kali, dengan _L_ adalah banyak kedalaman rekursif dari pembagian _array_ , yaitu _L_ = log _N_ . Dengan $2^{L_}$ _≈ N_ , keseluruhan total operasi adalah 1 + 2 + 4 + 8 + _..._ + $2^{L_}$ = $2^{L_+1}$ _−_ 1 = 2 _N_ operasi. Kompleksitas akhirnya menjadi _O_ ( _N_ ). 

Ternyata, strategi ini tidak lebih baik dari mencari nilai maksimum satu per satu menggunakan perulangan. Kesimpulannya, _divide and conquer_ **tidak selalu** dapat mengurangi kompleksitas solusi naif.
