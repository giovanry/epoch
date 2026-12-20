---
moduleId: "modul-4"
chapterSlug: "03-deteksi-objek"
chapterNumber: 3
title: "Deteksi Objek"
authors: "Tim Pembina IOAI Indonesia"
edition: "Juli 2025"
language: "id"
estimatedMinutes: 7
sourcePdfUrl: "https://ioai.toki.id/assets/modul/Modul_4_IOAI__Pengenalan_Computer_Vision__CV_.pdf"
---

# Bab 3: Deteksi Objek

## 3.1 Pengantar Deteksi Objek

Deteksi objek (object detection) adalah tugas dalam computer vision untuk mengidentifikasi dan menentukan lokasi objek-objek tertentu dalam sebuah gambar atau video. Berbeda dengan klasifikasi citra yang hanya memberikan satu label untuk satu gambar, deteksi objek memberikan: ⋄ Label kelas objek, misalnya: mobil, anjing, sepeda. ⋄ Lokasi objek, biasanya dalam bentuk kotak pembatas (bounding box). Contoh aplikasi deteksi objek: ⋄ Sistem pengawasan dan keamanan (deteksi manusia/tindakan mencurigakan). ⋄ Sistem bantuan mengemudi otomatis (mendeteksi kendaraan, rambu, pejalan kaki). ⋄ Deteksi benda dalam citra medis (misalnya tumor).

## 3.2 Metrik Evaluasi untuk Object Detection

Evaluasi kinerja model object detection berbeda dengan klasifikasi biasa, karena model tidak hanya perlu memprediksi label objek, tetapi juga koordinat posisi kotak (bounding box) secara akurat. Oleh karena itu, dibutuhkan metrik khusus yang mempertimbangkan dua aspek tersebut.

### 3.2.1 Intersection over Union (IoU)

Intersection over Union (IoU) adalah metrik utama untuk mengevaluasi seberapa baik bounding box prediksi mencocokkan dengan ground truth. IoU = Luas dari irisan (intersection) Luas dari gabungan (union) IoU memiliki nilai antara 0 dan 1. Semakin besar nilainya, semakin baik hasil prediksi. Contoh: Jika kotak prediksi dan ground truth saling tumpang tindih dengan area intersection sebesar 30 dan union sebesar 50, maka:

Detection IoU = 30 50 = 0.6 Biasanya, prediksi dikatakan benar jika IoU-nya lebih besar dari threshold, misalnya 0.5.

### 3.2.2 Precision dan Recall

Setelah menggunakan threshold IoU (misalnya 0.5), kita bisa menghitung: ⋄ Precision = Berapa banyak prediksi benar dari semua prediksi yang dibuat. ⋄ Recall = Berapa banyak objek sebenarnya yang berhasil dideteksi. Precision = TP TP + FP Recall = TP TP + FN Keterangan: ⋄ TP: True Positive (prediksi benar, IoU cukup tinggi) ⋄ FP: False Positive (prediksi salah atau IoU terlalu rendah) ⋄ FN: False Negative (objek nyata tidak terdeteksi)

### 3.2.3 F1 Score

F1 Score adalah rata-rata harmonik dari precision dan recall. Berguna ketika ingin menyeimbangkan antara keduanya. F1 = 2 \cdot Precision \cdot Recall Precision + Recall

### 3.2.4 Average Precision (AP) dan mAP

Dalam praktik object detection, umumnya digunakan metrik Average Precision (AP), yaitu area di bawah kurva Precision-Recall. Kemudian dirata-ratakan untuk semua kelas (mAP , mean Average Precision). Contoh: YOLOv5 dan model deteksi populer lainnya biasanya dilaporkan dengan mAP@IoU=0.5 atau mAP@[0.5:0.95] sebagai ukuran utama performa. Referensi: ⋄

```python
https://learnopencv.com/evaluation-metrics-for-object-detection/
```

⋄

```python
https://towardsdatascience.com/intersection-over-union-iou-for-object-detection-
```

| Klasifikasi Citra | Deteksi Objek |
| --- | --- |
| Memberikan satu label un- tuk seluruh gambar | Memberikan label + posisi (bounding box) untuk seti- ap objek dalam gambar |
| Contoh output: "Kucing" | Contoh ou- tput: ["Kucing", (x1,y1,x2,y2)] |

Perbedaan dengan Klasifikasi Citra Format Output: Bounding Box Bounding box dinyatakan dengan koordinat (x1, y1) sebagai sudut kiri atas dan (x2, y2) sebagai sudut kanan bawah (atau bisa juga pusat (x, y), lebar dan tinggi (w, h) tergantung format).

## 3.3 YOLO: You Only Look Once

1. Konsep Dasar YOLO YOLO (You Only Look Once) adalah pendekatan deteksi objek berbasis single neural network yang mengubah seluruh gambar input menjadi prediksi posisi dan kelas objek secara langsung. Berbeda dengan metode dua tahap seperti R-CNN (region proposal + klasifikasi), YOLO bersifat end-to-end dan sangat cepat. Prinsip utamanya: ⋄ Gambar dibagi menjadi S \times S grid. ⋄ Setiap sel grid memprediksi: - B bounding box. - Confidence score. - Probabilitas kelas. ⋄ Semua prediksi digabung dan di-post-process dengan teknik seperti Non-Maximum Suppression (NMS).

2. Arsitektur Model YOLO menggunakan CNN sebagai backbone, misalnya: ⋄ YOLOv1 - CNN custom ⋄ YOLOv3/v4 - Darknet-53 ⋄ YOLOv5 - PyTorch + backbone CSPNet ⋄ YOLOv8 - Model terbaru dari Ultralytics (2023)

Gambar 3.1. Arsitektur YOLOv5 Gambar 3.1 menunjukkan arsitektur YOLOv5.

3. Keunggulan YOLO ⋄ Sangat cepat, cocok untuk aplikasi real-time. ⋄ End-to-end training dan inference. ⋄ Tidak memerlukan proposal region seperti R-CNN.

4. Implementasi YOLO dengan Ultralytics (YOLOv5/YOLOv8)

```python
Salah satu implementasi YOLO yang paling mudah digunakan adalah dari ultralytics.
```

Langkah-langkah:

1. Install pustaka: pip i n s t a l l u l t r a l y t i c s

2. Contoh penggunaan model pre-trained untuk inferensi: from u l t r a l y t i c s import YOLO model = YOLO( " yolov8n . pt " )

```python
# gunakan model ringan
# Deteksi
```

objek pada gambar r e s u l t s = model ( " https :// u l t r a l y t i c s . com/images/bus . jpg " )

```python
# Tampilkan
```

h a s i l r e s u l t s . show ()

3. Output akan berupa gambar dengan bounding box dan label objek.

5. Dataset Deteksi Objek YOLO sering digunakan pada dataset: ⋄ COCO: Common Objects in Context - deteksi objek umum (manusia, hewan, kendaraan). ⋄ Pascal VOC: dataset klasik dengan 20 kelas objek. ⋄ Custom dataset: pengguna dapat melatih YOLO pada dataset sendiri dengan format yang sesuai.

6. Contoh Pelatihan Model YOLOv8 pada Dataset Sendiri (Opsional) Ultralytics juga mendukung pelatihan pada dataset sendiri. Contohnya: yolo task=detect mode=train model=yolov8n . pt data=data . yaml epochs=50 imgsz

```python
File data.yaml harus berisi informasi: - lokasi data gambar dan label (format YOLO),
```

- daftar kelas.

7. Fine-Tuning YOLOv8 pada Dataset Sendiri (Contoh Praktis) Model YOLO dapat dilatih ulang (fine-tuned) pada dataset spesifik, misalnya untuk mendeteksi helm, wajah, kendaraan, dan lain-lain. Kita akan menggunakan dataset publik dari Roboflow yang sudah memiliki format label YOLO. 3.3.0.0.1 Contoh Dataset: Helmet Detection Dataset ini dapat diunduh dari: ⋄ Roboflow: Helmet Detection Dataset https://universe.roboflow.com/jayz-workspace/helmet-detector-9rzmg

```python
Klik Download this Dataset \to pilih format YOLOv8 dan salin perintah pip + 'yolo
```

train'. 3.3.0.0.2 Langkah-langkah Fine-tuning:

1. Install ultralytics (jika belum): pip i n s t a l l u l t r a l y t i c s

2. Unduh dataset dari Roboflow: Setelah login Roboflow, klik download dataset \to pilih format YOLOv8. Misalnya:

```python
# Script
```

dari Roboflow curl -L " https :// universe . roboflow . com/ds/abcd1234 " > helmet . zip unzip helmet . zip -d helmet_dataset/

3. Struktur folder dataset: ⋄

```python
helmet_dataset/images/train/
```

⋄

```python
helmet_dataset/labels/train/
```

⋄

```python
helmet_dataset/data.yaml
```

4. Fine-tuning model pre-trained YOLOv8: yolo task=detect mode=train model=yolov8n . pt data=helmet_dataset/data . y

5. Evaluasi dan inference:

```python
# Setelah
```

pelatihan , gunakan model h a s i l fine -tune yolo task=detect mode=predict model=runs/ detect / train / weights / best . pt s

```python
Model akan memproses gambar dan menyimpan hasil prediksi di folder runs/detect/predict/.
```

3.3.0.0.3 Tips: ⋄

```python
Gunakan model=yolov8s.pt atau yolov8m.pt untuk model yang lebih akurat.
```

⋄ Untuk dataset kecil, gunakan augmentasi otomatis dari YOLO. ⋄ Bisa juga menggunakan dataset lain dari Roboflow Universe. ,

8. Fine-tuning YOLOv8 Menggunakan Python (PyTorch API) Selain menggunakan command line, pelatihan YOLOv8 juga dapat dilakukan secara lang-

```python
sung di Python menggunakan API dari pustaka ultralytics. Ini memudahkan integrasi
```

dengan notebook seperti Jupyter atau Google Colab. from u l t r a l y t i c s import YOLO

```python
# Load model pre-trained
```

(YOLOv8n paling ringan ) model = YOLO( " yolov8n . pt " )

```python
# Lakukan pelatihan pada dataset
```

l o k a l model . train ( data=" helmet_dataset/data . yaml " , epochs =20, imgsz=640)

```python
# Evaluasi
```

performa model metrics = model . val () print ( metrics )

```python
# Prediksi pada gambar baru
```

r e s u l t s = model ( " helmet_dataset/images/ valid /sample1 . jpg " ) r e s u l t s [ 0 ] . show ()

```python
# Simpan h a s i l
```

p r e d i k s i r e s u l t s [ 0 ] . save ( save_dir=" predictions / " )

```python
# Akses model
```

t e r b a i k best_model = YOLO( " runs/ detect / train / weights / best . pt " )

```python
# Gunakan untuk
```

p r e d i k s i best_model ( " helmet_dataset/images/ t e s t /img5 . jpg " ) . show () 3.3.0.0.9 Catatan: ⋄

```python
File data.yaml berisi informasi tentang path train, val, dan daftar kelas.
```

⋄ Roboflow menyediakan dataset dengan format ini secara otomatis saat memilih ekspor YOLOv8.

9. Catatan Tambahan Berikut beberapa contoh dataset lain dari Roboflow: ⋄ Pothole Detection https://universe.roboflow.com/roboflow-100/pothole-detection-8yszz ⋄ Dataset Umum Lainnya: https://universe.roboflow.com/object-detection
