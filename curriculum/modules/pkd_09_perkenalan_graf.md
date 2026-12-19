# PKD Bab 9: Perkenalan Graf (Graph Traversal)

> **Sumber Resmi Materi Teori:** Buku *Pemrograman Kompetitif Dasar* (PKD) - Ikatan Alumni Tim Olimpiade Komputer Indonesia (IA-TOKI).  
> Jalur: **OSN Informatika (Buku PKD & C++)**

---

Graf merupakan konsep matematika diskret untuk merepresentasikan objek-objek yang saling berhubungan. Objek ini bisa saja berupa kota-kota yang terhubung dengan ruas jalan, individu-individu manusia yang saling mengenal, atau hubungan mangsa-pemangsa antar hewan di alam. Melalui pemahaman tentang konsep graf, kita dapat mendekati permasalahan yang melibatkan hubungan antar objek dengan lebih baik. Kita juga akan mempelajari representasi graf efisien dalam program sesuai dengan permasalahan yang ada. 

## **Konsep Graf** 

Graf adalah struktur yang terdiri dari: 

- **_Node_ /** **_vertex_** , yaitu objek yang merepresentasikan suatu konsep. 

- **_Edge_** , yaitu penghubung antar dua _node_ . 

Sebagai contoh, misalkan kita ingin memodelkan sejumlah kota yang dihubungkan oleh beberapa ruas jalan dengan graf. Kita dapat menganggap setiap kota sebagai _node_ , dan ruas jalan sebagai _edge_ .

![Gambar 9.1: _Node_ direpresentasikan dengan bentuk lingkaran dan _edge_ direpresentasikan dengan bentuk garis.](/images/pkd/gambar_9_1.png)

* 





Gambar 9.1: _Node_ direpresentasikan dengan bentuk lingkaran dan _edge_ direpresentasikan dengan bentuk garis.*

Gambar 9.1 menggambarkan: 

- Terdapat lima kota, yaitu A, B, C, D, dan E. 

- Terdapat sembilan ruas jalan, yaitu: 

   1. Antara kota A dengan kota B. 

   2. Antara kota A dengan kota C. 

   3. Antara kota A dengan kota E, sebanyak dua ruas. 

   4. Antara kota B dengan kota C, sebanyak dua ruas. 

   5. Antara kota C dengan kota D. 

   6. Antara kota C dengan kota E. 

   7. Antara kota D dengan kota E. 

Perhatikan bahwa boleh saja terdapat beberapa _edge_ yang menghubungkan dua _node_ yang sama. 

## **Jenis Graf** 

Berdasarkan hubungan antar _node_ , graf dapat dibedakan menjadi: 
- **Graf tak berarah** : _edge_ dari A ke B dapat ditelusuri dari A ke B dan B ke A. 

- **Graf berarah** : _edge_ dari A ke B hanya dapat ditelusuri dari dari A ke B.

![Gambar 9.2: Graf tak berarah dan graf berarah.](/images/pkd/gambar_9_2.png)

* 





Gambar 9.2: Graf tak berarah dan graf berarah.*

Sementara berdasarkan bobot dari _edge_ , graf dapat dibedakan menjadi: 

- **Graf tak berbobot** , yaitu graf dengan _edge_ yang bobotnya seragam dan hanya bermakna terdapat hubungan antar _node_ . 

- **Graf berbobot** , yaitu graf dengan _edge_ yang dapat memiliki bobot berbeda-beda. Bobot pada _edge_ ini bisa jadi berupa biaya, jarak, atau waktu yang harus ditempuh jika menggunakan _edge_ tersebut.

![Gambar 9.3: Graf tak berbobot dan graf berbobot.](/images/pkd/gambar_9_3.png)

* 





Gambar 9.3: Graf tak berbobot dan graf berbobot.*

Tentu saja, suatu graf dapat memiliki kombinasi dari sifat-sifat tersebut. Misalnya graf yang berbobot dan berarah.

![Gambar 9.4: Graf yang berbobot dan berarah.](/images/pkd/gambar_9_4.png)

* 





Gambar 9.4: Graf yang berbobot dan berarah.*

Beberapa graf juga memiliki suatu karakteristik khusus. Contohnya adalah **tree** , **directed acyclic graph** , atau **bipartite graph** . Kali ini kita akan menyinggung _tree_ dan _directed acyclic graph_ . 

## **_Tree_** 

_Tree_ merupakan bentuk khusus dari graf. Seluruh _node_ pada _tree_ terhubung (tidak ada _node_ yang tidak dapat dikunjungi dari _node_ lain) dan tidak terdapat **_cycle_** . _Cycle_ merupakan sekumpulan _K node_ unik [ _n_ 0 _, n_ 1 _,..., nK−_ 1], yang mana _K >_ 1, dan setiap elemen _ni_ memiliki tetangga ke _n_ ( _i_ +1) mod _K_ . Banyaknya _edge_ dalam sebuah _tree_ pasti _V −_ 1, dengan _V_ adalah banyaknya _node_ .

![Gambar 9.5: Gambar (a) bukan _tree_ karena memiliki _cycle_ , salah satunya [ _E, A, D_ ], sedangkan gambar (b) dan (c) merupakan _tree_ .](/images/pkd/gambar_9_5.png)

* 


Gambar 9.5: Gambar (a) bukan _tree_ karena memiliki _cycle_ , salah satunya [ _E, A, D_ ], sedangkan gambar (b) dan (c) merupakan _tree_ .*

_Tree_ sendiri bisa dikategorikan menjadi beberapa jenis, tergantung karakteristiknya. 

### **_Rooted Tree_** 

Suatu _tree_ yang memiliki hierarki dan memiliki sebuah akar disebut sebagai _rooted tree_ . Setiap _node_ pada _rooted tree_ memiliki kedalaman yang menyatakan jarak _node_ tersebut ke _node root_ ( _node root_ memiliki kedalaman 0).

![Gambar 9.6: Contoh _rooted tree_ . Bagian _root_ ditunjukkan pada _node_ yang berada di paling atas.](/images/pkd/gambar_9_6.png)

* 



Gambar 9.6: Contoh _rooted tree_ . Bagian _root_ ditunjukkan pada _node_ yang berada di paling atas.*

### **_Binary Tree_** 

Suatu _rooted tree_ yang setiap _node_ -nya memiliki 0, 1, atau 2 anak disebut dengan _binary tree_ .

![Gambar 9.7: Contoh _binary tree_ .](/images/pkd/gambar_9_7.png)

* 



Gambar 9.7: Contoh _binary tree_ .*
### **_Perfect Binary Tree_** 

Suatu _binary tree_ yang seluruh _node_ -nya memiliki 2 anak, kecuali tingkat paling bawah yang tidak memiliki anak, disebut dengan _perfect binary Tree_ . Bila banyaknya _node_ adalah _N_ , maka ketinggian dari pohon tersebut adalah _O_ (log _N_ ).

![Gambar 9.8: Contoh _perfect binary tree_ .](/images/pkd/gambar_9_8.png)

* 



Gambar 9.8: Contoh _perfect binary tree_ .*

### **_Complete Binary Tree_** 

_Complete binary tree_ adalah _binary tree_ yang mana semua posisi _node_ di setiap kedalamannya terisi, kecuali mungkin pada kedalaman terbawah, dan posisi _node_ -nya terisi dengan urutan kiri ke kanan. Sama seperti _perfect binary Tree_ , bila banyaknya _node_ adalah _N_ , maka ketinggiannya adalah _O_ (log _N_ ). Contoh dari _complete binary tree_ dapat dilihat pada gambar 9.9, sementara kedua _tree_ pada gambar 9.10 bukanlah termasuk _complete binary tree_ .

![Gambar 9.9: Contoh _complete binary tree_ .](/images/pkd/gambar_9_9.png)

* 



Gambar 9.9: Contoh _complete binary tree_ .*

### ▶▶ Sekilas Info ◀◀ 

_Complete binary tree_ dimanfaatkan pada struktur data _binary heap_ . Struktur data ini akan kita pelajari pada bab Struktur Data NonLinear.

![Gambar 9.10: Contoh _tree_ yang bukan _complete binary tree_ . _Tree_ (a) bukanlah _complete binary tree_ sebab elemen di tingkat paling bawah tidak berisi dari kiri ke kanan (terdapat lubang). _Tree_ (b) juga bukan _complete binary tree_ , sebab terdapat _node_ tanpa 2 anak pada tingkat bukan paling bawah.](/images/pkd/gambar_9_10.png)

* 


Gambar 9.10: Contoh _tree_ yang bukan _complete binary tree_ . _Tree_ (a) bukanlah _complete binary tree_ sebab elemen di tingkat paling bawah tidak berisi dari kiri ke kanan (terdapat lubang). _Tree_ (b) juga bukan _complete binary tree_ , sebab terdapat _node_ tanpa 2 anak pada tingkat bukan paling bawah.*

## **_Directed Acyclic Graph_** 

_Directed acyclic graph_ (DAG) merupakan bentuk khusus dari _directed_ graf, yang tepatnya bersifat tidak memiliki **cycle** . Berbeda dengan _tree_ yang mana setiap _node_ harus dapat dikunjungi dari _node_ lainnya, sifat tersebut tidak berlaku pada DAG.

![Gambar 9.11: Gambar (a) merupakan DAG, sedangkan gambar (b) bukan karena memiliki _cycle_ , yaitu [ _B,C, E, D_ ].](/images/pkd/gambar_9_11.png)

* 





Gambar 9.11: Gambar (a) merupakan DAG, sedangkan gambar (b) bukan karena memiliki _cycle_ , yaitu [ _B,C, E, D_ ].*

## **Representasi Graf pada Pemrograman** 

Dalam pemrograman, dibutuhkan sebuah struktur agar data mengenai graf dapat disimpan dan diolah secara efisien. Representasi yang akan kita pelajari adalah _adjacency matrix_ , _adjacency list_ , dan _edge list_ . Masing-masing representasi ini memiliki keuntungan dan kerugiannya. Pemilihan representasi mana yang perlu digunakan bergantung dengan masalah yang dihadapi. 

## **_Adjacency Matrix_** 

Kita akan menggunakan matriks dengan ukuran _V ×V_ dengan _V_ merupakan banyaknya _node_ . Misalnya matriks ini bernama _matrix_ . 
Pada graf tidak berbobot: 

- Jika terdapat _edge_ dari A ke B, maka _matrix_ [ _A_ ][ _B_ ] = 1. 

- Jika tidak ada, maka _matrix_ [ _A_ ][ _B_ ] = 0. 





||_A_|_B_|_C_|_D_|
|---|---|---|---|---|
|_A_|0|1|1|1|
|_B_|1|0|0|0|
|_C_|0|0|0|1|
|_D_|0|0|0|0|

![Gambar 9.12: Graph tidak berbobot beserta _adjacency matrix_ -nya.](/images/pkd/gambar_9_12.png)

*



Gambar 9.12: Graph tidak berbobot beserta _adjacency matrix_ -nya.*

Untuk graf berbobot, terdapat sedikit perbedaan: 

- Jika terdapat _edge_ dari A ke B dengan bobot _w_ , maka _matrix_ [ _A_ ][ _B_ ] = _w_ . 

- Jika tidak ada, maka dapat ditulis _matrix_ [ _A_ ][ _B_ ] = ∞. 





||_A_|_B_|_C_|_D_|
|---|---|---|---|---|
|_A_|∞|3|2|5|
|_B_|1|∞|∞|∞|
|_C_|∞|∞|∞|8|
|_D_|∞|∞|∞|∞|

![Gambar 9.13: Graph berbobot beserta _adjacency matrix_ -nya.](/images/pkd/gambar_9_13.png)

*



Gambar 9.13: Graph berbobot beserta _adjacency matrix_ -nya.*

Sifat-sifat _adjacency matrix_ adalah: 

- Pada graf tak berarah, _adjacency matrix_ selalu simetris terhadap diagonalnya. 

- Menambah atau menghapus _edge_ dapat dilakukan dalam _O_ (1). 

- Memeriksa apakah dua _node_ terhubung dapat dilakukan dalam _O_ (1). 

- Mendapatkan daftar tetangga dari suatu _node_ dapat dilakukan iterasi _O_ ( _V_ ), dengan _V_ adalah banyaknya _node_ . 

Meskipun mudah diimplementasikan, representasi ini cenderung boros dalam penggunaan memori. Memori yang dibutuhkan selalu $\mathcal{O}(V^2)$, sehingga tidak dapat digunakan untuk graf dengan _node_ mencapai ratusan ribu. Jika banyaknya _edge_ jauh lebih sedikit dari $\mathcal{O}(V^2)$, maka banyak memori yang terbuang. 

## **_Adjacency List_** 

Alternatif lain untuk representasi graf adalah _adjacency list_ . 

Untuk setiap _node_ , buat sebuah penampung yang berisi keterangan mengenai tetangganya. Penampung ini berupa struktur data yang dapat mendukung operasi simpan, cari, dan hapus data. Pada pembahasan ini, kita akan menggunakan struktur data linier yang telah dipelajari sebelumnya seperti _array_ atau _dynamic array_ . Untuk graf tidak berbobot, 
kita cukup menyimpan _node_ - _node_ tetangga untuk setiap _node_ . Sementara untuk graf berbobot, kita dapat menyimpan _node_ - _node_ tetangga beserta bobotnya.

![Gambar 9.14: Graf tidak berbobot beserta _adjacency list_ -nya.](/images/pkd/gambar_9_14.png)

* 





Gambar 9.14: Graf tidak berbobot beserta _adjacency list_ -nya.*

![Gambar 9.15: Graf berbobot beserta _adjacency list_ -nya. Informasi yang disimpan untuk suatu tetangga adalah pasangan data yang menyatakan _node_ dan bobotnya.](/images/pkd/gambar_9_15.png)

*









- Gambar 9.15: Graf berbobot beserta _adjacency list_ -nya. Informasi yang disimpan untuk suatu tetangga adalah pasangan data yang menyatakan _node_ dan bobotnya.*

Untuk implementasi _adjacency list_ , kita dapat menggunakan struktur data _array of dynamic array_ . Tiap _dynamic array_ berisi keterangan mengenai tetangga suatu _node_ . Ukuran dari _array_ merupakan _V_ , yang mana _V_ merupakan banyaknya _node_ . Dengan menggunakan _dynamic array_ , banyaknya memori yang digunakan untuk setiap _node_ hanya sebatas banyak tetangganya. Secara keseluruhan jika graf memiliki _E edge_ , maka total memori yang dibutuhkan adalah _O_ ( _E_ ). 

Jika diimplementasikan dengan _array of dynamic array_ , maka sifat-sifat _adjacency list_ adalah: 

- Kompleksitas menambah _edge_ adalah _O_ (1), dan menghapus adalah _O_ ( _K_ ) dengan _K_ adalah banyaknya tetangga dari _node_ yang _edge_ -nya dihapus. 

- Memeriksa apakah dua _node_ terhubung oleh _edge_ juga dilakukan dalam _O_ ( _K_ ). 

- Demikian juga untuk mendapatkan daftar tetangga dari _node_ , kompleksitasnya adalah _O_ ( _K_ ). Perhatikan bahwa pencarian daftar tetangga ini adalah cara paling efisien yang mungkin. 

## **_Edge List_** 

Pada _edge list_ , seluruh informasi _edge_ disimpan pada sebuah penampung. Penampung ini berupa struktur data yang juga dapat mendukung operasi simpan, cari, dan hapus data. Untuk pembahasan kali ini, kita akan menggunakan struktur data _array_ sebagai penampungnya. 

Dengan menggunakan _array_ , simpan informasi pasangan _node_ yang terhubung oleh suatu _edge_ . Pada graf yang berbobot, kita juga perlu menyimpan bobot dari _edge_ yang bersangkutan. Jelas bahwa memori yang dibutuhkan adalah _O_ ( _E_ ), dengan _E_ adalah banyaknya _edge_ pada keseluruhan graf. 
Tabel 9.1: Tabel perbandingan operasi dan kompleksitas berbagai representasi graf, dengan catatan _adjacency list_ diimplementasikan dengan _array of dynamic array_ dan _edge list_ diimplementasikan dengan _array_ . 

||_Adj.Matrix_|_Adj.List_|_Edge List_|
|---|---|---|---|
|Tambah_edge_|_O_(1)|_O_(1)|_O_(1)|
|Hapus_edge_|_O_(1)|_O_(_K_)|_O_(_E_)|
|Cek keterhubungan|_O_(1)|_O_(_K_)|_O_(_E_)|
|Daftar tetangga|_O_(_V_)<br>|_O_(_K_)|_O_(_E_)|
|Kebutuhan memori|_O_(_V_ $^{2}$)|_O_(_E_)|_O_(_E_)|
|B<br>A<br>D<br>C|||_⟨A,B⟩,_<br>_⟨A,C⟩,_<br>_⟨A,D⟩,_<br>_⟨B,A⟩,_<br>_⟨C,D⟩_|

![Gambar 9.16: Graf tidak berbobot beserta _edge list_ -ya](/images/pkd/gambar_9_16.png)

*



Gambar 9.16: Graf tidak berbobot beserta _edge list_ -ya*

Untuk graf berbobot, kita juga menyimpan bobot dari setiap _edge_ .

![Gambar 9.17: Graf berbobot beserta _edge list_ -ya.](/images/pkd/gambar_9_17.png)

* 





Gambar 9.17: Graf berbobot beserta _edge list_ -ya.*

Jika diimplementasikan dengan _array_ , maka sifat-sifat _edge list_ adalah: 

- Kompleksitas menambah _edge_ adalah _O_ (1). 

- Kompleksitas menghapus _edge_ dan memeriksa keterhubungan sepasang _node_ adalah _O_ ( _E_ ). 

- Demikian juga untuk mendapatkan daftar tetangga dari _node_ , kompleksitasnya adalah _O_ ( _E_ ). 

## **Perbandingan Representasi Graf** 

Tabel 9.1 menunjukkan ringkasan operasi dan kompleksitas pada graf dengan _V node_ dan _E edge_ untuk berbagai representasi, dengan _K_ adalah banyaknya _node_ yang bertetangga dengan _node_ yang sedang kita periksa. 

Kompleksitas operasi-operasi _adjacency list_ dan _edge list_ yang ditunjukkan Tabel 9.1 bisa jadi lebih efisien, apabila kita menggunakan struktur data yang lebih efisien

![Gambar 9.18: Contoh graf dan urutan penelusurannya dengan DFS. Angka pada _node_ menunjukkan urutan _node_ tersebut dikunjungi. _Node_ 1 dikunjungi pertama, _node_ 2 dikunjungi kedua, dan seterusnya). Anak panah menunjukkan pergerakan pengunjungan _node_ . _Edge_ yang dicetak tebal menyatakan _edge_ yang dilalui oleh penelusuran secara DFS.](/images/pkd/gambar_9_18.png)

* 
Gambar 9.18: Contoh graf dan urutan penelusurannya dengan DFS. Angka pada _node_ menunjukkan urutan _node_ tersebut dikunjungi. _Node_ 1 dikunjungi pertama, _node_ 2 dikunjungi kedua, dan seterusnya). Anak panah menunjukkan pergerakan pengunjungan _node_ . _Edge_ yang dicetak tebal menyatakan _edge_ yang dilalui oleh penelusuran secara DFS.*

dalam penampungan datanya. Sebagai contoh, struktur data _balanced binary search tree_ yang digunakan sebagai penampungan dapat melakukan operasi simpan, cari, dan hapus dalam kompleksitas logaritmik. Struktur data lanjutan seperti _balanced binary search tree_ tidak dibahas pada buku ini. Pembaca yang tertarik dapat mempelajarinya pada buku Introduction to Algorithm.$^{13}$ 

## **Penjelajahan Graf** 

**Penjelajahan graf** merupakan penelusuran _node_ - _node_ pada suatu graf menurut suatu aturan tertentu. Terdapat 2 metode yang dapat digunakan, yaitu **DFS** dan **BFS** . 

## **DFS:** **_Depth-First Search_** 

Penelusuran dilakukan dengan mengutamakan _node_ yang lebih dalam terlebih dahulu ( _depth-first_ ). Misalkan penelusuran secara DFS dimulai dari suatu _node_ . Selama masih terdapat tetangga yang belum dikunjungi, kunjungi tetangga tersebut. Pada _node_ tetangga ini, lakukan pula hal yang serupa. Ketika kita mencapai suatu _node_ yang mana seluruh tetangganya sudah pernah dikunjungi, kembali ke _node_ terakhir yang dikunjungi tepat sebelum _node_ ini dikunjungi. Sebagai contoh, perhatikan Gambar 9.18. Penelusuran akan dilakukan menuju _node_ yang paling dalam, lalu keluar, dan ke _node_ lain yang paling dalam, dan seterusnya. 

Dalam pemrograman, DFS biasa dilakukan dengan rekursi atau struktur data _stack_ . Untuk keperluan implementasi, misalkan: 

- Terdapat _V node_ dan _E edge_ . 

- Setiap _node_ dinomori dari 1 sampai dengan _V_ . 

- _ad j_ ( _x_ ) menyatakan himpunan tetangga dari _node x_ . 

- Terdapat _array visited_ , yang mana _visited_ [ _x_ ] bernilai _true_ hanya jika _x_ telah dikunjungi. 

Contoh implementasi untuk DFS secara rekursif dapat diperhatikan pada Algoritma 43. Implementasi secara iteratif menggunakan struktur data _stack_ ditunjukkan pada Algoritma 
### 44. 

### **Algoritma 43** Penelusuran graf dengan DFS secara rekursif. 

- 1: **procedure** DFS( _curNode_ ) 2: **print** "mengunjungi _curNode_ " 3: _visited_ [ _curNode_ ] _← true_ 

- 4: **for** _ad jNode ∈ ad j_ ( _curNode_ ) **do** 5: **if not** _visited_ [ _ad jNode_ ] **then** 6: DFS( _ad jNode_ ) 7: **end if** 8: **end for** 9: **end procedure** 

**Algoritma 44** Penelusuran graf dengan DFS secara iteratif menggunakan _stack_ . 

- 1: **procedure** DFS( _initialNode_ ) 2: INITIALIZESTACK() _▷_ Inisialisasi sebuah _stack_ kosong. 3: PUSH( _initialNode_ ) 4: _visited_ [ _initialNode_ ] _← true_ 5: **while not** ISEMPTYSTACK() **do** _▷_ ISEMPTYSTACK: bernilai _true_ jika _stack_ kosong. 6: _curNode ←_ TOP() 7: POP() 8: **print** "mengunjungi _curNode_ " 9: **for** _ad jNode ∈ ad j_ ( _curNode_ ) **do** 

- 10: **if not** _visited_ [ _ad jNode_ ] **then** 11: PUSH( _ad jNode_ ) 12: _visited_ [ _ad jNode_ ] _← true_ 13: **end if** 14: **end for** 15: **end while** 16: **end procedure** 

Perhatikan baris ke-12 Algoritma 44. Perubahan nilai _visited_ ini akan menjamin suatu _node_ masuk ke dalam _stack_ paling banyak satu kali. 

## **BFS:** **_Breadth-First Search_** 

Pada BFS, penelusuran _node_ pada graf dilakukan lapis demi lapis. Semakin dekat suatu _node_ dengan _node_ awal, _node_ tersebut akan dikunjungi terlebih dahulu.

![Gambar 9.19: Sebuah graf dan urutan pengunjungan _node_ -nya secara BFS. Angka pada _node_ menunjukkan urutan _node_ tersebut dikunjungi. _Node_ 1 dikunjungi pertama, _node_ 2 dikunjungi kedua, dan seterusnya). Daerah yang dibatasi garis putus-putus menyatakan daerah yang mana setiap _node_ memiliki jarak yang sama kepada _node_ yang dikunjungi pertama. _Edge_ yang dicetak tebal menyatakan _edge_ yang dilalui oleh penelusuran secara BFS.](/images/pkd/gambar_9_19.png)

* 
Gambar 9.19: Sebuah graf dan urutan pengunjungan _node_ -nya secara BFS. Angka pada _node_ menunjukkan urutan _node_ tersebut dikunjungi. _Node_ 1 dikunjungi pertama, _node_ 2 dikunjungi kedua, dan seterusnya). Daerah yang dibatasi garis putus-putus menyatakan daerah yang mana setiap _node_ memiliki jarak yang sama kepada _node_ yang dikunjungi pertama. _Edge_ yang dicetak tebal menyatakan _edge_ yang dilalui oleh penelusuran secara BFS.*

Dalam pemrograman, BFS biasa diimplementasikan dengan bantuan struktur data _queue_ . _Queue_ ini menyimpan daftar _node_ yang akan dikunjungi. Untuk setiap fase, kunjungi _node_ yang terdapat di paling depan _queue_ , dan daftarkan seluruh tetangganya yang belum dikunjungi pada bagian akhir _queue_ . Lakukan hal ini sampai seluruh _node_ terkunjungi. Algoritma 45 menunjukkan implementasi dari BFS. 

**Algoritma 45** Penelusuran graf dengan BFS. 

- 1: **procedure** BFS( _initialNode_ ) 2: INITIALIZEQUEUE() _▷_ Inisialisasi sebuah _queue_ kosong. 3: PUSH( _initialNode_ ) 4: _visited_ [ _initialNode_ ] _← true_ 5: **while not** ISEMPTYQUEUE() **do** _▷_ ISEMPTYQUEUE: bernilai _true_ jika _queue_ kosong. 6: _curNode ←_ FRONT() 7: POP() 8: **print** "mengunjungi _curNode_ " 9: **for** _ad jNode ∈ ad j_ ( _curNode_ ) **do** 

- 10: **if not** _visited_ [ _ad jNode_ ] **then** 11: PUSH( _ad jNode_ ) 12: _visited_ [ _ad jNode_ ] _← true_ 13: **end if** 14: **end for** 15: **end while** 16: **end procedure** 
## **Analisis Kompleksitas DFS dan BFS** 

Baik DFS maupun BFS sama-sama mengunjungi setiap _node_ tepat satu kali, dengan memanfaatkan seluruh _edge_ . Kompleksitas dari kedua metode adalah: 

- $\mathcal{O}(V^2)$, jika digunakan _adjacency matrix_ . 

- _O_ ( _V_ + _E_ ), jika digunakan _adjacency list_ . 

## **Contoh Permasalahan Graf** 

### **Contoh 1** 

Contoh Soal 9.1: Perjalanan Tersingkat 

Di suatu provinsi, terdapat _N_ buah kota. Kota-kota dinomori dari 1 sampai dengan _N_ . Terdapat _E_ ruas jalan yang masing-masing menghubungkan dua kota berbeda. 

Pak Dengklek tinggal di kota A. Suatu hari, beliau ingin pergi ke kota B. Karena sudah tua, Pak Dengklek ingin melewati sesedikit mungkin ruas jalan untuk sampai ke kota B. Tentukan berapa banyak ruas jalan tersedikit yang perlu beliau lewati untuk pergi dari kota A ke kota B! 

Permasalahan ini dapat diselesaikan dengan BFS. Karena sifatnya yang menelusuri _node_ lapis demi lapis, jika suatu _node_ dikunjungi, maka jarak yang ditempuh dari awal sampai _node_ tersebut pasti jarak terpendek. Hal ini selalu benar untuk segala graf tak berbobot; BFS selalu menemukan _shortest path_ dari suatu _node_ ke seluruh _node_ lainnya. Algoritma 46 menunjukkan implementasi solusinya. 

### **Contoh 2** 

Contoh Soal 9.2: Persebaran Informasi 

Bebek-bebek Pak Dengklek merupakan hewan sosial. Apabila seekor bebek mengetahui suatu informasi, dia akan langsung memberitahu seluruh teman-temannya. Diketahui terdapat _N_ ekor bebek di peternakan Pak Dengklek, yang dinomori dari 1 sampai dengan _N_ . 

Pak Dengklek mengetahui _M_ hubungan pertemanan di antara bebek-bebeknya. Masing-masing hubungan ini dinyatakan dengan _ai_ dan _bi_ , yang artinya bebek _ai_ berteman dengan bebek _bi_ . Tentu saja, pertemanan ini berlaku secara dua arah. 

Kini Pak Dengklek memiliki sebuah informasi yang ingin ia sampaikan kepada seluruh bebeknya. Berapa banyak bebek paling sedikit yang Pak Dengklek perlu beritahu tentang informasi ini, sedemikian sehingga seluruh bebek pada akhirnya akan mengetahui informasi tersebut? 

Pada soal ini, kita dapat menyatakan hubungan pertemanan antar bebek sebagai graf tidak berarah dan tidak berbobot dengan _N node_ , dan _M edge_ . Bebek ke- _i_ akan menjadi _node i_ , dan hubungan pertemanan menghubungkan _node_ - _node_ tersebut sebagai _edge_ . 
**Algoritma 46** Solusi Perjalanan Tersingkat menggunakan BFS, sambil mencatat kedalaman pengunjungan suatu _node_ pada _array visitTime_ . 

- 1: **procedure** SHORTESTPATH( _A, B_ ) 2: INITIALIZEQUEUE(). 3: _visitTime ←_ **new integer** [ _V_ + 1] 4: FILLARRAY( _visitTime, −_ 1) _▷_ Inisialisasi _array visitTime_ dengan -1. 5: PUSH( _A_ ) 6: _visitTime_ [ _A_ ] _←_ 0 7: **while not** ISEMPTYQUEUE() **do** 8: _curNode ←_ FRONT() 9: POP() 

- 10: **for** _ad jNode ∈ ad j_ ( _curNode_ ) **do** 11: _▷_ Jika _ad jNode_ belum pernah dikunjungi... 12: **if** _visitTime_ [ _ad jNode_ ] = _−_ 1 **then** 13: PUSH( _ad jNode_ ) 14: _visitTime_ [ _ad jNode_ ] _← visitTime_ [ _curNode_ ]+ 1 15: **end if** 16: **end for** 17: **end while** 18: **return** _visitTime_ [ _B_ ] 19: **end procedure** 

Apabila Pak Dengklek memberi tahu bebek ke- _i_ suatu informasi, banyaknya bebek yang akhirnya akan mengetahui informasi tersebut sama saja dengan _node_ - _node_ yang dapat dikunjungi dari _node i_ . 

Kita dapat menyelesaikan soal ini dengan cara berikut: 

1. Awalnya, seluruh _node_ dianggap belum pernah dikunjungi. 

2. Pilih salah satu _node_ yang belum pernah dikunjungi, lalu lakukan penelusuran mulai dari _node_ tersebut. Seluruh _node_ yang dilalui pada penelusuran ini dianggap telah dikunjungi. 

3. Apabila masih ada _node_ yang belum pernah dikunjungi, lakukan langkah ke-2. Apabila seluruh _node_ telah dikunjungi, laporkan banyaknya penelusuran graf yang dilakukan sebagai jawaban dari persoalan ini. 

Urutan pengunjungan _node_ tidaklah penting, sehingga penelusuran graf yang digunakan dapat berupa DFS atau BFS. Algoritma 47 menggunakan DFS yang diimplementasikan secara rekursif sebagai penelusuran grafnya. 

Permasalahan semacam ini biasa disebut dengan menghitung banyaknya komponen. Sebuah komponen pada graf tidak berbobot merupakan sekumpulan _node_ yang dapat saling mengunjungi satu sama lain, tanpa ada _node_ lain pada graf yang dapat dimasukkan pada kumpulan _node_ ini. Dalam sebuah graf, mungkin saja terdapat beberapa komponen. 
**Algoritma 47** Solusi Persebaran Informasi menggunakan DFS. 

- 1: _visited ←_ **new boolean** [ _MAX_  N_ ] 

2: **procedure** DFS( _curNode_ ) 3: _visited_ [ _curNode_ ] _← true_ 4: **for** _ad jNode ∈ ad j_ ( _curNode_ ) **do** 5: **if not** _visited_ [ _ad jNode_ ] **then** 6: DFS( _ad jNode_ ) 7: **end if** 8: **end for** 9: **end procedure** 10: **function** SOLVE() _▷_ Fungsi utama yang mengembalikan jawaban soal 11: FILLARRAY( _visited, false_ ) 12: _result ←_ 0 13: **for** _i ←_ 1 _, N_ **do** 14: **if not** _visited_ [ _i_ ] **then** 15: DFS( _i_ ) 16: _result ← result_ + 1 17: **end if** 18: **end for** 19: **return** _result_ 20: **end function** 

▶▶ Sekilas Info ◀◀ 

Algoritma penelusuran graf untuk mengunjungi seluruh _node_ pada suatu komponen umumnya disebut dengan _flood fill_ . Secara harfiah, _flood fill_ berarti "pengisian banjir". Nama ini sesuai dengan jalannya algoritma yang seperti air banjir mengalir dari suatu _node_ ke _node_ lainnya yang bertetangga. Pada Algoritma 47, _flood fill_ ditunjukkan pada baris ke-2 sampai dengan baris ke-9. 

### **Contoh 3** 

Contoh Soal 9.3: Kado Iseng 

Sebentar lagi Pak Ganesh berulang tahun. Sebagai teman sepermainan, Pak Dengklek hendak memberikan kado yang berupa tiket konser musisi kesukaannya. Namun, Pak Dengklek tidak ingin semata-mata memberikan tiket ini. Ia berencana untuk membungkusnya dalam kotak, yang akan dimasukkan ke dalam kotak lebih besar, dan dimasukkan lagi ke kotak yang lebih besar, dan seterusnya. 

Di gudang, Pak Dengklek memiliki _N_ kotak yang dapat menampung tiket konsernya, dinomori dari 1 sampai dengan _N_ . Kotak ke- _i_ memiliki ukuran panjang _Pi_ , lebar _Li_ , dan tinggi _Ti_ . Suatu kotak _a_ dapat dimuat ke kotak _b_ apabila dipenuhi _Pa < Pb_ , _La < Lb_ , dan _Ta < Tb_ . Untuk alasan estetika, kotak tidak dapat dirotasi. 
Pak Dengklek ingin agar hadiahnya dibungkus oleh kotak sebanyak mungkin. Bantulah Pak Dengklek menentukan banyaknya lapisan kotak terbesar yang mungkin! 

Pada soal ini, tidak terdapat graf yang terlihat secara eksplisit. Namun, kita dapat memodelkan hubungan antar kotak sebagai graf. Misalkan setiap kotak merepresentasikan sebuah _node_ . Apabila kotak _a_ dapat dimuat di kotak _b_ , berarti terdapat _edge_ dari _a_ ke _b_ . Struktur graf ini akan membentuk sebuah _directed acyclic graph_ . 

Untuk penyelesaian masalahnya, kita dapat mulai dengan ide yang sederhana: pilih suatu kotak, masukkan ke salah satu kotak yang lebih besar, dan ulangi secara rekursif untuk kotak yang lebih besar. Kompleksitas solusi sederhana ini eksponensial terhadap banyaknya kotak, dan tidak efisien. 

Solusi sederhana sebelumnya dapat dibuat lebih baik dengan prinsip _dynamic programming_ . Definisikan fungsi _dp_ ( _a_ ) yang menyatakan banyaknya lapisan kotak maksimum yang dapat dicapai untuk membungkus kotak _a_ . Untuk mencari _dp_ ( _a_ ), coba semua kemungkinan kotak _b_ yang dapat membungkus _a_ (atau dengan kata lain, seluruh tetangga dari _a_ ). Pilih yang memberikan nilai _dp_ ( _b_ ) terbesar, lalu tambahkan dengan 1 karena banyaknya lapisan bertambah. _Base case_ terjadi ketika tidak ada kotak yang dapat membungkus _a_ , atau himpunan tetangga dari _a_ berupa himpunan kosong. Untuk kasus tersebut _dp_ ( _a_ ) = 0. 





Jawaban dari soal ini adalah 1 + _dp_ ( _x_ ), dengan _x_ merupakan salah satu kotak yang memberikan nilai _dp_ terbesar. Kompleksitas dari solusi ini adalah _O_ ( _E_ ).
