# PKD Bab 1: Perkenalan Pemrograman Kompetitif

> **Sumber Resmi Materi Teori:** Buku *Pemrograman Kompetitif Dasar* (PKD) - Ikatan Alumni Tim Olimpiade Komputer Indonesia (IA-TOKI).  
> Jalur: **OSN Informatika (Buku PKD & C++)**

---

Untuk memulai pembahasan pada bab-bab selanjutnya, mari kita mulai dengan membahas tentang apakah sebenarnya pemrograman kompetitif. Bab perkenalan ini juga memuat informasi tentang kompetensi dasar yang Anda butuhkan dan konvensi yang digunakan pada penulisan kode. 

## **Kompetensi Dasar** 

Buku ini dirancang bagi pembaca yang sudah pernah belajar pemrograman sebelumnya, namun masih awam mengenai dunia pemrograman kompetitif. Buku ini bukanlah buku untuk belajar pemrograman. Terdapat sejumlah kompetensi dasar yang perlu Anda kuasai untuk dapat memahami materi pada buku ini secara maksimal. Anda diharapkan untuk: 

1. Memahami konsep pemrograman dan mampu menulis program secara umum. 

2. Mengetahui jenis-jenis tipe data primitif seperti bilangan bulat, bilangan riil, _boolean_ , dan karakter. 

3. Mengetahui konsep tipe data komposit seperti `record` (Pascal), `struct` (C), atau `class` (C++ dan Java). 

4. Memahami konsep dan mampu menulis struktur percabangan `if` pada program. 

5. Memahami konsep dan mampu menulis struktur perulangan menggunakan `for` dan `while` pada program. 

6. Memahami konsep _array_ , baik yang berdimensi satu maupun lebih. 

7. Memahami konsep subprogram berupa fungsi dan prosedur. 

8. Memahami konsep rekursi, mampu mengidentifikasi basis dan hubungan rekursif dari suatu permasalahan, dan mampu menuliskannya pada program. 

9. Mampu menghitung kompleksitas waktu dan memori dari suatu algoritma dan menyatakannya dalam notasi _big-Oh_ . 

Apabila Anda belum menguasai seluruh kompetensi dasar tersebut, kami menyarankan Anda untuk mempelajarinya terlebih dahulu. Sumber pembelajaran yang kami anjurkan adalah TLX Training Gate ( `https://tlx.toki.id/training` ). Seluruh kompetensi dasar yang diperlukan dibahas pada kursus berjudul "Pemrograman Dasar". 

## **Tentang Pemrograman Kompetitif** 

Pemrograman kompetitif adalah kegiatan penyelesaian soal yang terdefinisi dengan jelas dengan menulis program komputer dalam batasan-batasan tertentu (memori dan waktu).$^{1}$ Terdapat tiga aspek pada definisi tersebut, yaitu: 

1. Soal terdefinisi dengan jelas. Artinya diketahui dengan jelas apa maksud soal dan tidak ada keambiguan. Seluruh variabel pada soal diberikan batasan nilainya. 

2. Diselesaikan dengan menulis program komputer. Program komputer yang dimaksud adalah program sederhana yang berjalan pada _command line_ , tanpa perlu adanya _user interface_ seperti halaman _website_ atau GUI ( _Graphic User Interface_ ). Program hanya perlu membaca masukan dan menghasilkan keluaran. 

3. Memenuhi batasan yang diberikan. Umumnya batasan ini berupa batas waktu dan memori. Program yang ditulis harus mampu bekerja mulai dari membaca masukan 
sampai dengan mencetak keluaran tidak lebih dari batas waktu dan memori yang diberikan. 

Kita akan memahami lebih dalam tentang pemrograman kompetitif melalui contoh soal, yang akan dijelaskan pada bagian berikutnya. 

## **Contoh Soal Pemrograman Kompetitif** 

Mari perhatikan contoh soal berikut. 

Contoh Soal 1.1: Lampu dan Tombol 

Batas waktu: 1 detik Batas memori: 64 MB 

Terdapat _N_ tombol yang dinomori dari 1 hingga _N_ dan sebuah lampu dalam keadaan mati. Apabila tombol ke- _i_ ditekan, keadaan lampu akan berubah (dari mati menjadi menyala, atau sebaliknya) apabila _N_ habis dibagi oleh _i_ . Apabila masing-masing tombol ditekan tepat sekali, bagaimana keadaan lampu pada akhirnya? 

### **Format Masukan** 

Sebuah baris berisi sebuah bilangan, yaitu _N_ . 

### **Format Keluaran** 

Sebuah baris berisi: 

- "lampu mati", apabila keadaan akhir lampu adalah mati. 

- _•_ "lampu menyala", apabila keadaan akhir lampu adalah menyala. 

**Contoh Masukan 1** `5` 

**Contoh Keluaran 1** `lampu mati` 

**Contoh Masukan 2** 

```cpp

```

**Contoh Keluaran 2** `lampu menyala` 

### **Penjelasan** 

Pada contoh pertama, tombol yang mempengaruhi keadaan lampu adalah tombol 1 dan tombol 5. Penekanan tombol 1 mengakibatkan lampu menjadi menyala, dan penekanan tombol 5 mengembalikannya ke keadaan mati. 

Pada contoh kedua, tombol yang mempengaruhi keadaan lampu adalah tombol 1, tombol 2, dan tombol 4. Penekanan tombol 1 mengakibatkan lampu menjadi menyala, penekanan tombol 2 mengembalikannya ke keadaan mati, dan penekanan tombol 4 menjadikan lampu kembali menyala. 

### **Batasan** 
- 1 _≤ N ≤_ $10^{18}$ 

Seperti yang tertera pada contoh soal Lampu dan Tombol, soal pemrograman kompetitif memiliki batasan-batasan yang jelas. Pada soal tersebut, tertera bahwa batasan waktu adalah 1 detik. Artinya, program Anda harus memiliki _running time_ tidak melebihi 1 detik. Batasan memori 64 MB menyatakan bahwa program Anda juga tidak boleh memakan memori lebih dari batasan tersebut. Terakhir, terdapat batasan masukan, yakni berupa 1 _≤ N ≤_ $10^{18}$ . Artinya program Anda diharuskan dapat menyelesaikan soal tersebut untuk nilai _N_ yang diberikan. Batasan ini juga menjamin bahwa program Anda tidak akan diuji dengan nilai-nilai di luar batasan. 

## **Solusi Sederhana** 

Strategi yang paling sederhana adalah dengan menyimulasikan skenario pada deskripsi soal: 

- Mulai dari tombol ke-1, dipastikan keadaan lampu akan berubah ( _N_ habis dibagi 1). 

- Lanjut ke tombol ke-2, periksa apakah 2 habis membagi _N_ . Bila ya, ubah keadaan lampu. 

- Lanjut ke tombol ke-3, periksa apakah 3 habis membagi _N_ . Bila ya, ubah keadaan lampu. 

- ... dan seterusnya hingga tombol ke- _N_ . 

Setelah selesai disimulasikan, periksa keadaan lampu ruangan ke- _N_ dan cetak jawabannya. 

Berikut adalah implementasi solusi sederhana ini dalam C++: 

```cpp
#include <iostream>
using namespace std;
int main() {
    long long N;
    cin >> N;
    int divisorCount = 0;
    for (long long i = 1; i <= N; i++) {
        if (N % i == 0) {
            divisorCount++;
        }
    }
    if (divisorCount % 2 == 0) {
        cout << "lampu mati" << endl;
    } else {
        cout << "lampu menyala" << endl;
    }
}
```
Untuk masukan _N_ , program sederhana ini melakukan _N_ buah pengecekan. Artinya pada kasus terburuk, program tersebut akan melakukan _N_ = $10^{18}$ buah pengecekan! Jika kita asumsikan komputer sekarang dapat melakukan $10^{8}$ operasi per detik, program ini memerlukan waktu 10 tahun untuk menyelesaikan hitungan! Program ini hanya akan bekerja untuk nilai _N_ yang kecil. Untuk _N_ yang lebih besar, misalnya _N_ = $10^{9}$ , kemungkinan besar diperlukan waktu lebih dari 1 detik. Solusi ini tidak akan mendapatkan nilai penuh, atau bahkan 0, tergantung skema penilaian yang digunakan. 

## **Solusi yang Lebih Baik** 

Dengan sedikit observasi, yang sebenarnya perlu dilakukan adalah menghitung banyaknya pembagi dari _N_ . Apabila banyaknya pembagi ganjil, berarti pada akhirnya lampu di ruangan ke- _N_ akan menyala. Demikian pula sebaliknya, apabila genap, berarti lampu di ruangan ke- _N_ akan mati. 

Diperlukan suatu cara untuk menghitung banyaknya pembagi dari _N_ dengan efisien. Salah satu caranya adalah dengan melakukan faktorisasi prima terlebih dahulu. Misalkan untuk _N_ = 12, maka faktorisasi primanya adalah $2^{2}$ _×_ 3. Berdasarkan faktorisasi prima ini, suatu bilangan merupakan pembagi dari 12 apabila dipenuhi: 

- Memiliki faktor 2 maksimal sebanyak 2. 

- Memiliki faktor 3 maksimal sebanyak 1. 

- Tidak boleh memiliki faktor lainnya. 

Sebagai contoh, berikut daftar seluruh pembagi dari 12: 

- 1 = $2^{0}$ _×_ 3$^{0}$ 

- 2 = $2^{1}$ _×_ 3$^{0}$ 

- 3 = $2^{0}$ _×_ 3$^{1}$ 

- 4 = $2^{2}$ _×_ 3$^{0}$ 

- 6 = $2^{1}$ _×_ 3$^{1}$ 

- 12 = $2^{2}$ _×_ 3$^{1}$ 

Banyaknya pembagi dari 12 sebenarnya sama saja dengan banyaknya kombinasi yang bisa dipilih dari _{_ $2^{0}$ , $2^{1}$ , $2^{2}$ _}_ dan _{_ 3$^{0}$ , 3$^{1}$ _}_ . Banyaknya kombinasi sama dengan mengalikan banyaknya elemen pada tiap-tiap himpunan. Sehingga, banyaknya cara adalah 3 _×_ 2 = 6 cara. Dengan demikian, banyaknya pembagi dari 12 adalah 6. Cara ini juga berlaku untuk nilai _N_ yang lain. Misalnya _N_ = 172 _._ 872 = $2^{3}$ _×_ 3$^{2}$ _×_ 7$^{4}$ . Berarti banyak pembaginya adalah 4 _×_ 3 _×_ 5 = 60. 

Secara umum, banyaknya pembagi dari: 





adalah: 





Jadi pencarian banyaknya pembagi dapat dilakukan dengan melakukan faktorisasi prima pada _N_ , lalu hitung banyak pembaginya dengan rumus tersebut. Anda cukup melakukan pengecekan sampai _~~√~~ N_ saja untuk melakukan faktorisasi bilangan _N_ . 
Berikut adalah implementasi solusi ini dalam C++: 

```cpp
#include <iostream>
using namespace std;
int main() {
    long long N;
    cin >> N;
    long long num = N;
    int divisorCount = 1;
    for (long long i = 2; i*i <= num; i++) {
        intfactorCount=0;
        while (num % i == 0) {
            factorCount++;
            num/=i;
        }
        divisorCount*=(1+factorCount );
    }
    if (num>1) {//Sisafaktor
    divisorCount*=2;
}
if (divisorCount % 2 == 0) {
    cout << "lampu mati" << endl;
} else {
    cout << "lampu menyala" << endl;
}
}
```

Karena pengecekan hanya dilakukan hingga _~~√~~ N_ saja untuk melakukan faktorisasi bilangan _N_ , maka perhitungan dapat dilakukan di bawah 1 detik untuk _N_ sampai $10^{16}$ . Namun, untuk $10^{18}$ , kemungkinan program masih memerlukan waktu di atas 1 detik. 

## **Solusi yang Lebih Baik Lagi!** 

Ternyata, masih ada solusi yang lebih baik dibandingkan dengan solusi menggunakan faktorisasi prima. Perhatikan bahwa kita tidak perlu tahu berapa banyak pembagi bilangan _N_ . Kita hanya perlu tahu apakah _N_ memiliki pembagi sebanyak ganjil atau genap. 

Jika suatu bilangan, sebut saja _x_ membagi habis _N_ , maka otomatis $\frac{N}{x}$ juga akan membagi habis _N_ . Perhatikan contoh berikut: 

Jika _N_ = 12, maka: 








- Karena 3 membagi habis 12, maka $\frac{12}{3} = 4$ juga membagi habis 12 

Dengan demikian, secara umum pembagi bilangan selalu memiliki pasangan, kecuali jika _N_ merupakan bilangan kuadrat, misalnya 4 _,_ 9 _,_ 16 dan seterusnya. Mengapa demikian? Jika _N_ merupakan bilangan kuadrat, artinya _N_ dapat dibagi habis oleh _~~√~~ N_ . Khusus pembagi akar ini tidak memiliki pasangan, karena $\frac{N}{\sqrt{N}} = \sqrt{N}$ . Perhatikan contoh berikut: 

Jika _N_ = 16, maka: 

- Karena 1 membagi habis 16, maka $\frac{16}{1} = 16$ juga membagi habis 16 

- Karena 2 membagi habis 16, maka $\frac{16}{2} = 8$ juga membagi habis 16. 

- 4 membagi habis 16, tetapi karena $\frac{16}{4} = 4$, maka pembagi ini tidak memiliki pasangan. 

Maka kita bisa simpulkan bahwa lampu menyala jika dan hanya jika _N_ merupakan bilangan kuadrat. Untuk menentukan apakah _N_ merupakan bilangan kuadrat, kita dapat menghitung pembulatan dari _~~√~~ N_ , sebut saja _s_ . Kemudian menghitung _s × s_ lagi. Jika kita mendapatkan kembali _N_ , maka _N_ adalah bilangan kuadrat. 

Sebagai contoh: 

- _N_ = 8, maka _~~√~~_ 8 _≈_ 2 _._ 828427, dibulatkan menjadi 3. Hasil dari 3 _×_ 3 bukan 8, maka 8 bukan bilangan kuadrat. 

- _N_ = 9, maka _~~√~~_ 9 = 3, dibulatkan menjadi 3. Hasil dari 3 _×_ 3 adalah 9, maka 9 adalah bilangan kuadrat. 

- _N_ = 10, maka _~~√~~_ 10 _≈_ 3 _._ 162277, dibulatkan menjadi 3. Hasil dari 3 _×_ 3 bukan 10, maka 10 bukan bilangan kuadrat. 

Implementasinya sangat sederhana: 

```cpp
#include <iostream>
#include <cmath>
using namespace std;
int main() {
    long long N;
    cin >> N;
    longlongs=round(sqrt(N));
    if (s*s!=N) {
        cout << "lampu mati" << endl;
    } else {
        cout << "lampu menyala" << endl;
    }
}
```

Program ini tidak memiliki perulangan sama sekali, dan hanya memanggil fungsi bawaan C++ untuk mengakarkan bilangan. Program di atas dapat menyelesaikan permasalahan hingga kasus terbesar _N_ = $10^{18}$ hanya dalam hitungan milisekon saja! 
Melalui penyelesaian soal ini, kita mempelajari bahwa solusi yang naif belum tentu cukup untuk menyelesaikan soal. Bahkan, solusi yang lebih rumit belum tentu mendapatkan penilaian sempurna. Dibutuhkan analisis yang mendalam hingga didapatkan strategi penyelesaian yang efisien. 

## **Mengenal Kompetisi Pemrograman** 

Ada banyak kompetisi pemrograman dengan tingkatan yang beragam. Pada subbab ini, kita akan fokus pada 2 format kompetisi yang cukup besar, yaitu format IOI dan format ACM-ICPC. 

## **Olimpiade Sains Nasional dan** **_International Olympiad in Informatics_** 

Olimpiade Sains Nasional (OSN) merupakan kompetisi tahunan yang diselenggarakan oleh Kementerian Pendidikan dan Kebudayaan Indonesia. OSN merupakan kompetisi nasional untuk siswa SMA dan setingkat. Terdapat beberapa bidang pada OSN, termasuk salah satunya bidang informatika. Untuk dapat berpartisipasi pada OSN, Anda harus terlebih dahulu mengikuti dan lolos pada Olimpiade Sains Kabupaten dan Olimpiade Sains Provinsi pada bidang yang bersangkutan. 

_International Olympiad of Informatics_ (IOI) merupakan kompetisi pemrograman internasional untuk SMA dan sederajat, yang mana masing-masing negara mengirimkan paling banyak 4 perwakilan. Khusus Indonesia, 4 perwakilan akan dipilih setelah melalui 3 tahap seleksi pada Pelatihan Nasional (Pelatnas). Mulanya, 30 siswa-siswi terbaik OSN akan diikutkan Pelatnas 1. Kemudian disaring 16 besar untuk diikutkan ke Pelatnas 2. Kemudian akan disaring lagi menjadi 8 besar untuk mengikuti Pelatnas 3. Terakhir, akan disaring menjadi 4 besar sebagai perwakilan dalam ajang IOI. 

### **Format OSN dan IOI** 

OSN Informatika maupun IOI diselenggarakan dalam 3 hari. Hari pertama merupakan hari uji coba, yang mana Anda akan diberikan soal-soal pemrograman kompetitif yang relatif mudah. Poin yang didapatkan pada hari pertama ini tidak dihitung sama sekali untuk penentuan hasil akhir. Kompetisi sesungguhnya ada pada hari kedua dan ketiga. Pada masing-masing hari, Anda akan diberikan 3-4 soal pemrograman yang harus diselesaikan selama 5 jam. Peringkat akhir akan dilihat dari total poin yang didapatkan setiap peserta. Waktu, durasi, dan urutan pengerjaan soal tidak mempengaruhi penilaian akhir.$^{2}$ 

### **Bentuk Soal** 

Soal OSN dan IOI akan dibagi menjadi beberapa **subsoal** . Setiap subsoal memiliki batasan-batasan masukan khusus dan poin masing-masing. Untuk mendapatkan nilai sempurna pada suatu soal, program Anda harus bisa menyelesaikan masalah untuk setiap subsoal. Sebagai contoh, perhatikan soal berikut. 
Contoh Soal 1.2: Lampu dan Tombol versi 2 

Terdapat _N_ tombol yang dinomori dari 1 hingga _N_ dan sebuah lampu dalam keadaan mati. Apabila tombol ke- _i_ ditekan, keadaan lampu akan berubah (dari mati menjadi menyala, atau sebaliknya) apabila _N_ habis dibagi oleh _i_ . Apabila masing-masing tombol ditekan tepat sekali, bagaimana keadaan lampu pada akhirnya? 

### **Batasan** 

**Subsoal 1 (30 Poin)** 1 _≤ N ≤_ $10^{6}$ **Subsoal 2 (40 Poin)** 1 _≤ N ≤_ $10^{14}$ **Subsoal 3 (30 Poin)** 1 _≤ N ≤_ $10^{18}$ 

Soal ini sama dengan soal Lampu dan Tombol. Kali ini, terdapat 3 subsoal berbeda. Dengan mengimplementasikan solusi naif, Anda hanya akan mendapatkan 30 dari total 100 poin. 

Selain itu, terdapat 3 jenis soal yang umum digunakan pada kompetisi setipe OSN/IOI: 

1. _Batch_ , yang merupakan jenis soal yang paling umum. Anda diminta untuk membuat program yang membaca masukan dan mencetak keluaran. Kasus uji untuk masukan dan keluaran setiap soal telah disediakan oleh tim juri, dan bersifat rahasia. Program Anda mendapatkan nilai apabila keluaran yang dihasilkan sesuai dengan keluaran dari tim juri. Soal Lampu dan Tombol merupakan contoh soal bertipe _batch_ . 

2. Interaktif, yang mana Anda diminta membuat program untuk berinteraksi dengan program dari tim juri. Anda mendapatkan nilai apabila suatu tujuan dari interaksi tercapai. 

3. _Output only_ , yang mirip dengan jenis soal _batch_ . Perbedaannya adalah Anda diberikan masukan untuk seluruh kasus uji, dan Anda hanya perlu mengumpulkan keluaran dari masing-masing kasus uji tersebut. Dengan demikian, waktu eksekusi dan memori yang digunakan hanya terbatas pada waktu kompetisi dan kapasitas mesin yang Anda gunakan. 

### **Kurikulum OSN** 

Secara umum, kurikulum OSN mengikuti kurikulum dari IOI. Buku ini kami rancang berbasiskan kurikulum OSN. Setiap materi-materi yang dapat diujikan pada OSN tercakup dalam buku ini. 

## **ACM-ICPC** 

ACM-ICPC merupakan kompetisi pemrograman tingkat internasional yang ditujukan untuk mahasiswa. Kompetisi ini dilakukan secara tim yang terdiri dari 3 orang. ACM-ICPC terdiri dari ACM-ICPC Regionals dan ACM-ICPC World Finals. Anda harus mengikuti kontes regional terlebih dahulu. Jika Anda mendapatkan peringkat atas pada regional, Anda akan diundang untuk mengikuti ACM-ICPC World Finals. 
### **Format ACM-ICPC** 

ACM-ICPC diselenggarakan dalam 1 hari. Waktu kontes ACM-ICPC adalah 5 jam, sama seperti OSN. Namun bedanya, jumlah soal yang diberikan jauh lebih banyak, biasanya berkisar antara 7 sampai 12 soal. Selain itu, ACM-ICPC tidak mengenal penilaian parsial. Dengan kata lain, tidak terdapat subsoal pada soal-soal ACM-ICPC. 

Penilaian akhir dihitung dari banyaknya soal yang berhasil diselesaikan (mendapatkan _accepted_ ). Jika ada 2 tim dengan jumlah _accepted_ yang sama, maka urutan ditentukan berdasarkan penalti waktu. Nilai penalti dihitung dari waktu saat soal terselesaikan, ditambah dengan beberapa poin untuk setiap pengumpulan solusi yang tidak _accepted_ .$^{3}$ 

### **Kurikulum ACM-ICPC** 

Kurikulum ACM-ICPC sangat luas. Buku ini mencakup materi-materi dasar dan cocok jika Anda baru belajar pemrograman kompetitif. Untuk mempersiapkan diri lebih dalam, disarankan untuk mencari referensi-referensi tambahan seperti buku _Competitive Programming 3_$^{4}$ maupun forum-forum diskusi pemrograman kompetitif, juga diimbangi dengan latihan. 

## **Penulisan Kode** 

Terdapat perbedaan antara kode program yang ditulis untuk kompetisi dan industri. Perbedaan ini disebabkan karena lainnya karakter program untuk kedua kebutuhan tersebut. 

Program yang ditulis pada pemrograman kompetitif biasanya berumur pendek. Artinya, program yang ditulis tidak perlu diurus dan tidak akan digunakan untuk kebutuhan pada masa mendatang. Lain halnya dengan program yang ditujukan untuk industri, yang mana program tetap digunakan dan perlu dimodifikasi seiring dengan berjalannya waktu. Program pada dunia industri juga harus memperhatikan integrasi dengan komponen program lainnya. 

Oleh sebab itu, kode program untuk kompetisi tidak perlu menomorsatukan faktorfaktor yang mempermudah pemeliharaan kode seperti kemudahan dibaca ( _readability_ ) dan struktur yang memaksimalkan daya daur ulang ( _reusability_ ). Sebagai tambahan, mengurangi perhatian pada faktor-faktor tersebut akan membantu penulisan kode pada kompetisi dengan lebih cepat. Namun perlu diperhatikan bahwa kode sebaiknya ditulis dengan rapi agar mudah dibaca, dan menghindari adanya kesalahan program ( _bug_ ). 

Kode program yang ditulis pada buku ini akan menggunakan gaya kompetitif, yang biasanya bersifat prosedural. Kode akan ditulis sebagaimana adanya dengan fokus untuk menunjukkan alur algoritma. 

## **Perkenalan** **_Pseudocode_** 

Pada buku ini, kode akan dituliskan dengan **_pseudocode_** . _Pseudocode_ merupakan **bahasa informal** yang mirip dengan bahasa pemrograman untuk mendeskripsikan program. Bahasa ini biasa digunakan pada materi pembelajaran algoritma, sehingga pembaca tidak perlu mempelajari suatu bahasa pemrograman tertentu. _Pseudocode_ sendiri bukanlah bahasa pemrograman sungguhan. 
**Algoritma 1** Contoh _pseudocode_ algoritma _insertion sort_ untuk mengurutkan _array A_ yang memiliki panjang _N_ . 

- 1: **procedure** INSERTIONSORT( _A, N_ ) 2: **for** _i ←_ 2 _, N_ **do** 3: _j ← i_ 4: **while** ( _j >_ 1) _∧_ ( _A_ [ _j_ ] _< A_ [ _j −_ 1]) **do** _▷_ Selama _A_ [ _j_ ] masih dapat dipindah ke depan 

- 5: SWAP( _A_ [ _j_ ] _, A_ [ _j −_ 1]) 6: _j ← j −_ 1 7: **end while** 8: **end for** 9: **end procedure** 

Pada Algoritma 1, Anda dapat memperhatikan bahwa _pseudocode_ cukup ekspresif dalam menyatakan alur algoritma. Sebagai konvensi, simbol-simbol beserta makna untuk komponen pada _pseudocode_ dapat Anda lihat pada Tabel 1.1. 

Tabel 1.1: Simbol dan kata kunci beserta makna pada _pseudocode_ . 

|**Simbol/kata kunci**|**Makna**|
|---|---|
|_←_|Operator_assignment_, artinya memberikan nilai pada variabel di<br>ruas kiri dengan nilai di ruas kanan.|
|=|Operator _boolean_ untuk memeriksa kesamaan. Nilai _true_ di-<br>kembalikan bila kedua ruas sama, atau _false_ jika tidak.|
|_∧_|Operator logika`and`.|
|_∨_|Operator logika`or`.|
|_⌈x⌉_|Pembulatan ke atas untuk suatu bilangan riil_x_.|
|_⌊x⌋_|Pembulatan ke bawah untuk suatu bilangan riil_x_.|
|_|X|_|Banyaknya anggota atau ukuran dari_X_, yang mana_X_ merupakan<br>sebuah himpunan atau daftar.|
|**new integer**[10]|Inisialisasi_array_ bertipe`integer`dengan 10 elemen, yang ter-<br>definisi dari elemen ke-0 sampai dengan 9.|
|**for**_i ←_1_, N_ **do**|Perulangan`for`dengan_i_sebagai pencacah, dimulai dari angka<br>1sampai dengan_N_.|
|**return**|Perintah untuk pengembalian pada fungsi dan prosedur, lalu ke-<br>luar dari fungsi atau prosedur tersebut. Pada fungsi, nilai yang<br>dituliskan sesudah**return**akan dikembalikan kepemanggilnya.|
