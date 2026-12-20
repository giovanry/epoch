---
moduleId: "modul-2"
chapterSlug: "05-clustering"
chapterNumber: 5
title: "Clustering"
authors: "Tim Pembina IOAI Indonesia"
edition: "Juli 2025"
language: "id"
estimatedMinutes: 9
sourcePdfUrl: "https://ioai.toki.id/assets/modul/Modul_2_IOAI__Pengenalan_Machine_Learning__ML_.pdf"
---

# Bab 5: Clustering

## 5.1 Konsep Clustering

Clustering adalah proses mengelompokkan data ke dalam grup (klaster) sedemikian rupa sehingga: ⋄ Data dalam satu klaster memiliki kemiripan yang tinggi. ⋄ Data dari klaster yang berbeda memiliki perbedaan yang signifikan. Secara umum, clustering dapat dianggap sebagai proses menemukan struktur tersembunyi dalam data tanpa bantuan label. Pendekatan ini berguna ketika kita ingin memahami distribusi data, melakukan segmentasi, atau mempersiapkan data untuk algoritma pembelajaran lebih lanjut. Gambar 5.1 memberikan ilustrasi proses clustering. Representasi Klaster Setiap klaster biasanya direpresentasikan oleh: ⋄ Centroid: Titik tengah dari klaster (misalnya dalam K-Means). ⋄ Himpunan anggota: Sekumpulan data yang termasuk dalam klaster tersebut. Ukuran Kemiripan Untuk menentukan kemiripan antar data, beberapa metrik yang umum digunakan: ⋄ Jarak Euclidean: Umum digunakan untuk data numerik. d (x, y) = v u u t n i=1 (xi -yi)2 ⋄ Jarak Manhattan (city block): d (x, y) = n i=1 |xi -yi| ⋄ Jarak cosine: Cocok untuk data vektor arah, seperti dokumen. Cosine Similarity = x \cdot y ∥x∥∥y∥ dimana ∥x∥menyatakan panjang vektor x

Gambar 5.1. Ilustrasi Cluster (sumber: Naukri.com) Jenis Clustering Berdasarkan Struktur Terdapat beberapa pendekatan clustering berdasarkan bagaimana struktur klaster dibentuk:

1. Partitional clustering: Membagi data ke dalam k klaster, seperti K-Means.

2. Hierarchical clustering: Membangun struktur seperti pohon (dendrogram).

3. Density-based clustering: Klaster ditentukan berdasarkan kepadatan data, misalnya DBSCAN.

4. Model-based clustering: Diasumsikan bahwa data berasal dari kombinasi distribusi probabilistik, seperti Gaussian Mixture Model. Pada modul ini kita akan fokus pada dua metode utama: K-Means dan Hierarchical Clustering.

## 5.2 Metrik Evaluasi Clustering

Berbeda dengan klasifikasi, di mana kita memiliki label yang diketahui untuk mengevaluasi akurasi model, evaluasi hasil clustering lebih menantang karena umumnya dilakukan tanpa label. Oleh karena itu, metrik evaluasi clustering terbagi menjadi dua kategori utama:

⋄ Internal Evaluation: Mengukur kualitas klaster berdasarkan data dan hasil klaster itu sendiri (tanpa label). ⋄ External Evaluation: Menggunakan label kebenaran (jika tersedia) untuk mengevaluasi hasil clustering. Pada konteks pembelajaran tak terawasi, fokus utama adalah evaluasi internal. Berikut ini beberapa metrik populer: Inertia (Within-Cluster Sum of Squares) Digunakan dalam K-Means, inertia mengukur total kuadrat jarak antara setiap titik dengan pusat klasternya: Inertia = k i=1 x\in Ci ∥x -\mui∥2 Semakin kecil inertia, semakin baik pembentukan klaster (asalkan tidak overfitting). Silhouette Score Silhouette Score mengukur seberapa mirip sebuah titik data dengan klasternya sendiri dibandingkan dengan klaster lain. Untuk tiap titik i: s (i) = b (i) -a (i) max{a (i) , b (i)} di mana: ⋄ a (i) = rata-rata jarak antara i dan semua titik dalam klasternya ⋄ b (i) = rata-rata jarak minimum antara i dan semua titik di klaster lain Nilai silhouette score berada di antara -1 dan 1: ⋄ s (i) \approx 1: titik sangat cocok dengan klasternya ⋄ s (i) \approx 0: titik berada di perbatasan dua klaster ⋄ s (i) < 0: titik salah ditempatkan Contoh Evaluasi Clustering dengan Scikit-learn

```python
from sklearn.cluster import KMeans
from sklearn.metrics import silhouette_score
from sklearn.datasets import make_blobs
# Generate data
X, _ = make_blobs(n_samples=300, centers=4, cluster_std=0.6, random_state=0)
# Clustering
model = KMeans(n_clusters=4)
```

Gambar 5.2. Ilustrasi K-Means

```python
model.fit(X)
labels = model.labels_
# Evaluation
print("Inertia:", model.inertia_)
print("Silhouette Score:", silhouette_score(X, labels))
```

## 5.3 K-Means Clustering

K-Means adalah salah satu algoritma clustering yang paling populer dan banyak digunakan. Tujuan utamanya adalah membagi data ke dalam k klaster yang berbeda, di mana setiap data dimasukkan ke dalam klaster dengan centroid terdekat. Pada prinsipnya, K-Means membagi ruang dimensi tempat titik/vektor data berada menjadi k buah ruangan/partisi berbeda (Gambar 5.2). Langkah-langkah Algoritma K-Means Algoritma bekerja dalam iterasi sebagai berikut:

1. Pilih k titik awal (centroid) secara acak.

2. Untuk setiap titik data, hitung jaraknya ke semua centroid dan tentukan klaster terdekat.

3. Hitung centroid baru untuk setiap klaster berdasarkan rata-rata titik dalam klaster.

4. Ulangi langkah 2 dan 3 hingga konvergen (tidak ada perubahan signifikan pada centroid).

Fungsi Objektif K-Means Tujuan dari K-Means adalah meminimalkan total jarak kuadrat dalam klaster: arg min C k i=1 x\in Ci ∥x -\mui∥2 di mana: ⋄ Ci adalah himpunan anggota klaster ke-i ⋄ \mui adalah centroid dari Ci Kelebihan dan Kekurangan K-Means Kelebihan: ⋄ Cepat dan efisien pada dataset besar ⋄ Mudah dipahami dan diimplementasikan Kekurangan: ⋄ Harus menentukan jumlah klaster k di awal ⋄ Sensitif terhadap inisialisasi dan outlier ⋄ Hanya cocok untuk bentuk klaster cenderung bulat atau seimbang Contoh Implementasi Python (Scikit-learn)

```python
from sklearn.cluster import KMeans
import matplotlib.pyplot as plt
from sklearn.datasets import make_blobs
# Generate data
X, _ = make_blobs(n_samples=300, centers=3, cluster_std=0.7, random_state=42)
# Apply KMeans
kmeans = KMeans(n_clusters=3)
kmeans.fit(X)
# Plot hasil
plt.scatter(X[:, 0], X[:, 1], c=kmeans.labels_, cmap='viridis')
plt.scatter(kmeans.cluster_centers_[:,0], kmeans.cluster_centers_[:,1],
s=200, c='red', marker='X', label='Centroid')
plt.title('Hasil Clustering dengan K-Means')
plt.legend()
plt.show()
```

Menentukan Jumlah Klaster: Elbow Method Salah satu tantangan dalam K-Means adalah menentukan nilai k (jumlah klaster) yang optimal. Elbow Method adalah pendekatan visual yang umum digunakan untuk menentukan jumlah klaster berdasarkan nilai inertia. Inertia mengukur total kuadrat jarak antara setiap titik dan centroid klasternya. Semakin besar k, maka inertia akan semakin kecil (karena klaster lebih sempit). Namun, setelah titik tertentu, penurunan inertia menjadi tidak signifikan. Titik "siku" atau "elbow" pada grafik adalah kandidat terbaik untuk jumlah klaster optimal. Langkah-langkah Elbow Method

1. Jalankan K-Means dengan berbagai nilai k (misalnya 1 sampai 10).

2. Simpan nilai inertia untuk setiap k.

3. Plot grafik k vs inertia.

4. Cari titik di mana kurva mulai melandai , itulah "elbow". Contoh Implementasi Elbow Method

```python
from sklearn.cluster import KMeans
import matplotlib.pyplot as plt
from sklearn.datasets import make_blobs
# Generate data
X, _ = make_blobs(n_samples=300, centers=4, cluster_std=0.6, random_state=0)
inertias = []
K = range(1, 11)
for k in K:
model = KMeans(n_clusters=k, random_state=0)
model.fit(X)
inertias.append(model.inertia_)
# Plot elbow graph
plt.figure(figsize=(8, 4))
plt.plot(K, inertias, 'bo-')
plt.xlabel('Jumlah Klaster (k)')
plt.ylabel('Inertia')
plt.title('Elbow Method untuk Menentukan k')
plt.grid(True)
plt.show()
```

Catatan Elbow Method bersifat visual dan subjektif. Dalam beberapa kasus, tidak terdapat "elbow" yang jelas. Alternatif lain yang bisa digunakan antara lain:

Gambar 5.3. Contoh Hierarchical Clustering ⋄ Silhouette Score ⋄ Gap Statistic

## 5.4 Hierarchical Clustering

Hierarchical Clustering adalah metode pengelompokan data yang membentuk struktur hierarki. Alih-alih menentukan jumlah klaster sejak awal seperti pada K-Means, hierarchical clustering menghasilkan pohon (dendrogram) yang menunjukkan bagaimana klaster-klaster terbentuk dari data, dan kita bisa memilih jumlah klaster berdasarkan struktur tersebut. Gambar 5.3 menunjukkan contoh hasil sebuah hierarchical clustering. Perbedaan dengan K-Means ⋄ Penentuan jumlah klaster: K-Means memerlukan jumlah klaster k ditentukan sebelumnya, sedangkan hierarchical clustering tidak. ⋄ Struktur klaster: K-Means menghasilkan partisi "fixed" (tetap), sementara hierarchical clustering menghasilkan struktur pohon (dendrogram), dimana kita bisa memilih untuk "memotong" pohon tersebut pada jarak/level tertentu untuk men-

dapatkan jumlah klaster yang berbeda-beda. ⋄ Kestabilan hasil: K-Means dapat menghasilkan hasil berbeda tergantung inisialisasi centroid. Hierarchical clustering menghasilkan hasil yang deterministik (konsisten). ⋄ Kompleksitas: Hierarchical clustering lebih mahal secara komputasi dibanding K-Means, khususnya untuk data besar. Dua Pendekatan Umum

1. Agglomerative (bottom-up): Setiap titik data awalnya merupakan klaster tersendiri. Klaster paling mirip digabungkan hingga seluruh data menjadi satu klaster besar.

2. Divisive (top-down): Seluruh data dimulai dalam satu klaster, lalu dipisahkan secara bertahap. Linkage: Ukuran Jarak antar Klaster Untuk menentukan klaster mana yang akan digabungkan (atau dipecah), kita perlu mendefinisikan jarak antar dua klaster. Berikut metode linkage umum beserta rumusnya: ⋄ Single Linkage: Jarak minimum antara dua titik dari dua klaster. D (A, B) = min x\in A,y\in B ∥x -y∥ ⋄ Complete Linkage: Jarak maksimum antara dua titik dari dua klaster. D (A, B) = max x\in A,y\in B ∥x -y∥ ⋄ Average Linkage: Rata-rata jarak antar semua pasangan titik dari dua klaster. D (A, B) = |A||B| x\in A y\in B ∥x -y∥ ⋄ Ward's Method: Menyusun klaster agar peningkatan total variansi dalam-klaster seminimal mungkin. Rumus jarak Ward biasanya dihitung sebagai: D (A, B) = |A||B| |A| + |B|∥xA -xB∥2 di mana xA dan xB adalah centroid dari klaster A dan B. Visualisasi Dendrogram Hierarchical clustering dapat divisualisasikan menggunakan dendrogram, yaitu diagram pohon yang menunjukkan urutan penggabungan klaster. Tinggi cabang menunjukkan jarak antar klaster saat penggabungan.

```python
from sklearn.datasets import make_blobs
from scipy.cluster.hierarchy import dendrogram, linkage
import matplotlib.pyplot as plt
X, _ = make_blobs(n_samples=100, centers=3, random_state=42)
linked = linkage(X, method='ward')
# bisa diganti dengan 'single', 'complete', 'aver
plt.figure(figsize=(10, 5))
dendrogram(linked)
plt.title('Dendrogram Clustering')
plt.xlabel('Data Point')
plt.ylabel('Jarak')
plt.show()
```

Pemotongan Dendrogram Untuk mendapatkan hasil klaster tertentu, kita dapat "memotong" dendrogram pada jarak tertentu:

```python
from scipy.cluster.hierarchy import fcluster
# Ambil 3 klaster
labels = fcluster(linked, t=3, criterion='maxclust')
plt.scatter(X[:, 0], X[:, 1], c=labels, cmap='rainbow')
plt.title('Hasil Clustering dari Dendrogram')
plt.show()
```

## 5.5 Contoh dan Implementasi

Untuk memberikan gambaran nyata bagaimana metode clustering bekerja, mari kita bandingkan hasil clustering menggunakan dua algoritma berbeda , K-Means dan Hierarchical Clustering , pada dataset yang sama. Dataset Sintetik

```python
Kita akan menggunakan make_blobs dari sklearn.datasets untuk membuat data de-
```

ngan 3 klaster terpisah secara visual.

```python
from sklearn.datasets import make_blobs
import matplotlib.pyplot as plt
# Membuat data
X, _ = make_blobs(n_samples=300, centers=3, cluster_std=0.7, random_state=42)
plt.scatter(X[:, 0], X[:, 1], s=30)
plt.title("Data Sintetik")
plt.show()
```

Clustering dengan K-Means

```python
from sklearn.cluster import KMeans
kmeans = KMeans(n_clusters=3, random_state=42)
kmeans.fit(X)
labels_kmeans = kmeans.labels_
plt.scatter(X[:, 0], X[:, 1], c=labels_kmeans, cmap='viridis')
plt.scatter(kmeans.cluster_centers_[:,0], kmeans.cluster_centers_[:,1],
s=200, c='red', marker='X', label='Centroid')
plt.title("Hasil Clustering dengan K-Means")
plt.legend()
plt.show()
```

Clustering dengan Hierarchical (Agglomerative)

```python
from scipy.cluster.hierarchy import linkage, fcluster
linked = linkage(X, method='ward')
labels_hier = fcluster(linked, t=3, criterion='maxclust')
plt.scatter(X[:, 0], X[:, 1], c=labels_hier, cmap='rainbow')
plt.title("Hasil Clustering dengan Hierarchical (Ward)")
plt.show()
```

Catatan Perbandingan ⋄ K-Means: cepat dan efisien, cocok untuk data dengan bentuk klaster bulat dan ukuran relatif seimbang. ⋄ Hierarchical: lebih fleksibel, dapat menangkap struktur bertingkat, tetapi lebih mahal secara komputasi. ⋄ Visualisasi dendrogram bisa membantu memilih jumlah klaster optimal tanpa eksplisit menentukan k sebelumnya. Referensi dan Bahan Bacaan Lanjutan Berikut adalah beberapa referensi dan sumber belajar lanjutan yang dapat digunakan untuk memahami lebih dalam topik clustering:

1. Gareth James, Daniela Witten, Trevor Hastie, Robert Tibshirani. An Introduction to Statistical Learning (2nd Edition). Springer, 2021. ⋄ Bab 10: Unsupervised Learning - membahas clustering dan metode PCA. ⋄

```python
Tersedia gratis di: https://www.statlearning.com/
```

2. Google Developers Machine Learning Crash Course: ⋄ Materi interaktif dengan visualisasi untuk pemula. ⋄

```python
https://developers.google.com/machine-learning/crash-course
```

3. Scikit-learn documentation (official): ⋄ Penjelasan dan dokumentasi lengkap untuk semua algoritma clustering. ⋄

```python
https://scikit-learn.org/stable/modules/clustering.html
```

4. YouTube - StatQuest by Josh Starmer: ⋄ Video penjelasan sangat jernih untuk K-Means dan hierarchical clustering. ⋄

```python
K-Means: https://youtu.be/4b5d3muPQmA
```

⋄

```python
Hierarchical Clustering: https://youtu.be/7xHsRkOdVwo
```
