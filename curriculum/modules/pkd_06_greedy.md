# PKD Bab 6: Greedy

> **Sumber Resmi Materi Teori:** Buku *Pemrograman Kompetitif Dasar* (PKD) - Ikatan Alumni Tim Olimpiade Komputer Indonesia (IA-TOKI).  
> Jalur: **OSN Informatika (Buku PKD & C++)**

---

**_Greedy_** merupakan sebuah teknik dalam strategi penyelesaian masalah, bukan suatu algoritma khusus. Teknik _greedy_ biasanya memiliki waktu eksekusi yang cepat dan biasanya mudah untuk diimplementasikan, namun terkadang sulit dibuktikan kebenarannya. Pada bab ini kita akan mempelajari cara _greedy_ bekerja melalui pembahasan permasalahan _greedy_ klasik: _Activity Selection_ . 

## **Konsep Greedy** 

Suatu persoalan dapat diselesaikan dengan teknik _greedy_ jika persoalan tersebut memiliki memiliki sifat berikut: 

- Solusi optimal dari persoalan dapat ditentukan dari solusi optimal subpersoalan tersebut. 

- Pada setiap subpersoalan, ada suatu langkah yang bisa dilakukan yang mana langkah tersebut menghasilkan solusi optimal pada subpersoalan tersebut. Langkah ini disebut juga **_greedy choice_** . 

Untuk menguasai teknik _greedy_ , diperlukan banyak latihan. Sebagai awalan, kita akan mempelajari salah satu permasalahan _greedy_ klasik yang biasa disebut _Activity Selection_ . 

Contoh Soal 6.1: _Activity Selection_ 

Anda diberikan _N_ buah aktivitas. Aktivitas ke- _i_ dinyatakan dalam _⟨ai.start, ai.end⟩_ . Artinya, aktivitas ini dimulai pada waktu _ai.start_ dan berakhir pada waktu _ai.end_ . Pada setiap satuan waktu, Anda dapat mengikuti paling banyak satu aktivitas. Dengan kata lain, Anda dapat mengikuti dua aktivitas _i_ dan _j_ jika _ai.end ≤ a j.start_ atau _a j.end ≤ ai.start_ . Anda ingin mengatur jadwal sedemikian sehingga Anda bisa mengikuti aktivitas sebanyak mungkin. 

### **Contoh** 

Aktivitas: [ _⟨_ 1 _,_ 3 _⟩, ⟨_ 2 _,_ 6 _⟩, ⟨_ 5 _,_ 7 _⟩, ⟨_ 8 _,_ 9 _⟩_ ] 

Solusi: Anda dapat hadir di 3 aktivitas berbeda yang tidak saling tumpang tindih, yaitu _⟨_ 1 _,_ 3 _⟩_ , _⟨_ 5 _,_ 7 _⟩_ , dan _⟨_ 8 _,_ 9 _⟩_ 

## **Menemukan Subpersoalan** 

Langkah awal dalam menyelesaikan permasalahan dengan teknik _greedy_ adalah memastikan bahwa soal dapat dipecah menjadi subpersoalan yang lebih kecil.

![Gambar 6.1: Subpersoalan pada _activity selection_ .](/images/pkd/gambar_6_1.png)

* 


Gambar 6.1: Subpersoalan pada _activity selection_ .*

Bagaimana caranya menemukan subpersoalan dari _activity selection_ ? Diberikan daftar kegiatan yang dinomori 1 sampai _N_ . Kita asumsikan daftar ini terurut berdasarkan nilai _ai.start_ . Asumsikan kegiatan pertama yang kita ikuti adalah kegiatan ke- _x_ . Maka, kegiatan selanjutnya yang diikuti haruslah memiliki waktu awal _≥ ax.end_ . Jika _j_ adalah nilai terkecil yang memenuhi _a j.start ≥ ax.end_ , maka kita bisa mendapatkan subpersoalan _activity selection_ dengan kegiatan dari _j_ sampai _N_ , seperti yang diilustrasikan pada Gambar 6.1. 

## **_Greedy Choice_** 

Persoalan yang dapat dicari subpersoalannya belum tentu dapat diselesaikan dengan teknik _greedy_ . Pada setiap subpersoalan, harus terdapat langkah yang bisa dilakukan yang mana dapat menghasilkan solusi optimal pada subpersoalan tersebut, atau biasa disebut _greedy choice_ . Pada persoalan _activity selection_ , ada beberapa langkah yang dapat dilakukan, diantaranya memilih aktivitas dengan waktu mulai paling awal, aktivitas dengan durasi tersingkat, ataupun aktivitas dengan waktu akhir paling awal. Namun, tidak semua pilihan tersebut merupakan pilihan yang optimal. 

- **Memilih aktivitas dengan waktu mulai paling awal.**

![Gambar 6.2: Kasus yang mana memilih aktivitas dengan waktu mulai paling awal tidak optimal.](/images/pkd/gambar_6_2.png)

* 



Gambar 6.2: Kasus yang mana memilih aktivitas dengan waktu mulai paling awal tidak optimal.*

Sekilas, pemilihan ini merupakan langkah yang optimal. Namun, bisa jadi ada aktivitas yang mulai lebih awal, tetapi memiliki durasi yang sangat panjang sehingga menyita waktu, seperti yang diilustrasikan pada Gambar 6.2. Dengan kata lain, pilihan ini **tidak selalu** menghasilkan solusi optimal. 

- **Memilih aktivitas dengan durasi paling singkat.**

![Gambar 6.3: Kasus yang mana memilih aktivitas dengan durasi tersingkat tidak optimal.](/images/pkd/gambar_6_3.png)

* 
Gambar 6.3: Kasus yang mana memilih aktivitas dengan durasi tersingkat tidak optimal.*

Serupa dengan pemilihan sebelumnya, ternyata pemilihan ini tidak menjamin solusi yang optimal. Seperti yang terlihat pada Gambar 6.3, pemilihan ini dapat memotong dua aktivitas lain yang sebenarnya dapat kita ikuti. 

- **Memilih aktivitas dengan waktu akhir paling awal.**

![Gambar 6.4: Contoh pemilihan aktivitas dengan waktu akhir paling awal.](/images/pkd/gambar_6_4.png)

* 



Gambar 6.4: Contoh pemilihan aktivitas dengan waktu akhir paling awal.*

Dengan memilih aktivitas yang selesai lebih awal, kita mempunyai sisa waktu lebih banyak untuk aktivitas lainnya. Tanpa peduli kapan aktivitas ini mulai atau berapa durasinya, memilih yang selesai lebih awal **pasti menguntungkan** . Pilihan ini adalah merupakan _greedy choice_ , yang **selalu** menghasilkan solusi optimal. 

## **Penyelesaian dengan Teknik** **_Greedy_** 

Secara umum, persoalan dapat diselesaikan dengan teknik _greedy_ dengan melakukan _greedy choice_ untuk mendapatkan subpersoalan, kemudian secara rekursif menyelesaikan subpersoalan tersebut. Pada kasus _activity selection_ , kita dapat menentukan aktivitas yang akan diikuti pertama kali. Selanjutnya kita mendapatkan subpersoalan, yang ternyata dapat diselesaikan dengan cara serupa!

![Gambar 6.5: Konfigurasi masukan awal.](/images/pkd/gambar_6_5.png)

* 



Gambar 6.5: Konfigurasi masukan awal.*
Berikut simulasi penyelesaian _activity selection_ menggunakan _greedy_ . Misalkan, Anda diberikan interval-interval aktivitas _⟨_ 1 _,_ 7 _⟩_ , _⟨_ 2 _,_ 6 _⟩_ , _⟨_ 5 _,_ 7 _⟩_ , _⟨_ 6 _,_ 9 _⟩_ , _⟨_ 9 _,_ 12 _⟩_ , _⟨_ 10 _,_ 12 _⟩_ , _⟨_ 11, 15 _⟩_ , _⟨_ 13 _,_ 14 _⟩_ yang divisualisasikan di Gambar 6.5. Kita akan melakukan serangkaian _greedy choice_ yang disimulasikan pada Gambar 6.6 sampai Gambar 6.13.

![Gambar 6.6: Langkah 1: Pilihan yang ada: _⟨_ 1 _,_ 7 _⟩_ , _⟨_ 2 _,_ 6 _⟩_ , _⟨_ 5 _,_ 7 _⟩_ , _⟨_ 6 _,_ 9 _⟩_ , _⟨_ 9 _,_ 12 _⟩_ , _⟨_ 10 _,_ 12 _⟩_ , _⟨_ 11 _,_ 15 _⟩_ , _⟨_ 13 _,_ 14 _⟩_ . Kita pilih interval _⟨_ 2 _,_ 6 _⟩_ karena interval tersebut memiliki waktu selesai paling awal.](/images/pkd/gambar_6_6.png)

* 



- Gambar 6.6: Langkah 1: Pilihan yang ada: _⟨_ 1 _,_ 7 _⟩_ , _⟨_ 2 _,_ 6 _⟩_ , _⟨_ 5 _,_ 7 _⟩_ , _⟨_ 6 _,_ 9 _⟩_ , _⟨_ 9 _,_ 12 _⟩_ , _⟨_ 10 _,_ 12 _⟩_ , _⟨_ 11 _,_ 15 _⟩_ , _⟨_ 13 _,_ 14 _⟩_ . Kita pilih interval _⟨_ 2 _,_ 6 _⟩_ karena interval tersebut memiliki waktu selesai paling awal.*

![Gambar 6.7: Langkah 2: Setelah memilih _⟨_ 2 _,_ 6 _⟩_ , kita dapatkan subpersoalan dengan pilihan yang tersedia berupa: _⟨_ 6 _,_ 9 _⟩_ , _⟨_ 9 _,_ 12 _⟩_ , _⟨_ 10 _,_ 12 _⟩_ , _⟨_ 11 _,_ 15 _⟩_ , _⟨_ 13 _,_ 14 _⟩_ .](/images/pkd/gambar_6_7.png)

*



- Gambar 6.7: Langkah 2: Setelah memilih _⟨_ 2 _,_ 6 _⟩_ , kita dapatkan subpersoalan dengan pilihan yang tersedia berupa: _⟨_ 6 _,_ 9 _⟩_ , _⟨_ 9 _,_ 12 _⟩_ , _⟨_ 10 _,_ 12 _⟩_ , _⟨_ 11 _,_ 15 _⟩_ , _⟨_ 13 _,_ 14 _⟩_ .*

![Gambar 6.8: Langkah 3: Memilih interval _⟨_ 6 _,_ 9 _⟩_ karena interval tersebut memiliki waktu selesai paling awal.](/images/pkd/gambar_6_8.png)

*



Gambar 6.8: Langkah 3: Memilih interval _⟨_ 6 _,_ 9 _⟩_ karena interval tersebut memiliki waktu selesai paling awal.*

![Gambar 6.9: Langkah 4: Mendapatkan subpersoalan dengan pilihan tersisa: _⟨_ 9 _,_ 12 _⟩_ , _⟨_ 10 _,_ 12 _⟩_ , _⟨_ 11 _,_ 15 _⟩_ , _⟨_ 13 _,_ 14 _⟩_ .](/images/pkd/gambar_6_9.png)

*
- Gambar 6.9: Langkah 4: Mendapatkan subpersoalan dengan pilihan tersisa: _⟨_ 9 _,_ 12 _⟩_ , _⟨_ 10 _,_ 12 _⟩_ , _⟨_ 11 _,_ 15 _⟩_ , _⟨_ 13 _,_ 14 _⟩_ .*

![Gambar 6.10: Langkah 5: Memilih interval _⟨_ 9 _,_ 12 _⟩_ karena interval tersebut memiliki waktu selesai paling awal.](/images/pkd/gambar_6_10.png)

*



Gambar 6.10: Langkah 5: Memilih interval _⟨_ 9 _,_ 12 _⟩_ karena interval tersebut memiliki waktu selesai paling awal.*

![Gambar 6.11: Langkah 6: Mendapatkan subpersoalan dengan pilihan tersisa: _⟨_ 13 _,_ 14 _⟩_ .](/images/pkd/gambar_6_11.png)

*



Gambar 6.11: Langkah 6: Mendapatkan subpersoalan dengan pilihan tersisa: _⟨_ 13 _,_ 14 _⟩_ .*

![Gambar 6.12: Langkah 7: Memilih interval _⟨_ 13 _,_ 14 _⟩_ .](/images/pkd/gambar_6_12.png)

*



Gambar 6.12: Langkah 7: Memilih interval _⟨_ 13 _,_ 14 _⟩_ .*

![Gambar 6.13: Langkah 8: Sudah tidak ada pilihan tersedia. Langkah selesai.](/images/pkd/gambar_6_13.png)

*
Gambar 6.13: Langkah 8: Sudah tidak ada pilihan tersedia. Langkah selesai.*

Dengan melakukan proses tersebut, kita bisa mendapatkan 4 interval. Tidak ada cara lain yang memberikan hasil lebih optimal. Implementasi dari algoritma tersebut dapat dilihat pada Algoritma 26: 

**Algoritma 26** Penyelesaian _activity selection_ . 

- 1: **function** SOLVEACTIVITYSELECTION( _a, N_ ) 2: SORTBYENDTIME( _a, N_ ) _▷_ Urutkan _a_ secara menaik berdasarkan _a_ [ _i_ ] _.end_ 3: _selectedCount ←_ 0 4: _startTime ←_ 0 5: **for** _i ←_ 1 _, N_ **do** 6: **if** ( _a_ [ _i_ ] _.start ≥ startTime_ ) **then** 7: _selectedCount ← selectedCount_ + 1 8: _startTime ← a_ [ _i_ ] _.end_ 9: **end if** 

- 10: **end for** 11: **return** _selectedCount_ 12: **end function** 

Mari kita analisis kompleksitas dari algoritma tersebut. Mengurutkan aktivitas berdasarkan waktu berakhirnya dapat dilakukan dalam _O_ ( _N_ log _N_ ). Setelah diurutkan, pemilihan aktivitas dapat dilakukan dalam _O_ ( _N_ ). Maka, kompleksitas akhirnya adalah _O_ ( _N_ log _N_ ). 

## **Permasalahan pada Algoritma** **_Greedy_** 

_Greedy choice_ memungkinkan kita untuk memilih suatu keputusan yang dijamin akan menghasilkan solusi optimal, tanpa peduli ke depannya seperti apa. Hal ini memberi kesan "rakus", yaitu hanya mementingkan masalah yang sedang dihadapi dan selalu mengambil keputusan terbaik saat ini. Inilah sebabnya teknik ini dinamakan _greedy_ . 

Karena sifatnya yang "rakus", ada persoalan-persoalan yang tidak dapat diselesaikan dengan _greedy_ . Perhatikan contoh soal berikut: 

Contoh Soal 6.2: Penukaran Uang 

Anda ingin menukar uang Rp12.000 dengan lembaran uang kertas Rp5.000, Rp2.000, dan Rp1.000. Anda ingin menukar dengan jumlah lembaran sesedikit mungkin. 
Pada soal tersebut, _greedy choice_ yang terpikirkan adalah dengan memilih lembaran dengan nominal terbesar yang mungkin untuk tiap subpersoalan. Pertama kita pilih lembaran Rp5.000, sehingga tersisa Rp7.000 lagi yang harus dipecah. Selanjutnya kita pilih Rp5.000 lagi dan menyisakan Rp2.000 untuk dipecah. Akhirnya, kita pilih Rp2.000 sebagai pecahan terakhir. Solusi dari kasus ini adalah dengan menggunakan 3 lembaran. 

Dengan soal yang sama, bagaimana jika lembaran rupiah yang beredar bernilai Rp5.000, **Rp4.000** , dan Rp1.000? Dengan algoritma _greedy_ , kita akan menukar Rp12.000 dengan lembaran Rp5.000, Rp5.000, Rp1.000, dan Rp1.000. Padahal ada solusi yang lebih baik, yaitu menggunakan 3 lembaran Rp4.000. Pada kasus tersebut, _greedy choice_ yang tidak selalu dapat menghasilkan solusi optimal. Permasalahan ini tidak dapat diselesaikan oleh algoritma _greedy_ . Permasalahan ini bisa diselesaikan dengan algoritma _dynamic programming_ , yang akan dibahas pada Bab 7. 

## **Pembuktian** **_Greedy_** 

Biasanya akan ada beberapa pilihan _greedy choice_ yang ada, yang mana tidak semuanya bisa menghasilkan solusi optimal. Ketika menemukan suatu _greedy choice_ , sangat dianjurkan untuk menguji kebenaran dari pilihan tersebut sebelum diimplementasikan. Namun, **pembuktian kebenaran algoritma** **_greedy_ tidaklah mudah.** 

Pengujian yang dapat dilakukan adalah dengan mencoba membuat contoh kasus yang dapat menggagalkan _greedy choice_ tersebut. Teknik ini biasa disebut **proof by counterexample** . Jika ditemukan satu saja contoh kasus yang mana _greedy choice_ yang diajukan tidak menghasilkan solusi optimal, maka _greedy choice_ tersebut dinyatakan salah. Namun, bila Anda tidak bisa menemukan _counterexample_ , **belum tentu** algoritma Anda benar. 

Algoritma _greedy_ terkadang mudah untuk dipikirkan dan mudah untuk diimplementasikan, namun sulit untuk dibuktikan kebenarannya. Pembuktian kebenaran algoritma _greedy_ bisa jadi membutuhkan pembuktian matematis yang kompleks dan memakan waktu. Oleh karena itu, pada suasana kompetisi, intuisi dan pengalaman sangat membantu untuk menyelesaikan soal bertipe _greedy_ . Berhati-hati dan teliti saat mengerjakan soal bertipe _greedy_ . Perhatikan setiap detil yang ada, karena bisa berakibat fatal.
