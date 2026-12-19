# PKD Bab 11: Algoritma Graf (Shortest Path)

> **Sumber Resmi Materi Teori:** Buku *Pemrograman Kompetitif Dasar* (PKD) - Ikatan Alumni Tim Olimpiade Komputer Indonesia (IA-TOKI).  
> Jalur: **OSN Informatika (Buku PKD & C++)**

---

Setelah Anda memahami cara merepresentasikan dan menyelesaikan persoalan graf sederhana, kini waktunya untuk mempelajari algoritma graf yang lebih rumit. Algoritma yang akan dipelajari pada bab ini adalah penyelesaian untuk permasalahan yang klasik pada graf, yaitu pencarian _shortest path_ dan _Minimum Spanning Tree_ (MST). 

Untuk memulai pembahasan tentang algoritma graf, asumsikan: 

- _V_ menyatakan banyaknya _node_ . 

- _E_ menyatakan banyaknya _edge_ . 

- _w_ [ _a_ ][ _b_ ] menyatakan bobot _edge_ yang menghubungkan _node a_ dengan _node b_ . 

- _Node_ pada graf dinomori dari 1 sampai dengan _V_ . 

- _ad j_ ( _x_ ) menyatakan himpunan _node_ yang merupakan tetangga dari _node x_ . 

## **_Shortest Path_** 

Salah satu persoalan umum yang dihadapi pada permasalahan graf adalah pencarian _shortest path_ (jalur terpendek). Definisi masalah yang diberikan adalah: diberikan graf, cari serangkaian _edge_ yang perlu dilalui mulai dari suatu _node_ menuju suatu _node_ lainnya, sedemikian sehingga jumlah bobot dari _edge_ yang dilalui sekecil mungkin. Pada kasus graf tidak berbobot, kita dapat mengasumsikan bobot setiap _edge_ adalah 1. 

Definisi bobot dan jalur terpendek bergantung pada masalah yang dihadapi. Misalnya bobot _edge_ pada suatu graf yang merepresentasikan kota dan jalan menyatakan waktu tempuh, berarti _shortest path_ menyatakan total waktu tempuh paling sedikit yang diperlukan untuk berpindah dari suatu kota ke kota lainnya. 

Terdapat beberapa algoritma yang menyelesaikan masalah _shortest path_ . Apabila kita diberikan graf yang tidak berbobot, pencarian _shortest path_ dapat menggunakan penelusuran graf secara BFS. Untuk graf berbobot, diperlukan algoritma yang lebih kompleks. Pada bab ini, kita akan mempelajari algoritma Dijkstra, Bellman—Ford, dan Floyd—Warshall. Nama ketiga algoritma tersebut berasal dari nama pencipta-penciptanya. 

## **Dijkstra** 

### **Konsep** 

Algoritma Dijkstra menggunakan konsep _greedy_ untuk menemukan _shortest path_ dari suatu _node_ , misalnya _s_ , ke semua _node_ lainnya. Untuk setiap tahapan, diperlukan pencatatan informasi berikut untuk seluruh _node_ : 

- _dist_ [ _x_ ]: jarak terpendek yang sejauh ini ditemukan untuk mencapai _node x_ dari _node s_ . 

- _visited_ [ _x_ ]: bernilai _true_ apabila suatu _node x_ telah dikunjungi. 

Sebagai tambahan, kita juga dapat mencatat _node_ mana yang dikunjungi sebelum mencapai suatu _node x_ pada _shortest path_ . Kita nyatakan _node_ tersebut sebagai _pred_ [ _x_ ]. Informasi ini diperlukan apabila Anda membutuhkan _edge_ - _edge_ mana yang perlu digunakan pada _shortest path_ .

![Gambar 11.1: Graf berbobot dan tidak berarah.](/images/pkd/gambar_11_1.png)

* 


Gambar 11.1: Graf berbobot dan tidak berarah.*

### ▶▶ Sekilas Info ◀◀ 

Apabila soal yang dihadapi tidak membutuhkan informasi _edge_ - _edge_ yang perlu digunakan pada _shortest path_ , Anda dapat menghemat waktu dan pengetikan kode dengan mengabaikan _pred_ [ _x_ ]. 

Pada awalnya, seluruh _node x_ memiliki nilai _dist_ [ _x_ ] = ∞, dan _visited_ [ _x_ ] = _false_ . Khusus untuk _node s_ , kita mengetahui bahwa jarak terpendek untuk mencapai _s_ dari _s_ sendiri adalah 0. Oleh sebab itu, _dist_ [ _s_ ] = 0. Seluruh nilai _pred_ [ _x_ ] bisa kita isi _−_ 1, sebab tidak diketahui _node_ mana yang dikunjungi sebelum _x_ . 

Setelah inisialisasi selesai dilakukan, jalankan langkah-langkah berikut: 

1. Pilih sebuah _node_ yang belum dikunjungi dan memiliki _dist_ terkecil. Sebut saja _node_ ini sebagai _u_ . 

2. Apabila tidak ada lagi _node_ yang belum dikunjungi, atau _dist_ [ _u_ ] bernilai ∞, artinya tidak ada lagi _node_ yang dapat dikunjungi. Algoritma Dijkstra berakhir. 

3. Karena _u_ dikunjungi, maka set _visited_ [ _u_ ] = _true_ . Kini dipastikan _shortest path_ dari _s_ menuju _u_ adalah _dist_ [ _u_ ]. Diketahui pula _edge ⟨pred_ [ _u_ ] _, u⟩_ merupakan _edge_ yang perlu digunakan pada _shortest path_ ke _u_ . 

4. Untuk setiap _node v_ yang merupakan tetangga dari _u_ , lakukan sebuah proses yang disebut " _relax_ ". Proses _relax_ untuk _node u_ dan _v_ adalah proses untuk memperbaharui jarak terpendek mencapai _v_ , apabila ternyata mencapai _v_ melalui _u_ membutuhkan jarak yang lebih kecil. Dengan kata lain, dilakukan: 

_dist_ [ _v_ ] = min( _dist_ [ _v_ ] _, dist_ [ _u_ ]+ _w_ [ _u_ ][ _v_ ]) 

Setiap kali _dist_ [ _v_ ] mengalami perubahan, ubah nilai _pred_ [ _v_ ] menjadi _u_ . Sebab sejauh ini diketahui bahwa untuk mencapai _v_ pada _shortest path_ , _node_ sebelumnya adalah _u_ . 

5. Kembali ke langkah 1. 

Mari kita simulasikan Dijkstra pada graf berbobot dan tidak berarah yang ditunjukkan pada Gambar 11.1. Misalnya _node_ permulaan adalah 1, sehingga kita hendak mencari _shortest path_ dari 1 ke semua _node_ lainnya. Gambar 11.2 sampai Gambar 11.7 menunjukkan simulasi Dijkstra pada graf tersebut. 

Gambar 11.7 menunjukkan _shortest path_ mulai dari _node_ 1 ke seluruh _node_ lainnya. Anda dapat melihat kebenaran hasil algoritma Dijkstra dengan membandingkannya dengan 


||**1**|2|3|4|5|
|---|---|---|---|---|---|
|_dist_|**0**|∞|∞|∞|∞|
|_visited_|_F_|_F_|_F_|_F_|_F_|
|_pred_|_−_1|_−_1|_−_1|_−_1|_−_1|

![Gambar 11.2: Tahap 1: Lakukan inisialisasi untuk seluruh data _node_ . Perhatikan perbedaan nilai inisialisasi untuk _node_ permulaan, yaitu _node_ 1.](/images/pkd/gambar_11_2.png)

*



- Gambar 11.2: Tahap 1: Lakukan inisialisasi untuk seluruh data _node_ . Perhatikan perbedaan nilai inisialisasi untuk _node_ permulaan, yaitu _node_ 1.*

![Gambar 11.3: Tahap 2: _Node_ yang belum dikunjungi dan memiliki nilai _dist_ terkecil adalah 1. Tandainya dengan _visited_ [1] = _true_ , dan _relax_ seluruh tetangganya.](/images/pkd/gambar_11_3.png)

*









- Gambar 11.3: Tahap 2: _Node_ yang belum dikunjungi dan memiliki nilai _dist_ terkecil adalah 1. Tandainya dengan _visited_ [1] = _true_ , dan _relax_ seluruh tetangganya.*





||1|**2**|3|4|5|
|---|---|---|---|---|---|
|_dist_|0|**2**|6|3|7|
|_visited_|_T_|**T**|_F_|_F_|_F_|
|_pred_|_−_1|**1**|1|1|2|

![Gambar 11.4: Tahap 3: _Node_ yang belum dikunjungi dan memiliki nilai _dist_ terkecil adalah 2. Tandainya dengan _visited_ [2] = _true_ , dan _relax_ seluruh tetangganya. Hanya _node_ 5 yang mengalami perubahan _dist_ . Kini diketahui pula bahwa _edge ⟨_ 1 _,_ 2 _⟩_ merupakan bagian dari _shortest path_ ke 2.](/images/pkd/gambar_11_4.png)

*



- Gambar 11.4: Tahap 3: _Node_ yang belum dikunjungi dan memiliki nilai _dist_ terkecil adalah 2. Tandainya dengan _visited_ [2] = _true_ , dan _relax_ seluruh tetangganya. Hanya _node_ 5 yang mengalami perubahan _dist_ . Kini diketahui pula bahwa _edge ⟨_ 1 _,_ 2 _⟩_ merupakan bagian dari _shortest path_ ke 2.*


||1|2|3|**4**|5|
|---|---|---|---|---|---|
|_dist_|0|2|5|**3**|7|
|_visited_|_T_|_T_|_F_|**T**|_F_|
|_pred_|_−_1|1|4|**1**|2|

![Gambar 11.5: Tahap 4: _Node_ yang belum dikunjungi dan memiliki nilai _dist_ terkecil adalah 4. Ubah nilai _visited_ dan _relax_ seluruh tetangganya. _Node_ 3 mengalami perubahan _dist_ .](/images/pkd/gambar_11_5.png)

*



- Gambar 11.5: Tahap 4: _Node_ yang belum dikunjungi dan memiliki nilai _dist_ terkecil adalah 4. Ubah nilai _visited_ dan _relax_ seluruh tetangganya. _Node_ 3 mengalami perubahan _dist_ .*





||1|2|**3**|4|5|
|---|---|---|---|---|---|
|_dist_|0|2|**5**|3|6|
|_visited_|_T_|_T_|**T**|_T_|_F_|
|_pred_|_−_1|1|**4**|1|3|

![Gambar 11.6: Tahap 5: _Node_ yang belum dikunjungi dan memiliki nilai _dist_ terkecil adalah 3. Ubah nilai _visited_ dan _relax_ seluruh tetangganya. Hanya _node_ 5 yang mengalami perubahan _dist_ .](/images/pkd/gambar_11_6.png)

*



- Gambar 11.6: Tahap 5: _Node_ yang belum dikunjungi dan memiliki nilai _dist_ terkecil adalah 3. Ubah nilai _visited_ dan _relax_ seluruh tetangganya. Hanya _node_ 5 yang mengalami perubahan _dist_ .*





||1|2|3|4|**5**|
|---|---|---|---|---|---|
|_dist_|0|2|5|3|**6**|
|_visited_|_T_|_T_|_T_|_T_|**T**|
|_pred_|_−_1|1|4|1|**3**|

![Gambar 11.7: Tahap 6: Satu-satunya _node_ yang belum dikunjungi adalah 5. Ubah nilai _visited_ dan _relax_ seluruh tetangganya. Algoritma selesai.](/images/pkd/gambar_11_7.png)

*



- Gambar 11.7: Tahap 6: Satu-satunya _node_ yang belum dikunjungi adalah 5. Ubah nilai _visited_ dan _relax_ seluruh tetangganya. Algoritma selesai.*

![Gambar 11.8: Contoh graf yang mengakibatkan algoritma Dijkstra gagal. _Shortest path_ dari 1 ke 4 yang dihasilkan algoritma Dijkstra adalah melalui 1, 3, lalu 4 dengan jarak total 7. Padahal, melalui 1, 2, lalu 4 memiliki jarak total 1.](/images/pkd/gambar_11_8.png)

*


Gambar 11.8: Contoh graf yang mengakibatkan algoritma Dijkstra gagal. _Shortest path_ dari 1 ke 4 yang dihasilkan algoritma Dijkstra adalah melalui 1, 3, lalu 4 dengan jarak total 7. Padahal, melalui 1, 2, lalu 4 memiliki jarak total 1.*

### pencarian _shortest path_ secara manual. 

Sifat algoritma Dijkstra yang pada setiap tahapnya selalu memilih _node_ berjarak tempuh terkecil merupakan suatu bentuk _greedy_ . Diasumsikan bahwa pengutamaan perjalanan yang jarak tempuhnya terkecil saat itu akan menghasilkan _shortest path_ yang benar. Hal ini akan selalu benar untuk graf yang tidak memiliki bobot negatif. Untuk kasus graf yang memiliki bobot negatif, asumsi ini tidak lagi memberikan _shortest path_ yang optimal. Sebab mungkin saja terdapat suatu jalur yang jarak tempuhnya sangat besar, tetapi pada akhirnya akan melewati _edge_ dengan bobot negatif yang besar pula. Perhatikan Gambar 11.8 untuk lebih jelasnya. 

### **Implementasi** 

Algoritma 62 menunjukkan implementasi untuk algoritma Dijkstra. Representasi graf yang cocok untuk digunakan adalah _adjacency list_ , sehingga pencacahan seluruh tetangga dari suatu _node_ efisien. 

Untuk mencetak _edge_ - _edge_ yang perlu dilalui untuk mencapai suatu _node x_ dari _node_ permulaan (yaitu _s_ ), cukup lakukan penelusuran dari _x_ ke belakang menggunakan informasi _pred_ [ _x_ ] sampai mencapai _s_ . Algoritma pencariannya ditunjukkan pada Algoritma 63. Waspadai bahwa belum tentu semua _node x_ dapat dikunjungi dari _s_ . Ketika hal ini terjadi, _pred_ [ _x_ ] masih tetap bernilai _−_ 1. 

Untuk kasus terburuk, seluruh _node_ dapat dicapai dari _s_ sehingga terdapat _V_ iterasi. Pada setiap iterasi, dilakukan pencarian _node_ untuk di- _relax_ dan proses _relax_ . Algoritma 62 menunjukkan pencarian _node_ untuk di- _relax_ yang diimplementasikan dengan _linear search_ , sehingga kompleksitas sekali pencariannya adalah _O_ ( _V_ ). Untuk proses _relax_ sendiri, total kompleksitasnya ketika seluruh _node_ di- _relax_ adalah _O_ ( _E_ ). Kompleksitas total untuk implementasi ini adalah _O_ ( _V_$^{2}$ + _E_ ). Kompleksitas ini juga dapat dituliskan sebagai $\mathcal{O}(V^2)$ saja, sebab banyaknya _edge_ dibatasi oleh _V_$^{2}$ . 

### **Optimisasi dengan** **_heap_** 

Pencarian _node_ untuk di- _relax_ sebenarnya merupakan pencarian nilai terkecil dari suatu kumpulan. Kita dapat menggunakan struktur data _heap_ untuk membuat pencarian ini lebih efisien, yaitu _O_ (log _V_ ) per pencarian. 

_Heap_ yang kita perlukan adalah _min_ - _heap_ , yang menyimpan daftar _node_ yang terurut berdasarkan jarak tempuh sejauh ini. Untuk mempermudah implementasi, kita dapat membuat _heap_ yang dapat menyimpan elemen berupa pasangan data _⟨ jarak, node⟩_ . Setiap kali jarak tempuh suatu _node_ diperbaharui, masukkan datanya ke dalam _heap_ . Hal ini 
### **Algoritma 62** Implementasi algoritma Dijkstra. 

|1: **f**|**unction**DIJKSTRA(_s_)|
|---|---|
|2:|_dist ←_**new integer**[_V_+1]<br>|
|3:|_visited ←_**new boolean**[_V_+1]<br>|
|4:|_pred ←_**new integer**[_V_+1]<br>|
|5:|FILLARRAY(_dist,_∞)<br>|
|6:|FILLARRAY(_visited, false_)<br>|
|7:|FILLARRAY(_pred,−_1)|
|8:|_dist_[_s_]_←_0|
|9:|**while**_true_**do**<br>_▷_Perulangan ini akan diakhiri dengan_break_|
|10:|_u ←−_1|
|11:|_minDist ←_∞|
|12:|**for**_i ←_1_, V_ **do**<br>_▷_Cari_node_ yang belum dikunjungi dan memiliki_dist_ terkecil|
|13:|**if**(**not**_visited_[_i_])_∧_(_dist_[_i_]_< minDist_)**then**|
|14:|_u ←i_<br>|
|15:|_minDist ←dist_[_i_]|
|16:|**end if**<br>|
|17:|**end for**|
|18:|**if**(_u_=_−_1)_∨_ISINFINITE(_dist_[_u_])**then**|
|19:|**break**<br>_▷_Akhiri perulangan_while_|
|20:|**end if**|
|21:|_visited_[_u_]_←true_<br>|
|22:|**for**_v ∈ad j_(_u_)**do**<br>_▷_Lakukan_relax_ untuk semua tetangga_u_<br>|
|23:|**if**_dist_[_v_]_> dist_[_u_]+_w_[_u_][_v_]**then**<br>|
|24:|_dist_[_v_] =_dist_[_u_]+_w_[_u_][_v_]<br>|
|25:|_pred_[_v_] =_u_|
|26:|**end if**|
|27:|**end for**|
|28:|**end while**|
|29:|**return**_dist_<br>_▷_Kembalikan tabel_shortest path_ yang bermula dari_s_|
|30: **e**|**nd function**|



**Algoritma 63** Mencetak _edge_ - _edge_ yang dilalui untuk mencapai _node x_ . 

```pascal
1:   procedure PRINTPATH( x )
2:       if ( pred [ x ] = − 1) ∧ ( x̸ = s ) then
3:           print "Tidak ada jalan"
4:       else if pred [ x ] ̸ = − 1 then
5:           PRINTPATH( pred [ x ])
6:           print pred [ x ], x
7:       end if
8:   end procedure
```

** 
memungkinkan _heap_ menyimpan beberapa _node_ yang sama dengan jarak yang berbeda. Tidak menjadi masalah, sebab ketika hasil _pop heap_ adalah _node_ yang sudah dikunjungi, kita cukup mengabaikannya. Algoritma 64 menunjukkan implementasi yang dioptimisasi dengan _heap_ . 

**Algoritma 64** Implementasi algoritma Dijkstra dengan optimisasi _heap_ . 

```pascal
1:   function DIJKSTRA( s )
2:       dist ← new integer [ V + 1]
3:       visited ← new boolean [ V + 1]
4:       pred ← new integer [ V + 1]
5:       FILLARRAY( dist, ∞)
6:       FILLARRAY( visited, false )
7:       FILLARRAY( pred, − 1)
8:       INITIALIZEHEAP() ▷ Buat sebuah min-heap
9:       PUSH( ⟨ 0 , s⟩ ) ▷ Masukkan node s dengan jarak tempuh 0 ke dalam heap
10:      dist [ s ] ← 0
11:      while not ISEMPTYHEAP() do
12:          ⟨curDist, u⟩← POP() ▷ Dapatkan node yang jarak tempuhnya terkecil
13:          if not visited [ u ] then ▷ Hanya proses apabila u belum dikunjungi
14:          visited [ u ] ← true
15:          for v ∈ ad j ( u ) do ▷ Lakukan relax untuk semua tetangga u
16:          if dist [ v ] > dist [ u ]+ w [ u ][ v ] then
17:              dist [ v ] = dist [ u ]+ w [ u ][ v ]
18:              pred [ v ] = u
19:              PUSH( ⟨dist [ v ] , v⟩ ) ▷ Masukkan jarak dan node yang diperbaharui ke heap
20:          end if
21:      end for
22:  end if
23:  end while
24:  return dist
25:  end function
```

** 

Optimisasi ini membuat kompleksitas algoritma Dijkstra berjalan dalam _O_ (( _V_ + _E_ ) log _V_ ). 

## **Bellman—Ford** 

### **Konsep** 

Untuk mengatasi kekurangan algoritma Dijkstra pada graf dengan bobot negatif, kita dapat menggunakan algoritma Bellman—Ford. Algoritma ini menerima input berupa graf dan sebuah _node_ awal, misalnya _s_ , dan mengembalikan _shortest path_ dari _s_ ke seluruh _node_ lainnya. Algoritma ini juga memberikan kemampuan tambahan berupa pendeteksian _negative cycle_ . 

_Negative cycle_ merupakan _cycle_ pada graf berbobot yang jumlah bobotnya negatif. Ketika _negative cycle_ dapat dicapai dari suatu _node_ awal dan dapat menuju ke suatu _node_

![Gambar 11.9: Contoh graf yang memiliki _negative cycle_ , yaitu [2 _,_ 3 _,_ 4]. _Shortest path_ dari 1 ke 5 tidak terdefinisi karena adanya _negative cycle_ .](/images/pkd/gambar_11_9.png)

* 


Gambar 11.9: Contoh graf yang memiliki _negative cycle_ , yaitu [2 _,_ 3 _,_ 4]. _Shortest path_ dari 1 ke 5 tidak terdefinisi karena adanya _negative cycle_ .*

akhir, maka _shortest path_ dari kedua _node_ tersebut menjadi tidak terdefinisi. Sebab, perjalanan dari _node_ awal ke _node_ akhir dapat berputar-putar di _negative cycle_ sambil terus mengurangi bobot perjalanannya. Gambar 11.9 menunjukkan contoh graf dengan _negative cycle_ . 

Ide dari algoritma Bellman—Ford adalah terus menerus melakukan proses _relax_ , sampai pada akhirnya tidak ada perubahan bobot perjalanan dan _shortest path_ yang benar ditemukan. Observasi yang dimanfaatkan algoritma ini adalah, _shortest path_ dari suatu _node_ ke _node_ lainnya dipastikan tidak melibatkan lebih dari _V −_ 1 _edge_ . Artinya apabila sebanyak _V −_ 1 kali seluruh _edge_ di- _relax_ , maka seluruh _shortest path_ akan ditemukan. Dengan demikian, algoritma ini dapat disimpulkan menjadi: sebanyak _V −_ 1 kali, _relax_ seluruh _edge_ . 

Untuk mendeteksi keberadaan _negative cycle_ , kita dapat melakukan _relax_ tambahan sebanyak satu kali. Jika masih terdapat bobot perjalanan yang berubah, dipastikan perubahan itu disebabkan oleh _negative cycle_ . 

### **Implementasi** 

Representasi graf yang cocok digunakan adalah _edge list_ atau _adjacency list_ , untuk mendapatkan informasi seluruh _edge_ secara efisien. Algoritma 65 menunjukkan implementasinya, sementara Algoritma 66 menunjukkan fungsi tambahan untuk mendeteksi keberadaan _negative cycle_ . 

Terdapat _V −_ 1 tahapan relaksasi _edge_ , yang mana setiap relaksasi bekerja dalam _O_ ( _E_ ). Secara jelas, kita dapat memperhatikan bahwa kompleksitas algoritma Bellman— Ford adalah _O_ ( _VE_ ). Meskipun lebih lambat daripada Dijkstra, algoritma ini bersifat lebih umum. 

## **Floyd—Warshall** 

### **Konsep** 

Kadang-kadang, kita membutuhkan informasi _shortest path_ dari setiap _node_ ke setiap _node_ lainnya pada suatu graf. Selain dengan menjalankan Dijkstra atau Bellman—Ford satu per satu untuk setiap _node_ , kita juga dapat menggunakan algoritma Floyd—Warshall. 

Konsep dari algoritma ini adalah _dynamic programming_ . Definisikan sebuah fungsi _f_ ( _i, j, k_ ) yang menyatakan jarak terpendek untuk berpindah dari _node i_ ke _node j_ , dengan 
**Algoritma 65** Implementasi algoritma Bellman—Ford. 

- 1: **function** BELLMAN-FORD( _s_ ) 2: _dist ←_ **new integer** [ _V_ + 1] 

- 3: FILLARRAY( _dist,_ ∞) 4: _dist_ [ _s_ ] _←_ 0 5: **for** _i ←_ 1 _, V −_ 1 **do** 6: **for** _⟨u, v⟩∈ edgeList_ **do** 7: **if** _dist_ [ _v_ ] _> dist_ [ _u_ ]+ _w_ [ _u_ ][ _v_ ] **then** 8: _dist_ [ _v_ ] = _dist_ [ _u_ ]+ _w_ [ _u_ ][ _v_ ] 9: **end if** 

- 10: **end for** 11: **end for** 12: **return** _dist_ 13: **end function** 

- **Algoritma 66** Pendeteksian _negative cycle_ dengan memanfaatkan hasil pencarian _shortest path_ menggunakan Bellman—Ford. 1: **function** HASNEGATIVECYCLE( _s_ ) 2: _dist ←_ BELLMAN-FORD( _s_ ) 3: **for** _⟨u, v⟩∈ edgeList_ **do** 4: **if** _dist_ [ _v_ ] _> dist_ [ _u_ ]+ _w_ [ _u_ ][ _v_ ] **then** 5: **return** _true_ 6: **end if** 7: **end for** 8: **return** _false_ 9: **end function** 
hanya menggunakan _node_ - _node_ perantara _{_ 1 _,_ 2 _,_ 3 _,..., k}_ . Nilai dari _f_ ( _i, j, k_ ) merupakan salah satu yang terkecil dari: 

- Jarak terpendek dari _i_ ke _j_ , apabila tidak menggunakan _k_ sebagai perantaranya. Nilai ini sama dengan _f_ ( _i, j, k −_ 1). 

- Jarak terpendek dari _i_ ke _j_ , apabila _k_ digunakan sebagai perantaranya. Jaraknya adalah jarak _i_ ke _k_ , ditambah _k_ ke _j_ , dengan masing-masing hanya boleh menggunakan _{_ 1 _,_ 2 _,_ 3 _,..., k −_ 1 _}_ sebagai perantaranya. Nilai ini sama dengan _f_ ( _i, k, k −_ 1)+ _f_ ( _k, j, k −_ 1). 

Kasus ketika perpindahan _i_ ke _j_ tidak boleh menggunakan perantara menjadi _base case_ . Kasus ini terjadi ketika _k_ = 0, yang artinya _node_ perantara yang boleh digunakan berupa himpunan kosong. Pada kasus ini, _f_ ( _i, j,_ 0) = _w_ [ _i_ ][ _j_ ]. 

Dengan demikian, dapat dirumuskan DP berikut: 





_Shortest path_ dari _node s_ ke _node t_ dinyatakan pada _f_ ( _s,t,V_ ). 

### **Implementasi** 

Seperti DP umumnya, kita dapat menggunakan _top-down_ atau _bottom-up_ . Implementasi yang biasa digunakan adalah versi _bottom-up_ menggunakan optimisasi _flying table_ , karena pendek dan mudah ditulis. Optimisasi _flying table_ dapat dilakukan sebab perhitungan DP _f_ ( ,_  , k_ ) hanya membutuhkan informasi _f_ ( ,_  , k −_ 1). Representasi graf yang mudah digunakan adalah _adjacency matrix_ . Algoritma 67 menunjukkan implementasinya. 

Terlihat jelas bahwa kompleksitas waktunya adalah $\mathcal{O}(V^3)$. Meskipun lebih lambat daripada menggunakan algoritma Dijkstra atau Bellman—Ford satu per satu, Floyd— Warshall memiliki kelebihan dalam kemudahan implementasinya. Cukup dengan tiga lapis _for ... loop_ , _shortest path_ antar setiap _node_ ditemukan. Algoritma ini cocok digunakan apabila hanya terdapat sedikit _node_ , dan Anda hendak menghemat waktu pengetikan kode. 

## **_Minimum Spanning Tree_** 

Persoalan lainnya yang cukup klasik pada permasalahan graf adalah mencari **Minimum Spanning Tree** pada graf berbobot tidak berarah. **Spanning Tree** dari suatu graf adalah subgraf yang mana seluruh _node_ pada graf tersebut terhubung dan membentuk _tree_ . 

Perhatikan contoh pada Gambar 11.10. Kita diberikan sebuah graf seperti pada gambar (a). Untuk membentuk _spanning tree_ , kita akan memilih beberapa _edge_ dari graf asli sedemikian sehingga _edge_ yang diambil membentuk _tree_ yang menghubungkan semua _node_ . Gambar (b) merupakan contoh _spanning tree_ yang didapat dengan mengambil _edge_ [ _⟨_ 1 _,_ 4 _⟩, ⟨_ 2 _,_ 4 _⟩, ⟨_ 3 _,_ 4 _⟩, ⟨_ 4 _,_ 5 _⟩_ ]. Sementara itu, gambar (c) bukanlah merupakan _spanning tree_ dari (a) karena subgraf yang dihasilkan tidak membentuk _tree_ . Gambar (d) juga bukanlah _spanning tree_ dari (a) karena ada salah satu _node_ yang tidak terhubung, yaitu _node_ 1. 
**Algoritma 67** Implementasi algoritma Floyd—Warshall dengan DP _bottom-up_ .

![Gambar 11.10: Diberikan suatu graf seperti pada gambar (a). Gambar (b) merupakan salah satu _spanning tree_ dari (a), namun (c) dan (d) bukanlah _spanning tree_ dari (a).](/images/pkd/gambar_11_10.png)

* 









Gambar 11.10: Diberikan suatu graf seperti pada gambar (a). Gambar (b) merupakan salah satu _spanning tree_ dari (a), namun (c) dan (d) bukanlah _spanning tree_ dari (a).*

![Gambar 11.11: Diberikan suatu graf berbobot seperti pada gambar (a). Gambar (b) merupakan contoh MST dari (a), namun (b) bukanlah MST dari (a).](/images/pkd/gambar_11_11.png)

*


Gambar 11.11: Diberikan suatu graf berbobot seperti pada gambar (a). Gambar (b) merupakan contoh MST dari (a), namun (b) bukanlah MST dari (a).*

_Minimum Spanning Tree_ (MST) adalah _spanning tree_ pada graf berbobot yang mana total bobot dari seluruh _edge_ pada _spanning tree_ tersebut minimum. Perhatikan ilustrasi pada Gambar 11.11. Misalkan diberikan graf berbobot seperti pada gambar (a). Gambar (b) dan (c) merupakan _spanning tree_ dari (a), namun total bobot dari _spanning tree_ (b) merupakan yang minimum dari seluruh kemungkinan _spanning tree_ . Maka (b) adalah MST dari (a). 

Kita akan mempelajari 2 algoritma untuk mencari MST pada suatu graf berbobot, yaitu algoritma Prim dan algoritma Kruskal. Kedua algoritma ini bekerja dengan memanfaatkan konsep _greedy_ . 

## **Prim** 

Cara kerja Prim serupa dengan cara kerja Dijkstra. Mula-mula, kita asumsikan seluruh _node_ tidak terhubung satu sama lain. Setelah itu, kita akan memilih sembarang _node_ sebagai _node_ pertama pada _tree_ yang akan kita bentuk. Kemudian, kita akan melakukan ekspansi pada _tree_ solusi dengan cara memilih _node_ satu per satu untuk digabungkan ke _tree_ solusi, hingga seluruh _node_ masuk ke dalam _tree_ . 

Untuk mengimplementasikan algoritma Prim, kita definisikan variabel berikut: 

- _dist_ [ _x_ ]: bobot terkecil yang dapat dipakai untuk menghubungkan _node_ x ke _tree_ . 

- _visited_ [ _x_ ]: bernilai _true_ jika _node_ x sudah masuk ke dalam _tree_ solusi, dan _false_ jika belum. 

Umumnya, soal MST hanya meminta Anda mencari total bobot dari MST saja. Namun, jika Anda juga memerlukan _edge_ solusi, maka Anda harus mendefinisikan variabel baru _pred_ [ _x_ ] yang menyatakan tetangga dari _node x_ yang menghubungkan _x_ dengan _tree_ solusi. 


||1|2|3|4|5|
|---|---|---|---|---|---|
|_dist_|0|∞|∞|∞|∞|
|_visited_|_T_|_F_|_F_|_F_|_F_|
|_pred_|_−_1|_−_1|_−_1|_−_1|_−_1|

![Gambar 11.12: Tahap 1: Bentuk awal graf beserta isi tabel _dist_ dan _visited_ . Kita memulai dari _node_ 1, maka tandai _visited_ [1] = _true_ serta _dist_ [1] = 0.](/images/pkd/gambar_11_12.png)

*



- Gambar 11.12: Tahap 1: Bentuk awal graf beserta isi tabel _dist_ dan _visited_ . Kita memulai dari _node_ 1, maka tandai _visited_ [1] = _true_ serta _dist_ [1] = 0.*





||**1**|2|3|4|5|
|---|---|---|---|---|---|
|_dist_|**0**|∞|6|5|∞|
|_visited_|**T**|_F_|_F_|_F_|_F_|
|_pred_|_−_**1**|_−_1|1|1|_−_1|

![Gambar 11.13: Tahap 2: Lakukan proses _relax_ terhadap _node_ 1. Selanjutnya memilih _node_ yang belum dikunjungi dengan nilai _dist_ terendah untuk ekspansi, yaitu _node_ 4. Catatan: perubahan nilai pada tabel karena proses _relax_ dicetak dengan warna biru dan digaris bawah.](/images/pkd/gambar_11_13.png)

*



- Gambar 11.13: Tahap 2: Lakukan proses _relax_ terhadap _node_ 1. Selanjutnya memilih _node_ yang belum dikunjungi dengan nilai _dist_ terendah untuk ekspansi, yaitu _node_ 4. Catatan: perubahan nilai pada tabel karena proses _relax_ dicetak dengan warna biru dan digaris bawah.*

Awalnya kita set nilai ini dengan _−_ 1 karena masih belum diketahui _node_ mana yang menghubungkan _x_ . 

Sesuai definisi, pada mulanya seluruh _visited_ [ _i_ ] bernilai _false_ . Selain itu, seluruh _node x_ memiliki nilai _dist_ [ _x_ ] = ∞. Kita mulai dengan mengambil sembarang _node_ untuk dijadikan _node_ pertama dari _tree_ solusi. Untuk memudahkan, Anda dapat memilih _node_ berindeks 1. Khusus untuk _node_ pertama ini, kita juga set _dist_ -nya menjadi 0. Untuk setiap _node u_ yang mana _u_ baru saja dimasukkan ke dalam _tree_ solusi, maka kita akan melakukan proses _relax_ sebagai berikut: 

_dist_ [ _v_ ] = min( _dist_ [ _v_ ] _, w_ [ _u_ ][ _v_ ]), untuk setiap _v ∈ ad j_ ( _u_ ) dan _visited_ [ _v_ ] = _false_ 

Jika kita mengubah nilai _dist_ [ _v_ ], maka kita perlu mengubah nilai _pred_ [ _v_ ] = _u_ , karena _edge_ dengan bobot terkecil saat ini untuk menghubungkan _v_ adalah dengan melalui _u_ . 

Kemudian, proses pemilihan ekspansi _tree_ solusi dilakukan dengan memilih suatu _node x_ yang mana _visited_ [ _x_ ] = _false_ dan _dist_ [ _x_ ] minimum. Proses _relax_ akan diulangi lagi hingga seluruh _node_ masuk ke dalam solusi. Gambar 11.12 sampai Gambar 11.17 mengilustrasikan cara kerja Prim. 

Setelah menjalankan algoritma Prim, kita dapat mengetahui total bobot dari MST dengan menghitung total nilai pada tabel _dist_ . Pada kasus ini, total bobotnya adalah 10. Untuk mendapatkan _edge_ - _edge_ solusi MST, cukup lihat tabel _pred_ . Untuk setiap _node u_ , jika nilai _pred_ [ _u_ ] tidaklah _−_ 1, maka _edge ⟨u, pred_ [ _u_ ] _⟩_ masuk dalam solusi MST. Pada kasus 


||1|2|3|**4**|5|
|---|---|---|---|---|---|
|_dist_|0|4|2|**5**|2|
|_visited_|_T_|_F_|_F_|**T**|_F_|
|_pred_|_−_1|4|4|**1**|4|

![Gambar 11.14: Tahap 3: Lakukan proses _relax_ terhadap _node_ 4. Selanjutnya memilih _node_ yang belum dikunjungi dengan nilai _dist_ terendah untuk ekspansi. Ada 2 kandidat, kita bebas memilih yang mana saja. Misal kita pilih _node_ 3.](/images/pkd/gambar_11_14.png)

*



- Gambar 11.14: Tahap 3: Lakukan proses _relax_ terhadap _node_ 4. Selanjutnya memilih _node_ yang belum dikunjungi dengan nilai _dist_ terendah untuk ekspansi. Ada 2 kandidat, kita bebas memilih yang mana saja. Misal kita pilih _node_ 3.*





||1|2|**3**|4|5|
|---|---|---|---|---|---|
|_dist_|0|1|**2**|5|2|
|_visited_|_T_|_F_|**T**|_T_|_F_|
|_pred_|_−_1|3|**4**|1|4|

![Gambar 11.15: Tahap 4: Lakukan proses _relax_ terhadap _node_ 3. Selanjutnya memilih _node_ yang belum dikunjungi dengan nilai _dist_ terendah untuk ekspansi, yaitu _node_ 2.](/images/pkd/gambar_11_15.png)

*



- Gambar 11.15: Tahap 4: Lakukan proses _relax_ terhadap _node_ 3. Selanjutnya memilih _node_ yang belum dikunjungi dengan nilai _dist_ terendah untuk ekspansi, yaitu _node_ 2.*





||1|**2**|3|4|5|
|---|---|---|---|---|---|
|_dist_|0|**1**|2|5|2|
|_visited_|_T_|**T**|_T_|_T_|_F_|
|_pred_|_−_1|**3**|4|1|4|

![Gambar 11.16: Tahap 5: Lakukan proses _relax_ terhadap _node_ 2. Selanjutnya memilih _node_ yang belum dikunjungi dengan nilai _dist_ terendah untuk ekspansi, yaitu _node_ 5.](/images/pkd/gambar_11_16.png)

*



- Gambar 11.16: Tahap 5: Lakukan proses _relax_ terhadap _node_ 2. Selanjutnya memilih _node_ yang belum dikunjungi dengan nilai _dist_ terendah untuk ekspansi, yaitu _node_ 5.*

![Gambar 11.17: Tahap 6: Lakukan proses _relax_ terhadap _node_ 5. Karena semua nilai pada _visited_ sudah _true_ , maka algoritma selesai.](/images/pkd/gambar_11_17.png)

*


Gambar 11.17: Tahap 6: Lakukan proses _relax_ terhadap _node_ 5. Karena semua nilai pada _visited_ sudah _true_ , maka algoritma selesai.*

ini, _edge_ yang masuk dalam solusi MST adalah [ _⟨_ 1 _,_ 3 _⟩, ⟨_ 2 _,_ 4 _⟩, ⟨_ 5 _,_ 1 _⟩, ⟨_ 2 _,_ 4 _⟩_ ]. 

### **Kompleksitas Prim** 

Mari kita analisa kompleksitas algoritma Prim. Pada mulanya, semua _node_ kecuali _node_ awal tidak termasuk di dalam _tree_ . Pada setiap iterasi pemilihan _node_ , tepat satu buah _node_ akan masuk ke dalam _tree_ . Dengan demikian, akan ada tepat _O_ ( _V_ ) pemilihan _node_ . Jika pemilihan diimplementasikan secara naif dengan mencari _node_ tersebut secara linear, maka kompleksitas total pemilihan _node_ adalah $\mathcal{O}(V^2)$. Pada setiap pemilihan _node_ , terjadi proses _relax_ . Secara total, setiap _edge_ akan mengalami _relax_ sebanyak 2 kali, sehingga kompleksitas akhir algoritma Prim adalah _O_ ( _V_$^{2}$ + _E_ ). 

Serupa dengan Dijkstra, kita dapat melakukan optimasi pemilihan _edge_ dengan memanfaatkan struktur data _heap_ , sehingga setiap operasi pemilihan _edge_ memiliki kompleksitas _O_ (log _V_ ). Dengan demikian, kompleksitas total algoritma Prim adalah _O_ (( _V_ + _E_ ) log _V_ ). 

### **Implementasi** 

Secara implementasi, Algoritma Prim sangat serupa dengan algoritma Dijkstra. Perbedaan mendasarnya adalah pada setiap pengunjungan _node_ , kita tidak menghitung jarak total dari _node_ awal, melainkan hanya bobot pada _edge_ -nya saja. Algoritma 69 merupakan prosedur untuk mencetak _edge_ - _edge_ solusi. 

### ▶▶ Sekilas Info ◀◀ 

Dengan menguasai algoritma Dijkstra terlebih dahulu, Anda akan dapat mempelajari algoritma Prim dengan relatif mudah. 

## **Kruskal** 

Algoritma Kruskal merupakan algoritma alternatif untuk mencari MST. Kruskal memulai dengan masing-masing _node_ membentuk _tree_ tersendiri, kemudian menggabungkan _tree_ - _tree_ tersebut dengan terus menambahkan _edge_ berbobot terkecil, sampai seluruh _node_ pada graf terhubung dengan sebuah _tree_ . 
- **Algoritma 68** Implementasi algoritma Prim dengan optimisasi _heap_ . 1: **function** PRIM( _s_ ) 2: _cost ←_ 0 3: _dist ←_ **new integer** [ _V_ + 1] 4: _visited ←_ **new boolean** [ _V_ + 1] 5: _pred ←_ **new integer** [ _V_ + 1] 6: FILLARRAY( _dist,_ ∞) 7: FILLARRAY( _visited, false_ ) 8: FILLARRAY( _pred, −_ 1) 9: INITIALIZEHEAP() _▷_ Buat sebuah _min-heap_ 

- 10: PUSH( _⟨_ 0 _, s⟩_ ) _▷_ Masukkan _node s_ dengan jarak tempuh 0 ke dalam _heap_ 11: _dist_ [ _s_ ] _←_ 0 12: **while not** ISEMPTYHEAP() **do** 13: _⟨curDist, u⟩←_ POP() _▷_ Dapatkan _node_ yang dapat digabungkan ke _tree_ solusi dengan bobot _edge_ terkecil 

- 14: **if not** _visited_ [ _u_ ] **then** _▷_ Hanya proses apabila _u_ belum termasuk pada _tree_ solusi 

- 15: _visited_ [ _u_ ] _← true_ 16: _cost ← cost_ + _dist_ [ _u_ ] _▷_ Tambahkan bobot _edge_ yang menghubungkan _tree_ solusi terhadap _u_ ke dalam solusi 

- 17: **for** _v ∈ ad j_ ( _u_ ) **do** _▷_ Lakukan _relax_ untuk semua tetangga _u_ 18: **if** ( _dist_ [ _v_ ] _> w_ [ _u_ ][ _v_ ]) _∧_ ( **not** _visited_ [ _v_ ]) **then** 19: _dist_ [ _v_ ] = _w_ [ _u_ ][ _v_ ] 20: _pred_ [ _v_ ] = _u_ 21: PUSH( _⟨dist_ [ _v_ ] _, v⟩_ ) _▷_ Masukkan bobot edge dan _node_ yang 22: **end if** diperbaharui ke _heap_ 23: **end for** 24: **end if** 25: **end while** 26: **return** _cost_ 27: **end function Algoritma 69** Mencetak _edge_ - _edge_ yang termasuk dalam solusi MST. 1: **procedure** PRINTPATH 2: **for** _i ←_ 1 _, V_ **do** 3: **if not** _pred_ [ _i_ ] = _−_ 1 **then** 4: **print** _pred_ [ _i_ ], _i_ 5: **end if** 6: **end for** 7: **end procedure**

![Gambar 11.18: Tahap 1: Bentuk awal graf. Kita urutkan _edge_ berdasarkan bobotnya secara menaik seperti yang tertera pada tabel.](/images/pkd/gambar_11_18.png)

* 


Gambar 11.18: Tahap 1: Bentuk awal graf. Kita urutkan _edge_ berdasarkan bobotnya secara menaik seperti yang tertera pada tabel.*

![Gambar 11.19: Tahap 2: Kita coba _edge ⟨_ 2 _,_ 3 _⟩_ . Karena menambahkan _edge_ tersebut tidak membentuk siklus, kita ambil sebagai solusi. Untuk kemudahan, solusi ditandai dengan _edge_ yang dicetak tebal.](/images/pkd/gambar_11_19.png)

*





Gambar 11.19: Tahap 2: Kita coba _edge ⟨_ 2 _,_ 3 _⟩_ . Karena menambahkan _edge_ tersebut tidak membentuk siklus, kita ambil sebagai solusi. Untuk kemudahan, solusi ditandai dengan _edge_ yang dicetak tebal.*

Diberikan graf dengan _V node_ dan _E edge_ . Mula-mula, urutkan seluruh _edge_ tersebut berdasarkan bobotnya secara menaik. Kita akan memilih _edge_ - _edge_ untuk ditambahkan sebagai solusi dari MST, yang pada awalnya masih kosong. Untuk setiap _edge e_ , mulai dari yang memiliki bobot terkecil: Jika penambahan _edge e_ ke dalam solusi MST tidak membentuk siklus, tambahkan _edge_ tersebut sebagai solusi MST. Untuk lebih jelasnya, perhatikan contoh pada Gambar 11.18 sampai Gambar 11.26. 

### **Kompleksitas Kruskal** 

Bagaimana caranya mengecek apakah dengan menambah suatu _edge_ , akan menciptakan siklus? Solusi paling sederhana adalah dengan melakukan DFS atau BFS. Karena ada _E_ buah _edge_ yang akan dicek, dan setiap pengecekan memerlukan waktu _O_ ( _E_ ), maka kompleksitasnya adalah $\mathcal{O}(E^2)$. 

Agar lebih efisien, kita dapat memanfaatkan struktur data _disjoint set_ . Mula-mula, kita siapkan _N_ buah set yang masing-masing berisi satu _node_ pada graf. Suatu _edge_ yang menghubungkan _node x_ dan _y_ dapat diambil jika _x_ dan _y_ berada pada set yang berbeda. Jika kita mengambil _edge_ tersebut, kita gabungkan kedua set yang mengandung _x_ dan _y_ . Jika _x_ dan _y_ berada pada set yang sama, artinya _x_ dan _y_ sudah tergabung pada _tree_ yang sama. Dengan demikian, jika kita mengambil _edge_ baru yang menghubungkan _x_ dan _y_ , maka

![Gambar 11.20: Tahap 3: Berikutnya kita coba _edge ⟨_ 4 _,_ 5 _⟩_ . Karena menambahkan _edge_ tersebut tidak membentuk siklus, kita ambil sebagai solusi.](/images/pkd/gambar_11_20.png)

* 


Gambar 11.20: Tahap 3: Berikutnya kita coba _edge ⟨_ 4 _,_ 5 _⟩_ . Karena menambahkan _edge_ tersebut tidak membentuk siklus, kita ambil sebagai solusi.*

![Gambar 11.21: Tahap 4: Berikutnya kita coba _edge ⟨_ 3 _,_ 4 _⟩_ . Karena menambahkan _edge_ tersebut tidak membentuk siklus, kita ambil sebagai solusi.](/images/pkd/gambar_11_21.png)

*





Gambar 11.21: Tahap 4: Berikutnya kita coba _edge ⟨_ 3 _,_ 4 _⟩_ . Karena menambahkan _edge_ tersebut tidak membentuk siklus, kita ambil sebagai solusi.*

![Gambar 11.22: Tahap 5: Berikutnya kita coba _edge ⟨_ 2 _,_ 5 _⟩_ . Ternyata menambahkan _edge_ tersebut akan membentuk siklus. _Edge_ tersebut tidak dijadikan solusi.](/images/pkd/gambar_11_22.png)

*





Gambar 11.22: Tahap 5: Berikutnya kita coba _edge ⟨_ 2 _,_ 5 _⟩_ . Ternyata menambahkan _edge_ tersebut akan membentuk siklus. _Edge_ tersebut tidak dijadikan solusi.*

![Gambar 11.23: Tahap 6: Berikutnya kita coba _edge ⟨_ 2 _,_ 4 _⟩_ . Ternyata menambahkan _edge_ tersebut akan membentuk siklus. _Edge_ tersebut tidak dijadikan solusi.](/images/pkd/gambar_11_23.png)

*


Gambar 11.23: Tahap 6: Berikutnya kita coba _edge ⟨_ 2 _,_ 4 _⟩_ . Ternyata menambahkan _edge_ tersebut akan membentuk siklus. _Edge_ tersebut tidak dijadikan solusi.*

![Gambar 11.24: Tahap 7: Berikutnya kita coba _edge ⟨_ 1 _,_ 4 _⟩_ . Karena menambahkan _edge_ tersebut tidak membentuk siklus, kita ambil sebagai solusi.](/images/pkd/gambar_11_24.png)

*





Gambar 11.24: Tahap 7: Berikutnya kita coba _edge ⟨_ 1 _,_ 4 _⟩_ . Karena menambahkan _edge_ tersebut tidak membentuk siklus, kita ambil sebagai solusi.*

![Gambar 11.25: Tahap 8: Berikutnya kita coba _edge ⟨_ 1 _,_ 3 _⟩_ . Ternyata menambahkan _edge_ tersebut akan membentuk siklus. _Edge_ tersebut tidak dijadikan solusi.](/images/pkd/gambar_11_25.png)

*





Gambar 11.25: Tahap 8: Berikutnya kita coba _edge ⟨_ 1 _,_ 3 _⟩_ . Ternyata menambahkan _edge_ tersebut akan membentuk siklus. _Edge_ tersebut tidak dijadikan solusi.*

![Gambar 11.26: Tahap 9: Semua _edge_ sudah diperiksa, algoritma selesai.](/images/pkd/gambar_11_26.png)

*


Gambar 11.26: Tahap 9: Semua _edge_ sudah diperiksa, algoritma selesai.*

dijamin akan menghasilkan siklus. Maka, kompleksitas akhir Kruskal adalah _O_ ( _E_ log _E_ ). **implementasi** 

**Algoritma 70** Implementasi algoritma Kruskal dengan optimisasi _disjoint set_ . 

|1:|**function**KRUSKAL(_edgeList_)|
|---|---|
|2:|INITIALIZEDISJOINTSET()|
|3:|SORT(_edgeList_)<br>_▷_Urutkan berdasarkan bobotnya|
|4:|**for**_⟨u,v⟩∈edgeList_ **do**|
|5:|**if not** CHECK(_u,v_)**then**|
|6:|_cost ←cost_+_w_[_u_][_v_]|
|7:|JOIN(_u_,_v_)|
|8:|**end if**|
|9:|**end for**|
|10:|**return**_cost_|
|11:|**end function**|
|70.|Implementasi algoritma Kruskal cukup sederhana, dan dapat dilihat pada Algoritma|
