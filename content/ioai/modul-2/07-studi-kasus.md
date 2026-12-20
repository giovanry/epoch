---
moduleId: "modul-2"
chapterSlug: "07-studi-kasus"
chapterNumber: 7
title: "Studi Kasus"
authors: "Tim Pembina IOAI Indonesia"
edition: "Juli 2025"
language: "id"
estimatedMinutes: 8
sourcePdfUrl: "https://ioai.toki.id/assets/modul/Modul_2_IOAI__Pengenalan_Machine_Learning__ML_.pdf"
---

# Bab 7: Studi Kasus

Pada bab ini, kita akan mempelajari penerapan nyata dari konsep-konsep machine learning yang telah dibahas sebelumnya. Terdapat dua studi kasus: ⋄ Studi kasus klasifikasi menggunakan dataset diabetes (binary classification) ⋄ Studi kasus regresi menggunakan dataset California Housing (regresi harga rumah) Masing-masing studi kasus akan mencakup tahap:

1. Pembacaan dan eksplorasi data (EDA)

2. Praproses (imputasi, normalisasi, encoding)

3. Pemodelan dan pelatihan

4. Validasi silang dan evaluasi

5. Interpretasi hasil dan perbaikan model 7.1 7.1 Studi Kasus Klasifikasi: Prediksi Risiko Diabetes Dalam studi kasus ini, kita akan membangun model klasifikasi untuk memprediksi apakah seseorang menderita diabetes atau tidak, berdasarkan fitur-fitur medis seperti tekanan darah, kadar glukosa, dan indeks massa tubuh. Dataset yang digunakan adalah Pima Indians Diabetes Dataset, tersedia secara publik di banyak web, misalnya:

```python
https://www.kaggle.com/datasets/uciml/pima-indians-diabetes-database
```

1. Membaca Dataset dan Eksplorasi Awal Langkah pertama adalah memuat data dan melihat struktur serta ringkasan statistik:

```python
import pandas as pd
import seaborn as sns
df = pd.read_csv("diabetes.csv")
df.head()
df.describe()
df.info()
```

Visualisasi distribusi kelas target:

7.1. 7.1 Studi Kasus Klasifikasi: Prediksi Risiko Diabetes

```python
sns.countplot(data=df, x='Outcome')
```

Berikut adalah tampilan hasil plot dari perintah di atas: Gambar 7.1. Plot histogram kelas "Outcome"

```python
Catatan: Variabel Outcome bernilai 0 (tidak diabetes) atau 1 (diabetes).
```

Kita juga bisa melakukan beberapa eksplorasi lain, misalnya melihat distribusi nilai setiap variabel serta melihat korelasi antarvariabel. Berikut adalah kode Python yang dapat digunakan.

```python
# Histogram setiap variabel
df.hist(figsize=(12, 10), bins=20)
plt.tight_layout()
# Boxplot setiap fitur
plt.figure(figsize=(12, 8))
sns.boxplot(data=df)
plt.xticks(rotation=45)
plt.title("Boxplot Setiap Fitur")
plt.tight_layout()
# Plot korelasi antarvariabel
plt.figure(figsize=(10, 8))
corr = df.corr()
sns.heatmap(corr, annot=True, cmap='coolwarm', fmt=".2f", square=True)
plt.title("Matriks Korelasi Fitur")
plt.tight_layout()
```

7.1. 7.1 Studi Kasus Klasifikasi: Prediksi Risiko Diabetes Gambar 7.2 berikut menunjukkan hasil visualisasi eksplorasi data pada dataset Pima Diabetes. (a) Histogram fitur (b) Boxplot fitur (c) Korelasi antar fitur Gambar 7.2. Eksplorasi awal data Pima: histogram, boxplot, dan korelasi antar fitur

2. Praproses Data: Penanganan Nilai Tidak Valid dan Outlier

```python
Dataset Pima mengandung nilai nol untuk beberapa fitur seperti Glucose, Insulin, dan
BMI. Nilai ini tidak realistis secara medis, sehingga perlu diimputasi/diisikan dengan nilai
```

yang lebih realistis. Berikut langkah praproses yang dapat dilakukan: ⋄

```python
Nilai 0 pada fitur tertentu diganti dengan NaN
```

7.1. 7.1 Studi Kasus Klasifikasi: Prediksi Risiko Diabetes ⋄ Imputasi dilakukan menggunakan nilai median dari masing-masing kolom ⋄

```python
Outlier pada kolom Insulin dideteksi dengan metode IQR (interquartile range)
```

dan diganti dengan median ⋄

```python
Semua fitur kemudian dinormalisasi menggunakan StandardScaler
```

Kode Python:

```python
# 1. Identifikasi kolom dengan nilai 0 tidak valid
cols_zero_invalid = ["Glucose", "BloodPressure", "SkinThickness", "Insulin", "BMI"]
# Hitung berapa banyak nilai 0
print("Jumlah nilai 0 sebelum imputasi:")
print((df[cols_zero_invalid] == 0).sum())
# 2. Ganti 0 dengan NaN
df[cols_zero_invalid] = df[cols_zero_invalid].replace(0, np.nan)
# 3. Imputasi dengan nilai median
df[cols_zero_invalid] = df[cols_zero_invalid].fillna(df[cols_zero_invalid].median())
```

Selain itu, kita juga melihat bahwa ada banyak nilai outlier pada variabel Insulin. Salah satu hal yang dapat kita lakukan adalah misalnya menggantikan nilai outlier tersebut dengan nilai lain (misalnya median seperti tadi). Kode Python:

```python
# 4. Deteksi dan penanganan outlier pada kolom Insulin (IQR method)
Q1 = df["Insulin"].quantile(0.25)
Q3 = df["Insulin"].quantile(0.75)
IQR = Q3 - Q1
lower = Q1 - 1.5 * IQR
upper = Q3 + 1.5 * IQR
# Tandai outlier insulin
outliers = (df["Insulin"] < lower) | (df["Insulin"] > upper)
print(f"Jumlah outlier pada Insulin: {outliers.sum()}")
# 5. (Opsional) Ganti outlier dengan median (bukan drop)
median_insulin = df["Insulin"].median()
df.loc[outliers, "Insulin"] = median_insulin
```

3. Pelatihan Model Selanjutnya, kita dapat mulai memodelkan klasifikasi pada dataset ini menggunakan dua metode: Logistic Regression serta SVM. Berikut adalah contoh kode Python untuk melakukan hal ini. Kode Python:

7.1. 7.1 Studi Kasus Klasifikasi: Prediksi Risiko Diabetes

```python
X = df.drop(columns="Outcome")
y = df["Outcome"]
# Normalisasi fitur
scaler = StandardScaler()
X_scaled = scaler.fit_transform(X)
# Pelatihan & pengujian dengan Logistic Regression + SVM
# Split train/test
X_train, X_test, y_train, y_test = train_test_split(X_scaled, y, test_size=0.2, random
# Model Logistic Regression
logreg = LogisticRegression(max_iter=1000)
logreg.fit(X_train, y_train)
y_pred_logreg = logreg.predict(X_test)
# Model SVM
svm = SVC(kernel="rbf", C=1.0, gamma="scale")
svm.fit(X_train, y_train)
y_pred_svm = svm.predict(X_test)
# Evaluasi
print("Logistic Regression Accuracy:", accuracy_score(y_test, y_pred_logreg))
print(classification_report(y_test, y_pred_logreg))
print("SVM Accuracy:", accuracy_score(y_test, y_pred_svm))
print(classification_report(y_test, y_pred_svm))
```

Hasil dari kode di atas mungkin akan menghasilkan keluaran seperti di bawah ini

```python
Logistic Regression Accuracy: 0.6948051948051948
precision
recall
f1-score
support
0.74
0.81
0.78
0.58
0.48
0.53
accuracy
0.69
macro avg
0.66
0.65
0.65
weighted avg
0.69
0.69
0.69
SVM Accuracy: 0.7337662337662337
precision
recall
f1-score
support
0.77
0.85
0.81
0.65
0.52
0.58
```

7.1. 7.1 Studi Kasus Klasifikasi: Prediksi Risiko Diabetes

```python
accuracy
0.73
macro avg
0.71
0.68
0.69
weighted avg
0.73
0.73
0.73
```

Kita dapat juga menampilkan confusion matrix dari hasil yang didapatkan sebagai berikut:

```python
# Hitung confusion matrix
# Confusion matrices
cm_logreg = confusion_matrix(y_test, y_pred_logreg)
cm_svm = confusion_matrix(y_test, y_pred_svm)
# Buat dataframe dari confusion matrix Logistic Regression
df_logreg_cm = pd.DataFrame(cm_logreg,
index=["Actual 0", "Actual 1"],
columns=["Predicted 0", "Predicted 1"])
print("Confusion Matrix - Logistic Regression")
print(df_logreg_cm)
# Buat dataframe dari confusion matrix SVM
df_svm_cm = pd.DataFrame(cm_svm,
index=["Actual 0", "Actual 1"],
columns=["Predicted 0", "Predicted 1"])
print("\nConfusion Matrix - SVM")
print(df_svm_cm)
```

4. Evaluasi dan Interpretasi Hasil Setelah melakukan pelatihan model, kita mengevaluasi performanya menggunakan metrik berikut: ⋄ Akurasi: proporsi prediksi yang benar terhadap seluruh data uji. ⋄ Precision: proporsi prediksi positif yang benar-benar benar (menghindari false positive). ⋄ Recall: proporsi kasus positif yang berhasil ditangkap oleh model (menghindari false negative). ⋄ F1-score: rata-rata harmonik dari precision dan recall, berguna saat distribusi kelas tidak seimbang. ⋄ Support: jumlah sampel aktual dari masing-masing kelas. Interpretasi: ⋄

```python
Kelas 0 (negatif diabetes) lebih mudah diprediksi oleh kedua model, dengan recall
```

dan precision yang cukup tinggi. ⋄

```python
Kelas 1 (positif diabetes) lebih sulit diprediksi, terutama oleh Logistic Regression
```

(recall hanya 0.48).

| Metrik | Logistic Regression | SVM |
| --- | --- | --- |
| Akurasi F1-score Kelas 0 F1-score Kelas 1 Macro F1-score Weighted F1-score | 0.69 0.78 0.53 0.65 0.69 | 0.73 0.81 0.58 0.69 0.73 |

7.2. 7.2 Studi Kasus Regresi: Prediksi Harga Rumah California Tabel 7.1. Perbandingan Performansi Model ⋄

```python
Model SVM sedikit lebih baik dalam mengenali kelas 1, serta memiliki akurasi dan
```

F1-score rata-rata yang lebih tinggi. ⋄

```python
Nilai macro average menggambarkan performa rata-rata antar kelas, tanpa mem-
```

perhatikan distribusi. ⋄

```python
Nilai weighted average mempertimbangkan distribusi jumlah sampel di setiap
```

kelas (dalam hal ini, kelas 0 lebih dominan). Kesimpulan: model SVM menunjukkan performa yang lebih baik secara keseluruhan dibanding Logistic Regression untuk dataset ini.

5. Refleksi dan Pengembangan Lanjutan Setelah kita lakukan percobaan di atas, mungkin ada beberapa refleksi dan pertanyaan lanjutan sebagai berikut: ⋄ Apakah fitur-fitur tertentu sangat mempengaruhi hasil? ⋄ Apakah terjadi overfitting? ⋄ Bagaimana hasilnya jika menggunakan model berbeda? 7.2 7.2 Studi Kasus Regresi: Prediksi Harga Rumah California Studi kasus ini bertujuan membangun model regresi untuk memprediksi harga rumah di California berdasarkan fitur-fitur seperti jumlah kamar, kepadatan penduduk, dan luas tanah.

```python
Dataset yang digunakan adalah California Housing Dataset, tersedia di scikit-learn.
```

1. Membaca Dataset dan Eksplorasi Awal Kode Python:

```python
from sklearn.datasets import fetch_california_housing
import pandas as pd
import seaborn as sns
import matplotlib.pyplot as plt
```

7.2. 7.2 Studi Kasus Regresi: Prediksi Harga Rumah California

```python
# Load dataset
data = fetch_california_housing(as_frame=True)
df = data.frame
df.head()
df.describe()
```

Visualisasi distribusi target:

```python
sns.histplot(df['MedHouseVal'], bins=30, kde=True)
plt.title("Distribusi Harga Rumah (Median House Value)")
```

Visualisasi korelasi antar fitur:

```python
plt.figure(figsize=(10, 8))
sns.heatmap(df.corr(), annot=True, cmap="coolwarm")
plt.title("Korelasi antar fitur")
plt.tight_layout()
```

Kedua kode di atas menghasilkan visualisasi pada Gambar 7.3. (a) Histogram nilai target (b) Korelasi antarfitur Gambar 7.3. Eksplorasi awal data California Housing: distribusi nilai target dan korelasi antar fitur

2. Praproses Data Karena semua fitur numerik dan tidak ada missing values, langkah praproses utama adalah: ⋄ Normalisasi (standardisasi) semua fitur ⋄ Split data menjadi training dan test set

7.2. 7.2 Studi Kasus Regresi: Prediksi Harga Rumah California Kode Python:

```python
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
X = df.drop(columns="MedHouseVal")
y = df["MedHouseVal"]
# Normalisasi
scaler = StandardScaler()
X_scaled = scaler.fit_transform(X)
# Split data
X_train, X_test, y_train, y_test = train_test_split(
X_scaled, y, test_size=0.2, random_state=42
)
```

3. Pelatihan Model dan Evaluasi Kita akan menggunakan dua model regresi: Linear Regression dan Decision Tree Regression. Metrik evaluasi yang digunakan meliputi: ⋄ MAE (Mean Absolute Error) ⋄ MSE (Mean Squared Error) ⋄ RMSE (Root MSE) ⋄ R2 Score Kode Python:

```python
from sklearn.linear_model import LinearRegression
from sklearn.tree import DecisionTreeRegressor
from sklearn.metrics import mean_squared_error, mean_absolute_error, r2_score
import numpy as np
# Linear Regression
lr = LinearRegression()
lr.fit(X_train, y_train)
y_pred_lr = lr.predict(X_test)
# Decision Tree
tree = DecisionTreeRegressor(random_state=42)
tree.fit(X_train, y_train)
y_pred_tree = tree.predict(X_test)
# Evaluasi fungsi
def evaluate(y_true, y_pred, model_name):
print(f"{model_name} Evaluation:")
```
