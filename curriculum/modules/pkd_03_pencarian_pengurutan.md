# PKD Bab 3: Pencarian dan Pengurutan (Search & Sort)

> **Sumber Resmi Materi Teori:** Buku *Pemrograman Kompetitif Dasar* (PKD) - Ikatan Alumni Tim Olimpiade Komputer Indonesia (IA-TOKI).  
> Jalur: **OSN Informatika (Buku PKD & C++)**

---

Pencarian dan pengurutan merupakan hal sederhana dan sering digunakan dalam pemrograman. Terdapat berbagai macam cara untuk melakukan pencarian maupun pengurutan. Membahas beberapa cara tersebut dapat memberikan gambaran bagaimana sebuah persoalan diselesaikan dengan berbagai algoritma. 

## **Pencarian** 

Contoh Soal 3.1: Sepatu untuk Bebek 

Kwek, salah satu bebek Pak Dengklek akan segera merayakan ulang tahunnya. Pak Dengklek akan memberikan Kwek hadiah ulang tahun berupa sepatu. Terdapat _N_ sepatu di toko. Sepatu ke- _i_ memiliki ukuran sebesar _hi_ . Pak Dengklek tahu bahwa ukuran kaki Kwek adalah sebuah bilangan bulat _X_ . Karena _N_ bisa jadi sangat besar, Pak Dengklek meminta bantuan kalian untuk mencari sepatu keberapa yang cocok dengan ukuran kaki Kwek. Bantulah dia! 

#### **Batasan** 

- 1 _≤ N ≤_ 100 _._ 000 

- 1 _≤ X ≤_ 100 _._ 000 

- 1 _≤ hi ≤_ 100 _._ 000, untuk 1 _≤ i ≤ N_ 

Kita dihadapkan pada persoalan pencarian: diberikan _N_ angka. Cari apakah _X_ ada di antara angka-angka tersebut. Jika ditemukan, cetak di urutan keberapa angka tersebut berada. 

## **_Sequential Search_** 

Salah satu ide yang muncul adalah dengan melakukan pengecekan kepada seluruh elemen yang ada. Dengan kata lain, kita akan melakukan: 

- Periksa satu per satu dari sepatu pertama, kedua, ketiga, dan seterusnya. 

- Jika ditemukan, langsung laporkan. 

- Jika sampai akhir belum juga ditemukan, artinya angka yang dicari tidak ada pada daftar. 

Implementasi ide tersebut dapat dilihat di Algoritma 10. 

Algoritma pencarian dengan membandingkan elemen satu per satu semacam ini disebut dengan **_sequential search_** atau **_linear search_** . Jika ada _N_ elemen pada daftar yang perlu dicari, maka paling banyak diperlukan _N_ operasi perbandingan. Dalam kompleksitas waktu, performa algoritma _sequential search_ bisa dinyatakan dalam _O_ ( _N_ ). 

## **_Binary Search_** 

Apakah ada algoritma pencarian yang lebih baik? Misalkan Anda diberikan Kamus Besar Bahasa Indonesia (KBBI) yang mengandung 90.000 kata. Anda kemudian ingin 
#### **Algoritma 10** Contoh Kode Pencarian Sederhana. 





mencari definisi suatu kata pada KBBI. Dengan _sequential search_ perlu dilakukan paling banyak 90.000 operasi. Apakah kita sebagai manusia melakukan perbandingan sampai 90.000 kata? 

Ternyata, kita tidak perlu mencari kata satu per satu, halaman demi halaman, sampai 90.000 kata. Bahkan, kita dapat mencari arti suatu kata cukup dalam beberapa perbandingan, yang jauh lebih sedikit dari 90.000. Bagaimana hal ini bisa terjadi? 

#### **Sifat Khusus: Terurut** 

KBBI memiliki sebuah sifat khusus, yaitu **terurut berdasarkan abjad** . Dengan sifat ini, kita bisa membuka halaman tengah dari KBBI, lalu periksa apakah kata yang kita cari ada pada halaman tersebut. 

Misalkan kata yang kita cari berawalan ’W’. Jika halaman tengah hanya menunjukkan daftar kata dengan awalan ’G’. Jelas bahwa kata yang kita cari tidak mungkin berada di **separuh pertama** kamus. Ulangi hal serupa dengan separuh belakang kamus, buka bagian tengahnya dan bandingkan. Dengan cara ini, setiap perbandingan akan mengeliminasi separuh rentang pencarian. Pencarian seperti ini disebut dengan **_binary search_** . 

#### **Analisis** **_Binary Search_** 

Misalkan terdapat sebuah daftar berisi _N_ elemen, dan kita perlu mencari salah satu elemen. Banyaknya operasi maksimal yang dibutuhkan sampai suatu elemen bisa dipastikan keberadaannya sama dengan panjang dari barisan $[N, \frac{N}{2}, \frac{N}{4}, \frac{N}{8}, \dots, 2, 1]$ yakni sebesar _⌈_ log2 _N⌉_ , sehingga kompleksitasnya _O_ (log _N_ ). 

Perhatikan Tabel 3.1 untuk membandingkan banyaknya operasi yang dibutuhkan untuk nilai _N_ tertentu. Seperti yang terlihat, _binary search_ jauh lebih cepat dari _linear search_ . Bahkan untuk _N_ = $10^{6}$ , _binary search_ hanya membutuhkan maksimal 20 operasi. 
Tabel 3.1: Perbandingan _sequential search_ dan _binary search_ . 

|N|_Sequential_|_Binary_|
|---|---|---|
|50|50|6|
|100|100|7|
|150|150|8|
|200|200|8|
|250|250|8|
|300|300|9|



#### **Implementasi** **_Binary Search_** 

Terdapat bermacam cara implementasi _binary search_ . Salah satunya seperti yang dicontohkan pada Algoritma 11. Pada algoritma ini, kita akan mencari _X_ pada _array h_ . Tentu kita asumsikan bahwa _h_ sudah terurut. 

**Algoritma 11** Algoritma _binary search_ . 

- 1: **procedure** BINARYSEARCH( _h_ , _X_ ) 

- 2: _hasil ←_ 0 

_▷_ Artinya belum ditemukan 

3: _kiri ←_ 1 4: _kanan ← N_ 5: **while** (( _kiri ≤ kanan_ ) _∧_ ( _hasil_ = 0)) **do** 6: _tengah ←_ ( _kiri_ + _kanan_ ) **div** 2 7: **if** ( _X < h_ [ _tengah_ ]) **then** 8: _kanan ← tengah −_ 1 9: **else if** ( _X > h_ [ _tengah_ ]) **then** 10: _kiri ← tengah_ + 1 11: **else** 12: _hasil ← tengah_ 13: **end if** 14: **end while** 15: **if** ( _hasil_ = 0) **then** 16: **print** "beri hadiah lain" 17: **else** 18: **print** _hasil_ 19: **end if** 20: **end procedure** 

Berikut adalah cara kerja dari Algoritma 11: 

- Variabel **kiri** dan **kanan** menyatakan bahwa rentang pencarian kita ada di antara [kiri, kanan]. Nilai _X mungkin_ ada di dalam sana. 

- Kita mengambil nilai tengah dari kiri dan kanan, lalu periksa apakah X sama dengan h[tengah]. 

- Jika ternyata _X_ kurang dari h[tengah], artinya _X_ tidak mungkin berada pada rentang [tengah, kanan]. 

- Dengan demikian, rentang pencarian kita yang baru adalah [kiri, tengah-1]. 
- Hal yang serupa juga terjadi ketika _X_ lebih dari h[tengah], rentang pencarian kita menjadi [tengah+1, kanan]. 

- Tentu saja jika X sama dengan h[tengah], catat posisinya dan pencarian berakhir. 

- Untuk kasus X tidak ditemukan, pencarian akan terus dilakukan sampai **kiri** _>_ **kanan** , yang artinya rentang pencarian **sudah habis** . 

#### **Ilustrasi Eksekusi** **_Binary Search_** 

Sebagai contoh, misalkan Anda ingin mencari angka 3 dari suatu _array_ [1 _,_ 1 _,_ 3 _,_ 5 _,_ 5 _,_ 6 _,_ 7]. Gambar 3.1 sampai Gambar 3.6 mengilustrasikan proses _binary search_ dari awal sampai akhir.

![Gambar 3.1: Tahap 1: Mulai dengan menginisiasi variabel _kiri_ dan _kanan_ pada kedua ujung _array_ .](/images/pkd/gambar_3_1.png)

* 





- Gambar 3.1: Tahap 1: Mulai dengan menginisiasi variabel _kiri_ dan _kanan_ pada kedua ujung _array_ .*

![Gambar 3.2: Tahap 2: Temukan indeks _tengah_ yaitu nilai tengah dari _kiri_ dan _kanan_ . Kemudian lakukan perbandingan nilai _tengah_ dengan nilai yang ingin dicari.](/images/pkd/gambar_3_2.png)

*





Gambar 3.2: Tahap 2: Temukan indeks _tengah_ yaitu nilai tengah dari _kiri_ dan _kanan_ . Kemudian lakukan perbandingan nilai _tengah_ dengan nilai yang ingin dicari.*

![Gambar 3.3: Tahap 3: Karena 5 _>_ 3, maka geser _kanan_ menjadi _tengah −_ 1.](/images/pkd/gambar_3_3.png)

*





Gambar 3.3: Tahap 3: Karena 5 _>_ 3, maka geser _kanan_ menjadi _tengah −_ 1.*

![Gambar 3.4: Tahap 4: Temukan lagi indeks _tengah_ yaitu nilai tengah dari _kiri_ dan _kanan_ dan bandingkan nilainya dengan nilai yang dicari.](/images/pkd/gambar_3_4.png)

*





Gambar 3.4: Tahap 4: Temukan lagi indeks _tengah_ yaitu nilai tengah dari _kiri_ dan _kanan_ dan bandingkan nilainya dengan nilai yang dicari.*

![Gambar 3.5: Tahap 5: Karena 1 _<_ 3, maka geser _kiri_ menjadi _tengah_ + 1.](/images/pkd/gambar_3_5.png)

*





Gambar 3.5: Tahap 5: Karena 1 _<_ 3, maka geser _kiri_ menjadi _tengah_ + 1.*
### 1 1 3 5 5 6 7 

kanan 

kiri

![Gambar 3.6: Tahap 6: Temukan lagi indeks _tengah_ yaitu nilai tengah dari _kiri_ dan _kanan_ dan bandingkan nilainya dengan nilai yang dicari. Ternyata nilai pada indeks _tengah_ adalah 3. Dengan demikian pencarian berhasil.](/images/pkd/gambar_3_6.png)

* 

- Gambar 3.6: Tahap 6: Temukan lagi indeks _tengah_ yaitu nilai tengah dari _kiri_ dan _kanan_ dan bandingkan nilainya dengan nilai yang dicari. Ternyata nilai pada indeks _tengah_ adalah 3. Dengan demikian pencarian berhasil.*

## **Rangkuman** 

Secara umum, kedua algoritma pencarian dapat dirangkumkan sebagai berikut. 

#### **_Sequential search_** 

- Data untuk pencarian tidak perlu terurut. 

- Kompleksitasnya _O_ ( _N_ ), dengan _N_ adalah ukuran data. 

- Baik diimplementasikan jika pencarian hanya dilakukan sesekali. 

#### **_Binary search_** 

- Data untuk pencarian harus terurut. 

- Kompleksitasnya _O_ (log _N_ ), dengan _N_ adalah ukuran data. 

- Baik diimplementasikan jika pencarian perlu dilakukan berkali-kali. 

Bagaimana jika kita memiliki data yang sangat banyak, tidak terurut, dan butuh pencarian yang efisien? Salah satu solusinya adalah dengan **mengurutkan** data tersebut, lalu mengaplikasikan _binary search_ untuk setiap pencarian. 

## **Pengurutan** 

Pengurutan sering digunakan dalam pemrograman untuk membantu membuat data lebih mudah diolah. Terdapat berbagai macam cara untuk melakukan pengurutan, masingmasing dengan keuntungan dan kekurangannya. 

Contoh Soal 3.2: Bebek Berbaris 

Sebelum masuk ke dalam kandang, para bebek akan berbaris terlebih dahulu. Seiring dengan berjalannya waktu, bebek-bebek tumbuh tinggi. Pertumbuhan ini berbedabeda; ada bebek yang lebih tinggi dari bebek lainnya. Terdapat _N_ ekor bebek, bebek ke- _i_ memiliki tinggi sebesar _hi_ . Perbedaan tinggi ini menyebabkan barisan terlihat kurang rapi, sehingga Pak Dengklek ingin bebek-bebek berbaris dari yang paling pendek ke paling tinggi. Bantulah para bebek untuk mengurutkan barisan mereka! 

#### **Batasan** 

- 1 _≤ N ≤_ 1 _._ 000 

- 1 _≤ hi ≤_ 100 _._ 000, untuk 1 _≤ i ≤ N_ 

Persoalan ini meminta kita melakukan pengurutan _N_ bilangan dengan rentang datanya 
antara 1 sampai 100 _._ 000. Terdapat sejumlah algoritma pengurutan, yang akan dibahas pada bagian berikutnya. 

## **_Bubble Sort_** 

Kita dapat melakukan _bubble sort_ dengan memproses setiap pasang elemen yang bersebelahan satu per satu. Mulai dari elemen pertama, cek apakah elemen sesudahnya (yaitu elemen kedua) lebih kecil. Bila ya, artinya elemen pertama ini harus terletak sesudah elemen kedua. Untuk itu, lakukan penukaran. Bila tidak, tidak perlu lakukan penukaran. Lanjut periksa elemen kedua, ketiga, dan seterusnya. Proses ini mengakibatkan elemen dengan nilai terbesar pasti digiring ke posisi terakhir seperti pada Gambar 3.7.

![Gambar 3.7: Ilustrasi penggiringan elemen terbesar ke posisi terakhir.](/images/pkd/gambar_3_7.png)

* 





Gambar 3.7: Ilustrasi penggiringan elemen terbesar ke posisi terakhir.*

Bila proses ini dilakukan lagi, maka elemen kedua terbesar akan terletak di posisi kedua dari terakhir. Kali ini pemeriksaan cukup dilakukan sampai 1 elemen sebelum posisi terakhir, sebab elemen terakhir sudah pasti tidak akan berubah posisi.

![Gambar 3.8: Ilustrasi penggiringan elemen kedua terbesar ke posisi kedua dari akhir.](/images/pkd/gambar_3_8.png)

* 





Gambar 3.8: Ilustrasi penggiringan elemen kedua terbesar ke posisi kedua dari akhir.*

Demikian pula untuk eksekusi yang ketiga kalinya, yang kebetulan data sudah menjadi terurut seperti pada Gambar 3.9. 
2 3 4 3 5 8 2 3 4 3 5 8 2 3 4 3 5 8 ditukar tidak ditukar 2 3 3 4 5 8

![Gambar 3.9: Ilustrasi penggiringan elemen ketiga terbesar ke posisi ketiga dari akhir.](/images/pkd/gambar_3_9.png)

* 

Gambar 3.9: Ilustrasi penggiringan elemen ketiga terbesar ke posisi ketiga dari akhir.*

#### **Implementasi** **_Bubble Sort_** 

Implementasi _Bubble Sort_ dapat ditemukan pada Algoritma 12. 

**Algoritma 12** Algoritma _Bubble Sort_ . 

```pascal
1:   procedure BUBBLESORT( h )
2:       for i ← 1 , N − 1 do
3:           for j ← 1 , N − i do
4:               if ( h [ j ] > h [ j + 1]) then
5:                   SWAP( h [ j ], h [ j + 1]) ▷ Tukar h [ j ] dengan h [ j + 1]
6:               end if
7:           end for
8:       end for
9:   end procedure
```

** 

Jika eksekusi ke- _i_ mengakibatkan _i_ elemen terbesar terletak di _i_ posisi terakhir, maka dibutuhkan _N_ kali eksekusi hingga seluruh data terurut. Dalam sekali eksekusi, dilakukan iterasi dari elemen pertama sampai elemen terakhir, yang kompleksitasnya berkisar antara _O_ (1) sampai _O_ ( _N_ ), tergantung eksekusi ke berapa. Secara rata-rata, kompleksitasnya setiap eksekusi adalah _O_ ( _N/_ 2), yang bisa ditulis _O_ ( _N_ ). Total kompleksitas _bubble sort_ adalah $\mathcal{O}(N^2)$. 

## **_Selection Sort_** 

Berikut adalah langkah-langkah untuk melakukan _selection sort_ : 

1. Pilih elemen terkecil dari data, lalu pindahkan ke elemen pertama. 

2. Pilih elemen terkecil dari data yang tersisa, lalu pindahkan ke elemen kedua. 

3. Pilih elemen terkecil dari data yang tersisa, lalu pindahkan ke elemen ketiga. 

4. ... dan seterusnya sampai seluruh elemen terurut.

![Gambar 3.10: Ilustrasi jalannya _selection sort_ .](/images/pkd/gambar_3_10.png)

* 


Gambar 3.10: Ilustrasi jalannya _selection sort_ .*

#### **Implementasi** **_Selection Sort_** 

Implementasi _selection sort_ dapat ditemukan pada Algoritma 13. 

#### **Algoritma 13** Algoritma _selection sort_ . 

- 1: **procedure** SELECTIONSORT( _h_ ) 2: **for** _i ←_ 1 _, N_ **do** 3: _▷_ Pencarian indeks terkecil 4: _minIndex ← i_ 5: **for** _j ← i_ + 1 _, N_ **do** 6: **if** ( _h_ [ _j_ ] _< h_ [ _minIndex_ ]) **then** 7: _minIndex ← j_ 8: **end if** 9: **end for** 

- 10: SWAP( _h_ [ _i_ ], _h_ [ _minIndex_ ]) 11: **end for** 12: **end procedure** 

Pencarian elemen terkecil dapat dilakukan dengan _linear search_ . Berhubung perlu dilakukan _N_ kali _linear search_ , maka kompleksitas _selection sort_ adalah $\mathcal{O}(N^2)$. 

#### **Pengurutan Parsial** 

Cara kerja _selection sort_ memungkinkan kita untuk melakukan _partial sort_ . Jika kita hanya tertarik dengan _K_ elemen terkecil, kita bisa melakukan proses seleksi dan menukar pada _selection sort K_ kali. Dengan demikian, pencarian _K_ elemen terkecil dapat dilakukan dalam _O_ ( _KN_ ), cukup baik apabila _K_ jauh lebih kecil dari _N_ . 

## **_Insertion Sort_** 

Berikut adalah langkah-langkah untuk melakukan _insertion sort_ : 
1. Siapkan _array_ kosong. Secara definisi, _array_ yang kosong merupakan _array_ terurut. 

2. Secara bertahap, sisipkan elemen baru ke dalam _array_ yang sudah terurut tersebut. 

3. Penyisipan ini harus dilakukan sedemikian sehingga _array_ tetap terurut. 

4. Misalnya saat ini data yang sudah terurut adalah [1, 2, 3, 8], lalu elemen yang akan disisipkan adalah 5, maka dihasilkan [1, 2, 3, 5, 8]. 

Prosesnya dapat digambarkan seperti pada Tabel 3.2 

Tabel 3.2: Proses Pemindahan Data menjadi Terurut. 

|Data Asal|Data Terurut|
|---|---|
|[4, 3, 2, 8, 5, 3]|[]|
|[3, 2, 8, 5, 3]|[4]|
|[2, 8, 5, 3]|[3, 4]|
|[8, 5, 3]|[2, 3, 4]|
|[5, 3]|[2, 3, 4, 8]|
|[3]|[2, 3, 4, 5, 8]|
|[]|[2, 3, 3, 4, 5, 8]|



Strategi yang dapat digunakan untuk menyisipkan angka adalah meletakkan angka yang hendak disisipkan pada bagian paling belakang, lalu digiring mundur sampai posisinya tepat. Misalnya pada kasus menyisipkan angka 3 pada data [1, 2, 5, 8, 9] seperti pada Gambar 3.11

![Gambar 3.11: Ilustrasi penyisipan angka 3 pada data [1, 2, 5, 8, 9].](/images/pkd/gambar_3_11.png)

* 





Gambar 3.11: Ilustrasi penyisipan angka 3 pada data [1, 2, 5, 8, 9].*

#### **Implementasi** **_Insertion Sort_** 

Implementasi _insertion sort_ dapat ditemukan pada Algoritma 14. 

Untuk mengurutkan data, diperlukan _N_ kali penyisipan. Setiap menyisipkan, dilakukan penggiringan yang kompleksitasnya: 

- Pada kasus terbaik _O_ (1), ketika angka yang dimasukkan merupakan angka terbesar pada data saat ini. 
#### **Algoritma 14** Algoritma _insertion sort_ . 





- Pada kasus terburuk _O_ ( _N_ ), yaitu ketika angka yang dimasukkan merupakan angka terkecil pada data saat ini. 

- Pada kasus rata-rata, kompleksitasnya _O_ ( _N/_ 2), atau bisa ditulis _O_ ( _N_ ). 

Berdasarkan observasi tersebut, _insertion sort_ dapat bekerja sangat cepat ketika datanya sudah hampir terurut. Pada kasus terbaik, _insertion sort_ bekerja dalam _O_ ( _N_ ), yaitu ketika data sudah terurut. Pada kasus terburuk, kompleksitasnya $\mathcal{O}(N^2)$. Secara rata-rata, kompleksitasnya adalah $\mathcal{O}(N^2)$. 

Strategi _insertion_ pada algoritma ini dapat digunakan untuk menambahkan sebuah elemen pada data yang sudah terurut. Ketimbang mengurutkan kembali seluruh elemen, cukup lakukan strategi _insertion_ yang secara rata-rata bekerja dalam _O_ ( _N_ ). 

## **_Counting Sort_** 

Berikut adalah langkah-langkah untuk melakukan _counting sort_ : 

1. Siapkan _M_ ember yang mana _M_ merupakan banyaknya kemungkinan nilai elemen yang muncul pada _array_ . 

2. Setiap ember dinomori dengan sebuah angka yang merupakan seluruh nilai elemen yang mungkin ada. 

3. Untuk setiap elemen yang mau diurutkan, masukkan ke ember yang sesuai dengan nilai elemen tersebut. 

4. Setelah seluruh elemen dimasukkan ke ember yang bersesuaian, keluarkan isi emberember mulai dari ember 1 sampai _M_ secara berurutan. 

Sebagai ilustrasi, kita ingin mengurutkan _array_ [1 _,_ 3 _,_ 2 _,_ 2 _,_ 1 _,_ 5] secara menaik. Jika diketahui nilai elemen yang muncul hanyalah dari 1 sampai 5, maka kita cukup menyiapkan 5 ember. Ember-ember tersebut dinomori 1 sampai dengan 5. Maka, tahapan-tahapan _counting sort_ dari awal hingga selesai dalam mengurutkan _array_ tersebut dapat dilihat pada Gambar 3.12 sampai Gambar 3.21.

![Gambar 3.12: Tahap 1: Siapkan 5 ember kosong.](/images/pkd/gambar_3_12.png)

* 


Gambar 3.12: Tahap 1: Siapkan 5 ember kosong.*

![Gambar 3.13: Tahap 2: Masukkan elemen pertama ke dalam ember.](/images/pkd/gambar_3_13.png)

*





Gambar 3.13: Tahap 2: Masukkan elemen pertama ke dalam ember.*

![Gambar 3.14: Tahap 3: Masukkan elemen kedua ke dalam ember.](/images/pkd/gambar_3_14.png)

*





Gambar 3.14: Tahap 3: Masukkan elemen kedua ke dalam ember.*

![Gambar 3.15: Tahap 4: Masukkan elemen ketiga ke dalam ember.](/images/pkd/gambar_3_15.png)

*





Gambar 3.15: Tahap 4: Masukkan elemen ketiga ke dalam ember.*

![Gambar 3.16: Tahap 5: Masukkan elemen keempat ke dalam ember.](/images/pkd/gambar_3_16.png)

*





Gambar 3.16: Tahap 5: Masukkan elemen keempat ke dalam ember.*

![Gambar 3.17: Tahap 6: Masukkan elemen kelima ke dalam ember.](/images/pkd/gambar_3_17.png)

*





Gambar 3.17: Tahap 6: Masukkan elemen kelima ke dalam ember.*

![Gambar 3.18: Tahap 7: Masukkan elemen keenam ke dalam ember.](/images/pkd/gambar_3_18.png)

*


Gambar 3.18: Tahap 7: Masukkan elemen keenam ke dalam ember.*

![Gambar 3.19: Tahap 8: Kondisi ember setelah semua elemen dimasukkan.](/images/pkd/gambar_3_19.png)

*





Gambar 3.19: Tahap 8: Kondisi ember setelah semua elemen dimasukkan.*

![Gambar 3.20: Tahap 9: Keluarkan isi dari setiap ember, mulai dari ember paling kiri.](/images/pkd/gambar_3_20.png)

*





Gambar 3.20: Tahap 9: Keluarkan isi dari setiap ember, mulai dari ember paling kiri.*

![Gambar 3.21: Tahap 10: Pengurutan selesai.](/images/pkd/gambar_3_21.png)

*





Gambar 3.21: Tahap 10: Pengurutan selesai.*

#### **Implementasi** **_Counting Sort_** 

Ide ini dapat diwujudkan dengan menyiapkan tabel frekuensi yang berperan sebagai ”ember”. Untuk setiap nilai elemen yang mungkin, catat frekuensi kemunculannya. Terakhir, iterasi tabel frekuensi dari elemen terkecil sampai elemen terbesar. Tabel frekuensi dapat diimplementasikan dengan _array_ sederhana. Contoh implementasi Counting Sort dapat dilihat pada Algoritma 15 

#### **Contoh Kode** 

Dapat diperhatikan bahwa kompleksitas _counting sort_ adalah _O_ ( _N_ + _M_ ), dengan _M_ adalah rentang nilai data. Jika _M_ tidak terlalu besar, maka _counting sort_ dapat bekerja dengan sangat cepat. Lebih tepatnya, _counting sort_ merupakan opsi yang sangat baik jika datanya memiliki rentang yang kecil, misalnya data tentang usia penduduk yang rentangnya hanya [0, 125]. Bandingkan dengan algoritma pengurutan lain yang kompleksitasnya $\mathcal{O}(N^2)$! 
**Algoritma 15** Algoritma _counting sort_ . 

- 1: **procedure** COUNTINGSORT( _h_ ) 

2: _▷_ Catat frekuensinya 3: **for** _i ←_ 1 _, N_ **do** 4: _x ← h_ [ _i_ ] 5: _ftable_ [ _x_ ] _← ftable_ [ _x_ ]+ 1 6: **end for** 7: _▷_ Tuang kembali ke _h_ [] 8: _index ←_ 1 9: **for** _i ←_ 1 _,_ 100000 **do** 10: **for** _j ←_ 1 _, ftable_ [ _i_ ] **do** 11: _h_ [ _index_ ] _← i_ 12: _index ← index_ + 1 13: **end for** 14: **end for** 15: **end procedure** 

Karena perlu membuat tabel frekuensi, maka _counting sort_ hanya dapat digunakan ketika rentang nilai datanya kecil, misalnya _≤_ $10^{7}$ . Selain itu, algoritma ini hanya dapat mengurutkan data diskret. Data seperti bilangan pecahan tidak dapat diurutkan secara tepat. Alternatifnya, untuk menangani data dengan rentang yang besar atau data yang tidak diskret, kita bisa menggunakan _radix sort_ yang memiliki konsep yang mirip dengan _counting sort_ . 

## **Rangkuman** 

Tabel 3.3: Perbandingan beberapa Algoritma Pengurutan. 

|Algoritma|Kompleksitas<br>|Keterangan|
|---|---|---|
|_Bubble sort_|$\mathcal{O}(N^2)$|-|
|_Selection sort_|$\mathcal{O}(N^2)$<br>|Dapat digunakan untuk _partial sort_ da-<br>lam_O_(_KN_)|
|_Insertion sort_|$\mathcal{O}(N^2)$|Sangat cepat jika data hampir terurut, ka-<br>sus terbaiknya_O_(_N_)|
|_Counting sort_|_O_(_N_+_M_)|Cepat hanya untuk data dengan rentang<br>yangkecil|



Terdapat algoritma pengurutan yang lebih efisien, misalnya _quicksort_ dan _merge sort_ . Algoritma pengurutan tersebut menggunakan konsep _divide and conquer_ yang akan dipelajari pada Bab 5. 
#### ▶▶ Sekilas Info ◀◀ 

Bahasa pemrograman tertentu seperti Java atau C++ memiliki fungsi pengurutan bawaan, sehingga pada umumnya Anda tidak perlu mengimplementasikan fungsi pengurutan sendiri. Namun, Anda harus paham konsep pengurutan jika sewaktu-waktu Anda harus memodifikasi algoritma pengurutan untuk menyelesaikan soal yang diberikan.
