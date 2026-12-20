---
moduleId: "modul-2"
chapterSlug: "06-metode-pelatihan"
chapterNumber: 6
title: "Metode Pelatihan"
authors: "Tim Pembina IOAI Indonesia"
edition: "Juli 2025"
language: "id"
estimatedMinutes: 13
sourcePdfUrl: "https://ioai.toki.id/assets/modul/Modul_2_IOAI__Pengenalan_Machine_Learning__ML_.pdf"
---

# Bab 6: Metode Pelatihan

## 6.1 Optimasi dengan Gradient Descent

Gradient Descent (GD) adalah algoritma optimasi yang paling umum digunakan dalam pelatihan model machine learning dan deep learning. Tujuan dari GD adalah untuk meminimalkan fungsi kerugian (loss function) dengan bergerak ke arah negatif gradien dari fungsi tersebut. Prinsip Dasar Gradient Descent Jika f (\theta) adalah fungsi kerugian (loss) yang ingin kita minimalkan terhadap parameter \theta, maka update parameter dilakukan dengan: \theta(t+1) = \theta(t) -\eta\nabla f

\theta(t) di mana: ⋄ \theta(t) adalah nilai parameter pada iterasi ke-t ⋄ \eta adalah learning rate ⋄ \nabla f

\theta(t) adalah gradien fungsi kerugian terhadap \theta Visualisasi Fungsi Loss dan Lintasan Gradient Descent Untuk membantu memahami bagaimana Gradient Descent bekerja, kita dapat memvisualisasikan bentuk permukaan fungsi loss dan lintasan pergerakan parameter menuju minimum global. ⋄ Fungsi loss sederhana dapat ditulis sebagai: L (w1, w2) = (w1 -3)2 + (w2 + 2)2 Minimum global dari fungsi ini berada pada titik (w1, w2) = (3, -2). Simulasi Gradient Descent dari titik awal (w1, w2) = (-4, 4) menunjukkan lintasan parameter menuju minimum ditunjukkan pada Gambar 6.2. Catatan: ⋄ Setiap langkah GD bergerak ke arah negatif gradien.

(a) Kontur fungsi loss (b) Permukaan 3D loss Gambar 6.1. Visualisasi fungsi loss dan proses optimasi dengan Gradient Descent. ⋄ Langkah yang terlalu besar bisa melampaui minimum, sedangkan terlalu kecil membuat proses lambat. ⋄

Optimizer seperti ADAM menggabungkan momentum dan adaptasi ukuran langkah


agar lebih stabil dan cepat. Batch Gradient Descent Pada batch gradient descent, seluruh data digunakan untuk menghitung gradien sebelum parameter diperbarui. Ini membuat proses stabil namun bisa sangat lambat untuk dataset besar. Contoh Python:

```python
import numpy as np
# fungsi: f(x) = (x - 3)^2
def f(x):
    return (x - 3)**2
# turunan: f'(x) = 2(x - 3)
def grad_f(x):
    return 2 * (x - 3)
# inisialisasi
x = 0.0
eta = 0.1
history = []
for i in range(20):
    x = x - eta * grad_f(x)
```

Gambar 6.2. Lintasan Gradient Descent pada permukaan kontur loss.

```python
history.append(x)
print("Nilai minimum mendekati:", x)
```

Stochastic Gradient Descent (SGD) SGD memperbarui parameter berdasarkan satu data saja secara acak. Ini membuat proses lebih cepat namun fluktuatif. Contoh ilustrasi Python:

```python
# simulasi data linear: y = 2x + noise
X = np.random.rand(100)
y = 2 * X + np.random.randn(100) * 0.1
w = 0.0
# inisialisasi bobot
eta = 0.05
for epoch in range(10):
    for i in range(100):
        xi, yi = X[i], y[i]
        grad = 2 * (w * xi - yi) * xi
        w -= eta * grad
        print("Bobot w mendekati:", w)
```

Mini-batch Gradient Descent Mini-batch GD adalah kompromi antara batch dan SGD. Data dibagi dalam batch kecil (misal 32 atau 64), dan parameter diperbarui per batch.

```python
batch_size = 16
```

Gambar 6.3. Ilustrasi momentum (sumber: scaler.com)

```python
for epoch in range(10):
    perm = np.random.permutation(len(X))
    X_shuffled = X[perm]
    y_shuffled = y[perm]
    for i in range(0, len(X), batch_size):
        xb = X_shuffled[i:i+batch_size]
        yb = y_shuffled[i:i+batch_size]
        grad = 2 * np.mean((w * xb - yb) * xb)
        w -= eta * grad
```

Momentum Salah satu kelemahan dari metode gradient descent standar adalah kecepatannya yang lambat saat menghadapi lembah yang sempit dan curam dalam satu arah, namun datar pada arah lainnya (contohnya: fungsi kerugian berbentuk seperti mangkuk memanjang). Dalam situasi seperti ini, GD bisa berosilasi maju-mundur di sepanjang arah curam dan bergerak sangat lambat ke arah minimum global. Momentum adalah teknik yang diperkenalkan untuk mengurangi osilasi dan mempercepat konvergensi. Idenya mirip seperti fisika klasik: saat bola menggelinding ke bawah lereng, kecepatannya akan bertambah karena momentum. Dengan momentum, kita tidak hanya mempertimbangkan gradien saat ini, tetapi juga "kecepatan" dari langkah-langkah sebelumnya. Ini membuat pergerakan ke arah gradien menjadi lebih mulus dan cepat, terutama dalam lembah sempit atau permukaan loss yang bergelombang. Gambar 6.3 menunjukkan ilustrasi dampak penerapan momentum terhadap proses optimasi. Rumus: vt = \gammavt-1 + \eta\nabla f

\theta(t) \theta(t+1) = \theta(t) -vt di mana:

⋄ vt adalah "kecepatan" akumulatif dari arah gradien sebelumnya ⋄ \gamma \in (0, 1) adalah koefisien momentum, biasanya dipilih 0.9 ⋄ \eta adalah learning rate Dengan adanya momentum, update parameter akan tetap "bergerak" dalam arah yang konsisten meskipun gradiennya kecil , dan dapat membantu keluar dari lokal minima kecil. Contoh Implementasi Python:

```python
w = 0.0
# parameter
v = 0.0
# momentum
eta = 0.05
# learning rate
gamma = 0.9
# momentum coefficient
for epoch in range(10):
    for i in range(100):
        xi, yi = X[i], y[i]
        grad = 2 * (w * xi - yi) * xi
        v = gamma * v + eta * grad
        w -= v
        print("Bobot akhir:", w)
```

## 6.2 Algoritma Optimasi Modern

Meskipun Gradient Descent dan variasinya seperti momentum bekerja dengan baik, ada beberapa kekurangan pada pendekatan klasik, terutama dalam hal: ⋄ Pengaturan learning rate yang sensitif. ⋄ Kecepatan konvergensi berbeda untuk setiap dimensi/parameter. ⋄ Performa lambat saat menghadapi fitur dengan skala berbeda. Untuk mengatasi hal tersebut, berbagai algoritma optimasi modern telah dikembangkan, di antaranya: Adagrad, RMSprop, dan Adam. Adagrad (Adaptive Gradient) Adagrad secara otomatis menyesuaikan learning rate untuk setiap parameter berdasarkan seberapa sering parameter tersebut diperbarui. Prinsip: Parameter yang sering mendapatkan gradien besar akan memiliki learning rate yang lebih kecil, sedangkan parameter yang jarang diupdate akan memiliki learning rate yang lebih besar. Rumus update: gt = \nabla f (\thetat)

Gt = Gt-1 + g2 t \thetat+1 = \thetat - \eta \sqrt{}Gt + ϵgt Kelebihan: Efektif untuk fitur sparse (jarang muncul). Kekurangan: Akumulasi gradien bisa menyebabkan learning rate terlalu kecil (mati). RMSprop (Root Mean Square Propagation) Untuk mengatasi penurunan learning rate yang terlalu agresif seperti pada Adagrad, RMSprop menggunakan rata-rata bergerak dari kuadrat gradien. gt = \nabla f (\thetat) E[g2]t = \gammaE[g2]t-1 + (1 -\gamma) g2 t \thetat+1 = \thetat - \eta q E[g2]t + ϵ gt Nilai \gamma biasanya 0.9. Kelebihan: Tidak menurunkan learning rate terlalu drastis. Adam (Adaptive Moment Estimation) Adam menggabungkan keuntungan dari momentum dan RMSprop, yaitu: ⋄ Estimasi rata-rata pertama (momentum dari gradien) ⋄ Estimasi rata-rata kedua (kuadrat gradien) Rumus: mt = \beta1mt-1 + (1 -\beta1) gt vt = \beta2vt-1 + (1 -\beta2) g2 t ˆmt = mt 1 -\betat , ˆvt = vt 1 -\betat \thetat+1 = \thetat - \eta \sqrt{}ˆvt + ϵ ˆmt Nilai umum: ⋄ \beta1 = 0.9 ⋄ \beta2 = 0.999 ⋄ ϵ = 10-8 Kelebihan: ⋄ Sangat populer dan stabil untuk banyak arsitektur deep learning. ⋄ Menangani sparse gradient dan fitur skala berbeda dengan baik.

6.3. Pembagian Dataset: Latih, Validasi, dan Uji Contoh Implementasi Adam di Python Untuk ilustrasi sederhana: Catatan: Biasanya Adam digunakan melalui library

seperti PyTorch atau TensorFlow.

```python
m, v = 0, 0
beta1, beta2 = 0.9, 0.999
epsilon = 1e-8
w = 0.0
for t in range(1, 101):
    g = 2 * (w - 3)
    # grad dari f(w) = (w - 3)^2
    m = beta1 * m + (1 - beta1) * g
    v = beta2 * v + (1 - beta2) * g**2
    m_hat = m / (1 - beta1**t)
    v_hat = v / (1 - beta2**t)
    w -= 0.1 * m_hat / (np.sqrt(v_hat) + epsilon)
    print("Estimasi w mendekati:", w)
```

## 6.3 Pembagian Dataset: Latih, Validasi, dan Uji

Dalam proses pelatihan model machine learning, sangat penting untuk membagi data menjadi beberapa bagian yang berbeda agar model dapat belajar secara efektif dan dievaluasi secara adil. Umumnya, dataset dibagi menjadi tiga bagian utama:

1. Training set (data latih): Digunakan untuk melatih model. Model mempelajari pola dari data ini.

2. Validation set (data validasi): Digunakan untuk mengevaluasi performa model selama proses pelatihan, terutama untuk tuning hyperparameter dan mencegah overfitting.

3. Test set (data uji): Digunakan untuk mengevaluasi performa akhir dari model pada data yang benar-benar baru dan belum pernah dilihat sebelumnya. Gambar 6.4 menunjukkan ilustrasi pembagian data latih, validasi dan uji. Proporsi Umum Proporsi pembagian bisa bervariasi, namun secara umum: ⋄ 60% data latih, 20% validasi, 20% uji ⋄ 70% latih, 30% uji (tanpa validasi jika validasi silang digunakan)

Gambar 6.4. Pembagian data latih, validasi dan uji Mengapa Perlu Dipisah? Tanpa memisahkan data uji, kita tidak bisa menilai apakah model benar-benar generalisasi ke data baru. Jika kita mengevaluasi pada data yang sama dengan data pelatihan, hasilnya bias karena model bisa saja hanya "menghafal" data latih (overfitting). Contoh Implementasi di Python (dengan scikit-learn)

```python
from sklearn.datasets import load_iris
from sklearn.model_selection import train_test_split
# Muat dataset
X, y = load_iris(return_X_y=True)
# Bagi menjadi data latih dan data uji (80:20)
X_train, X_temp, y_train, y_temp = train_test_split(X, y,
test_size=0.4, random_state=42)
# Bagi sisanya menjadi validasi dan uji (masing-masing 50%)
X_val, X_test, y_val, y_test = train_test_split(X_temp, y_temp,
test_size=0.5, random_state=42)
print("Ukuran data latih:", len(X_train))
print("Ukuran data validasi:", len(X_val))
print("Ukuran data uji:", len(X_test))
```

## 6.4 Validasi Silang (Cross Validation)

Validasi silang adalah teknik evaluasi model yang lebih andal dan efisien dibandingkan pembagian data secara tetap (hold-out). Tujuan utamanya adalah untuk memastikan bahwa performa model tidak bergantung pada subset data tertentu saja, sehingga hasil evaluasi menjadi lebih stabil dan umum. Gambar 6.5 menunjukkan ilustrasi validasi silang dengan K-Fold Cross-validation.

Gambar 6.5. Validasi silang dengan K-Fold Hold-Out Validation Ini adalah metode paling sederhana, di mana dataset dibagi menjadi dua atau tiga bagian (train-validation-test) seperti pada subbab sebelumnya. Kelemahan utamanya adalah performa model bisa sangat tergantung pada cara data dibagi , bisa jadi hasilnya bagus hanya karena data kebetulan "mudah". K-Fold Cross Validation K-Fold CV membagi data menjadi K bagian (fold). Proses dilakukan sebanyak K kali: ⋄ Setiap kali, satu fold digunakan sebagai data validasi, dan sisanya digunakan sebagai data latih. ⋄ Hasil evaluasi dari tiap fold dirata-ratakan untuk mendapatkan metrik akhir. Biasanya K = 5 atau K = 10. Ilustrasi K-Fold dengan K = 5: Fold 1: Val: D1, Train: D2 ∪D3 ∪D4 ∪D5 Fold 2: Val: D2, Train: D1 ∪D3 ∪D4 ∪D5 ... Stratified K-Fold Untuk data klasifikasi, penting agar proporsi kelas seimbang di setiap fold. Stratified K-Fold menjaga distribusi kelas agar tetap representatif di setiap fold.

Leave-One-Out (LOO) LOO adalah kasus ekstrem dari K-Fold dengan K = n (jumlah data). Setiap data diuji satu per satu, sisanya dilatih. Sangat akurat tapi sangat mahal secara komputasi. Contoh Implementasi K-Fold di Python

```python
from sklearn.datasets import load_iris
from sklearn.model_selection import KFold, StratifiedKFold
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score
import numpy as np
X, y = load_iris(return_X_y=True)
kf = KFold(n_splits=5, shuffle=True, random_state=42)
# Atau gunakan Stratified K-Fold untuk
# menjaga proporsi kelas di setiap lipatan
# kf = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)
scores = []
for train_index, val_index in kf.split(X):
    X_train, X_val = X[train_index], X[val_index]
    y_train, y_val = y[train_index], y[val_index]
    model = LogisticRegression(max_iter=1000)
    model.fit(X_train, y_train)
    y_pred = model.predict(X_val)
    scores.append(accuracy_score(y_val, y_pred))
    print("Akurasi rata-rata:", np.mean(scores))
```

> **Catatan:** Kapan dan Mengapa Menggunakan Cross-Validation Cross-validation sangat berguna ketika ukuran dataset terbatas. Dengan membagi data menjadi beberapa lipatan, kita dapat: ⋄ Menggunakan seluruh data untuk pelatihan dan evaluasi secara bergantian ⋄ Mendapatkan estimasi performa model yang lebih stabil dan tidak bergantung pada satu pembagian tertentu ⋄ Menghindari bias evaluasi yang dapat terjadi jika kita hanya mengandalkan satu

train/test split


Namun, perlu diperhatikan bahwa: ⋄ Cross-validation memerlukan waktu komputasi yang lebih besar, karena model dilatih berulang kali sebanyak jumlah lipatan (k). ⋄ Oleh karena itu, CV sebaiknya digunakan saat dataset cukup kecil atau saat kita

Gambar 6.6. Ilustrasi hyperparameter tuning ingin mengevaluasi model secara menyeluruh (misalnya dalam riset atau kompetisi).

## 6.5 Tuning Hyperparameter

Hyperparameter adalah parameter yang tidak dipelajari langsung oleh model dari data, melainkan harus ditentukan sebelum pelatihan dimulai. Contohnya meliputi: ⋄ Learning rate pada algoritma optimasi ⋄ Jumlah tetangga pada KNN ⋄ Nilai C dan \gamma pada SVM ⋄ Jumlah pohon pada Random Forest Memilih kombinasi hyperparameter yang tepat sangat penting untuk mendapatkan model yang berkinerja baik dan mampu generalisasi. Untuk melakukan pemilihan ini, kita harus mencoba beberapa kombinasi nilai yang mungkin untuk semua hyperparameter, dan memilih yang menghasilkan model terbaik (Gambar 6.6). Grid Search Metode paling umum dan sederhana: mencoba semua kombinasi dari beberapa nilai hyperparameter yang telah ditentukan sebelumnya. Contoh: Untuk KNN, kita ingin mencoba nilai k = 1 hingga 10 dan menggunakan cross-validation untuk mengevaluasi performanya.

```python
from sklearn.model_selection import GridSearchCV
from sklearn.neighbors import KNeighborsClassifier
param_grid = {'n_neighbors': np.arange(1, 11)}
grid = GridSearchCV(KNeighborsClassifier(), param_grid, cv=5)
grid.fit(X, y)

print("Nilai k terbaik:", grid.best_params_)
print("Akurasi terbaik:", grid.best_score_)
```

Random Search Daripada mencoba semua kombinasi, random search mencoba kombinasi secara acak dari ruang parameter yang telah ditentukan. Ini lebih efisien saat ruang parameter besar. Bayesian Optimization (Lanjutan) Merupakan pendekatan yang lebih cerdas dengan memodelkan fungsi objektif (misalnya akurasi) dan memilih kombinasi hyperparameter berdasarkan prediksi performa terbaik.

Contoh tools: Optuna, Hyperopt, skopt.


## 6.6 Underfitting dan Overfitting

Salah satu tantangan dalam membangun model machine learning adalah mendapatkan model yang tidak terlalu sederhana maupun terlalu kompleks. Dua konsep penting dalam konteks ini adalah underfitting dan overfitting. Underfitting Underfitting terjadi ketika model terlalu sederhana untuk menangkap pola dalam data. Akibatnya, baik pada data latih maupun uji, akurasinya rendah. Contoh penyebab underfitting: ⋄ Model terlalu sederhana (misalnya regresi linier untuk pola nonlinier) ⋄ Terlalu sedikit fitur ⋄ Waktu pelatihan terlalu singkat Overfitting Overfitting terjadi ketika model terlalu kompleks dan belajar terlalu banyak dari data latih, termasuk noise. Model memiliki akurasi tinggi pada data latih, namun buruk pada data uji. Contoh penyebab overfitting: ⋄ Model terlalu kompleks (misalnya decision tree sangat dalam) ⋄ Jumlah fitur terlalu banyak ⋄ Jumlah data terlalu sedikit Sebuah model yang baik adalah model yang mampu menghindari underfitting serta overfitting dan memiliki kemampuan generalisasi yang paling baik (Gambar 6.7). Trade-off Bias dan Varians

- Bias tinggi \to underfitting - Varians tinggi \to overfitting

Gambar 6.7. Ilustrasi underfitting dan overfitting Tujuan pelatihan adalah menemukan titik optimal antara bias dan varians. Solusi terhadap Overfitting ⋄ Menggunakan lebih banyak data ⋄ Regularisasi (misalnya L1/L2) seperti pada LASSO/Ridge ⋄ Early stopping ⋄ Reduksi dimensi (PCA) ⋄ Cross-validation Learning Curve Learning curve adalah grafik yang menunjukkan performa model (biasanya akurasi atau error) terhadap ukuran data latih. Ini dapat digunakan untuk mendiagnosis underfitting atau overfitting. ⋄ Jika akurasi latih dan uji sama-sama rendah \to underfitting ⋄ Jika akurasi latih tinggi tetapi uji rendah \to overfitting Contoh Visualisasi Learning Curve (Python)

```python
from sklearn.model_selection import learning_curve
from sklearn.linear_model import LogisticRegression
import matplotlib.pyplot as plt
import numpy as np
train_sizes, train_scores, test_scores = learning_curve(
LogisticRegression(max_iter=1000),
X, y,
train_sizes=np.linspace(0.1, 1.0, 5),
cv=5

)
train_scores_mean = train_scores.mean(axis=1)
test_scores_mean = test_scores.mean(axis=1)
plt.plot(train_sizes, train_scores_mean, label="Train")
plt.plot(train_sizes, test_scores_mean, label="Validation")
plt.xlabel("Jumlah data latih")
plt.ylabel("Akurasi")
plt.legend()
plt.title("Learning Curve")
plt.show()
```

Referensi dan Bahan Bacaan Lanjutan Untuk mempelajari lebih lanjut tentang optimasi, overfitting, hyperparameter tuning, dan teknik pelatihan model lainnya, berikut beberapa sumber yang direkomendasikan: ⋄ Deep Learning Book - Ian Goodfellow, Yoshua Bengio, Aaron Courville Bab 8 membahas algoritma optimasi berbasis gradient descent dan variannya.

https://www.deeplearningbook.org/


⋄ CS231n: Optimization for Training Deep Models (Stanford University) Penjelasan singkat dan visual tentang gradient descent, momentum, RMSprop, Adam.

https://cs231n.github.io/optimization-1/


⋄ Scikit-learn User Guide: Model Evaluation and Tuning Panduan tentang cross-validation, grid search, dan hyperparameter tuning.

https://scikit-learn.org/stable/model_selection.html


⋄ Google Developers - Machine Learning Crash Course: Generalization Materi interaktif tentang overfitting, underfitting, dan generalisasi.

https://developers.google.com/machine-learning/crash-course/generalization/

```python
video-lecture
```

⋄ Machine Learning Mastery - Tutorials and Guides Artikel dan contoh Python praktis untuk evaluasi dan tuning model.

https://machinelearningmastery.com/
