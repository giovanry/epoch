# Question Drill 5: Teori Graf & Model Representasi

> **Sesi Latihan Intensif:** Pertemuan 5 Question Drill OSN Informatika  
> **Topik Inti:** Adjacency List/Matrix, Derajat Simpul, Penjelajahan BFS/DFS, dan Komponen Terhubung  
> **Jalur:** OSN Informatika (Bagian 5: Question Drill)

---

## Ringkasan Sesi
Representasi graf berbobot dan tak-berbobot, lemma jabat tangan, traversal penjelajahan graf terarah/tak terarah, dan pencarian lintasan terpendek tak berbobot.

---

## Pokok Bahasan Pertemuan 5
1. **Lemma Jabat Tangan (*Handshaking Lemma*):**
   $$\sum_{v \in V} \deg(v) = 2|E|$$
   Akibatnya: Jumlah simpul dengan derajat ganjil pada sembarang graf selalu genap.
2. **Breadth-First Search (BFS):**
   Traversal level-by-level menggunakan `std::queue`. Menjamin jarak terpendek (jumlah edge minimum) dari sumber ke semua simpul dalam waktu $\mathcal{O}(V + E)$.
3. **Depth-First Search (DFS):**
   Penjelajahan mendalam rekursif menggunakan call stack. Digunakan untuk deteksi siklus, topological sort, dan komponen terhubung (*flood fill*).


---

## Rekaman Kelas & Video Pembahasan
Materi ini terhubung dengan rekaman sesi kelas Zoom bahasa Indonesia dan video suplemen resmi untuk memperdalam teknik penyelesaian soal secara interaktif.
