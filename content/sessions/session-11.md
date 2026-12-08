---
session: 11
title_fa: شباهت گرافی وردنت، LSTM/GRU و مکانیزم توجه
title_en: WordNet Graph Similarity, LSTM/GRU & Attention
summary_fa: شباهت‌سنجی گرافی در وردنت بر اساس معکوس کوتاه‌ترین مسیر و محتوای اطلاعات، تفکیک امبدینگ سنس از امبدینگ واژه، الگوریتم لسک، معماری LSTM و GRU برای حفظ وابستگی‌های طولانی، و پایهٔ مکانیزم توجه و ترانسفورمر با Query، Key و Value.
lecturer: دکتر مهرنوش شمس‌فرد
tags: [وردنت, شباهت گرافی, سنس امبدینگ, WSD, LSTM, GRU, توجه, ترانسفورمر]
---

## ۱. شباهت‌سنجی گرافی وردنت در برابر امبدینگ‌های برداری | WordNet Graph Similarity vs. Vector Embeddings

در جلسهٔ گذشته، ماتریس‌های هم‌رخدادی واژه-بافت (Word-Context Matrix) بررسی شدند که درایه‌های آن بر اساس فراوانی (Count) یا شاخص PPMI پر می‌شدند. این جلسه رویکرد جایگزینِ شباهت‌سنجی بر پایهٔ پایگاه‌های دانش گرافی (Graph-based Knowledge Bases) مانند وردنت و فارس‌نت را شرح می‌دهد.

### ۱.۱. فرمول شباهت گرافی بر اساس معکوس فاصله

در یک گراف معنایی، گره‌ها مفاهیم و یال‌ها روابط معنایی‌اند. برای پر کردن ماتریس شباهت به‌جای هم‌رخدادی متنی می‌توان از معکوس کوتاه‌ترین مسیر در گراف استفاده کرد:

$\text{Sim}_{\text{graph}}(w_i, w_j) = \frac{1}{d(w_i, w_j) + 1}$

- $d(w_i, w_j)$ برابر تعداد یال‌های کوتاه‌ترین مسیر بین دو گره $w_i$ و $w_j$ است.
- جمع کردن عدد ۱ در مخرج از تقسیم بر صفر هنگام شباهت‌سنجی یک گره با خودش ($d(w_i, w_i) = 0$) جلوگیری می‌کند.

::: note چرا معکوس؟
هرچه مسیر گرافی کوتاه‌تر باشد، مقادیر شباهت بزرگ‌تر می‌شود؛ بنابراین ساختار سلسله‌مراتبی و روابط صریح وردنت به‌صورت عددی در ماتریس شباهت منعکس می‌شود.
:::

### ۱.۲. روابط ساختاری در شبکه‌های واژگانی | Relations in WordNet

روابط وردنت به دو دستهٔ روابط بین مفاهیم/سنس‌ها (Sense-level Relations) و روابط بین صورت‌های واژگانی (Word-form Relations) تقسیم می‌شوند.

**۱) روابط سلسله‌مراتبی (Hypernymy & Hyponymy)**

- **هایپرنیمی (Hypernymy — جنس/پدر):** رابطهٔ مفهوم عام‌تر به خاص‌تر؛ مثلاً «وسیلهٔ نقلیه» هایپرنیم «خودرو» است.
- **هایپونیمی (Hyponymy — فصل/فرزند):** رابطهٔ مفهوم خاص‌تر به عام‌تر؛ مثلاً «تاکسی» هایپونیم «خودرو» است.
- **تروپونیمی (Troponymy):** رابطهٔ هایپونیمی در افعال که شیوهٔ انجام فعل را نشان می‌دهد؛ مثلاً «خورپف کردن» نسبت به «خوابیدن» یا «دویدن» نسبت به «حرکت کردن».

**۲) روابط جزء و کل (Meronymy & Holonymy)**

| نوع مرونیمی | تعریف | مثال‌های کلاس |
|---|---|---|
| Member Meronymy | عضویت فرد یا شیء در یک مجموعه یا سازمان | عضویت خلبان در کادر پرواز، عضو در سازمان |
| Part Meronymy | جزء ساختاری فیزیکی که جنسش با جنس کل متفاوت است | دستگیره برای در، انگشت برای دست |
| Substance Meronymy | مادهٔ سازنده یا تشکیل‌دهندهٔ کل | اکسیژن در آب، آب‌لیمو در شربت آب‌لیمو |

**۳) رابطهٔ تضاد (Antonymy)**

تضاد می‌تواند در اسم، صفت یا فعل باشد و شامل تضادهای باینری (دو‌مقداری مانند والد/فرزند یا پدر/مادر) و تضادهای طیفی/جهتی (مانند سیاه/سفید یا بالا/پایین) است.

**۴) روابط بین صورت‌های واژگانی (Derivationally Related Forms)**

تنها رابطه‌ای که به‌جای سنس‌ها بین صورت‌های کلمات برقرار می‌شود، رابطهٔ مشتق‌گیری لغوی است؛ مانند رابطهٔ واژهٔ «شیر» با «شیرخواره».

**۵) روابط فعلی: استلزام در برابر علیت (Entailment vs. Causality)**

- **استلزام (Entailment):** رابطهٔ منطقی که در آن وقوع یک فعل، وقوع فعل دیگر را ناشی می‌شود؛ مثلاً «خورپف کردن» مستلزم «خوابیدن» است.
- **علیت (Causality):** رابطهٔ علت و معلولی. Entailment معکوس Causality نیست؛ مثلاً «دویدن» باعث «نفس‌نفس زدن» می‌شود، اما «نفس‌نفس زدن» مستلزم «دویدن» نیست، چون می‌تواند ناشی از اضطراب باشد.

::: warning دام رایج: Entailment ≠ معکوس Causality
دویدن → نفس‌نفس زدن (علیت) برقرار است، اما نفس‌نفس زدن → دویدن (استلزام) برقرار نیست. پیش‌نیاز، علیت و استلزام سه رابطهٔ متفاوت‌اند.
:::


## ۲. تفکیک کلمه و معنا | Word vs. Sense

### ۲.۱. ابعاد ماتریس و امبدینگ سنس

تفاوت کلیدی امبدینگ‌های مبتنی بر وردنت با Word2Vec، برخورد با تعدد معانی (Polysemy) است:

- **در Word2Vec:** به هر صورت واژه (Word Form) مانند «شیر» صرفاً یک بردار ثابت اختصاص می‌یابد (امبدینگ ایستا).
- **در وردنت:** گره‌های گراف دسته‌های هم‌معنا یا Synset (سنس) هستند؛ بنابراین ماتریس شباهت به‌جای ابعاد $|V| \times |V|$ ابعاد $\text{Sense} \times \text{Sense}$ دارد (در فارسی حدود ۱٫۵ برابر تعداد واژه‌ها). خروجی این روش امبدینگ سنس (Sense Embedding) است، نه امبدینگ واژه (Word Embedding).

### ۲.۲. محتوای اطلاعات و پایین‌ترین پدر مشترک | Information Content & LCS

برای محاسبهٔ دقیق‌تر شباهت دو مفهوم در سلسله‌مراتب وردنت از پایین‌ترین پدر مشترک (Lowest Common Subsumer — LCS) و محتوای اطلاعات (Information Content) استفاده می‌شود:

$IC(c) = -\log P(c)$

که در آن $P(c)$ احتمال وقوع مفهوم $c$ و تمام مفاهیم زیرمجموعه‌اش در یک پیکرهٔ متنی است.

$\text{Sim}_{\text{Resnik}}(c_1, c_2) = -\log P(LCS(c_1, c_2)) = IC(LCS(c_1, c_2))$

هرچه پدر مشترک دو مفهوم پایین‌تر (خاص‌تر) باشد، $P(LCS)$ کوچک‌تر و در نتیجه $IC$ و شباهت بزرگ‌تر می‌شود. برای نمونه، LCS «تاکسی» و «کامیون» «وسیلهٔ نقلیه» است و LCS «سیب» و «موز» میوه است.

### ۲.۳. الگوریتم لسک برای رفع ابهام معنایی | Lesk (WSD)

الگوریتم لسک از تعاریف متنی وردنت (Gloss) برای تعیین معنای صحیح کلمه در بافت استفاده می‌کند:

$\hat{s} = \arg\max_{s \in \text{Senses}(w)} \text{Overlap}(\text{Gloss}(s), \text{Context}(w))$

کلمات بافت جمله با کلمات تعریف متنی (Gloss) هر معنا مقایسه می‌شوند و معنایی با بیشترین هم‌پوشانی واژگانی انتخاب می‌شود.


## ۳. مدل‌های توالی حافظه‌دار: LSTM و GRU | Memory-based Sequence Models

### ۳.۱. چالش ناپدید شدن گرادیان

شبکه‌های RNN ساده به دلیل ضرب‌های متوالی ماتریس‌های وزن در انتشار به عقب در زمان (Backpropagation Through Time) دچار محو شدن یا انفجار گرادیان می‌شوند و نمی‌توانند وابستگی‌های طولانی‌مدت (Long-Distance Dependencies) را حفظ کنند.

### ۳.۲. معماری LSTM

شبکهٔ حافظهٔ کوتاه‌مدت بلند (Long Short-Term Memory) با افزودن خط حافظهٔ سلول ($C_t$) و سه گیت کنترلی مبتنی بر سیگموئید جریان اطلاعات را مدیریت می‌کند. گیت‌ها ضرب عنصر‌به‌عنصر ($\odot$) انجام می‌دهند؛ یعنی نگه‌داشتن، افزودن یا حذف کامل اطلاعات.

پنج معادلهٔ این شبکه در یک بلوک، به ترتیب گام‌ها، کنار هم آمده است:

```math
== گام ۱ — گیت فراموشی (Forget Gate)
f_t = \sigma(W_f \cdot [h_{t-1}, x_t] + b_f)
== گام ۲ — گیت ورودی (Input Gate)
i_t = \sigma(W_i \cdot [h_{t-1}, x_t] + b_i)
== گام ۲ — مقدار نامزد
\hatC_t = \tanh(W_c \cdot [h_{t-1}, x_t] + b_c)
== گام ۳ — به‌روزرسانی حالت سلول
C_t = f_t \odot C_{t-1} + i_t \odot \hatC_t
== گام ۴ — گیت خروجی و حالت مخفی
o_t = \sigma(W_o \cdot [h_{t-1}, x_t] + b_o)
h_t = o_t \odot \tanh(C_t)
```

```math
== گام ۱: گیت فراموشی (Forget Gate)
f_t = \sigma(W_f \cdot [h_{t-1}, x_t] + b_f)
```

**گام ۲ — گیت ورودی (Input Gate) و مقدار نامزد:** تعیین می‌کند چه اطلاعات جدیدی ذخیره شود:

```math
== گام ۲: گیت ورودی و مقدار نامزد
i_t = \sigma(W_i \cdot [h_{t-1}, x_t] + b_i)
\hatC_t = \tanh(W_c \cdot [h_{t-1}, x_t] + b_c)
```

**گام ۳ — به‌روزرسانی حالت سلول (Cell State):**

```math
== گام ۳: به‌روزرسانی حالت سلول
C_t = f_t \odot C_{t-1} + i_t \odot \hatC_t
```

**گام ۴ — گیت خروجی (Output Gate) و حالت مخفی جدید:**

```math
== گام ۴: گیت خروجی و حالت مخفی جدید
o_t = \sigma(W_o \cdot [h_{t-1}, x_t] + b_o)
h_t = o_t \odot \tanh(C_t)
```

```svg
<svg viewBox="0 0 760 420" fill="none" aria-hidden="true">
  <defs>
    <marker id="lstm-arr" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M0 0 8 4 0 8z" fill="currentColor"/>
    </marker>
  </defs>

  <!-- caption + terminals -->
  <g font-family="Vazirmatn, sans-serif" text-anchor="middle" fill="currentColor">
    <text x="380" y="20" font-size="12.5" font-weight="600">LSTM — یک گام زمانی (t)</text>
    <text x="58" y="108" font-size="11" text-anchor="end">C(t−1)</text>
    <text x="720" y="108" font-size="11">C(t)</text>
    <text x="58" y="338" font-size="11" text-anchor="end">h(t−1)</text>
    <text x="720" y="338" font-size="11">h(t)</text>
    <text x="380" y="412" font-size="11">x(t)</text>
  </g>

  <!-- ============ cell-state line, flow left -> right ============ -->
  <!-- C(t-1) -> ×f -->
  <line x1="64" y1="104" x2="268" y2="104" stroke="currentColor" stroke-opacity=".7" stroke-width="1.6" marker-end="url(#lstm-arr)"/>
  <!-- ×f -> + -->
  <line x1="300" y1="104" x2="428" y2="104" stroke="currentColor" stroke-opacity=".7" stroke-width="1.6" marker-end="url(#lstm-arr)"/>
  <!-- + -> ×o -->
  <line x1="460" y1="104" x2="616" y2="104" stroke="currentColor" stroke-opacity=".7" stroke-width="1.6" marker-end="url(#lstm-arr)"/>
  <!-- ×o -> C(t) -->
  <line x1="648" y1="104" x2="712" y2="104" stroke="currentColor" stroke-opacity=".7" stroke-width="1.6" marker-end="url(#lstm-arr)"/>

  <!-- ============ operators ============ -->
  <g fill="currentColor" fill-opacity=".1" stroke="currentColor" stroke-opacity=".55" stroke-width="1.3">
    <circle cx="284" cy="104" r="16"/>
    <circle cx="444" cy="104" r="16"/>
    <circle cx="632" cy="104" r="16"/>
  </g>
  <g font-family="Vazirmatn, sans-serif" text-anchor="middle" fill="currentColor" font-size="13">
    <text x="284" y="109">×</text>
    <text x="444" y="109">+</text>
    <text x="632" y="109">×</text>
  </g>

  <!-- ============ gate row ============ -->
  <g fill="currentColor" fill-opacity=".07" stroke="currentColor" stroke-opacity=".55" stroke-width="1.3">
    <rect x="208" y="176" width="96" height="38" rx="10"/>
    <rect x="412" y="176" width="64" height="38" rx="10"/>
    <rect x="540" y="176" width="88" height="38" rx="10"/>
    <rect x="660" y="176" width="64" height="38" rx="10"/>
  </g>
  <g font-family="Vazirmatn, sans-serif" text-anchor="middle" fill="currentColor" font-size="10.5">
    <text x="256" y="194" font-size="9" opacity=".7">Forget Gate</text>
    <text x="256" y="205" font-weight="600">σ</text>
    <text x="444" y="194" font-size="9" opacity=".7">Input Gate</text>
    <text x="444" y="205" font-weight="600">σ</text>
    <text x="584" y="194" font-size="9" opacity=".7">Candidate</text>
    <text x="584" y="205" font-weight="600">tanh</text>
    <text x="692" y="194" font-size="9" opacity=".7">Output Gate</text>
    <text x="692" y="205" font-weight="600">σ</text>
  </g>

  <!-- ============ h(t-1) line, flow left -> right ============ -->
  <line x1="64" y1="340" x2="712" y2="340" stroke="currentColor" stroke-opacity=".7" stroke-width="1.6" marker-end="url(#lstm-arr)"/>

  <!-- h(t-1) taps up into every gate (dashed) -->
  <g stroke="currentColor" stroke-opacity=".4" stroke-width="1.2" stroke-dasharray="4 4">
    <line x1="256" y1="340" x2="256" y2="214"/>
    <line x1="444" y1="340" x2="444" y2="214"/>
    <line x1="584" y1="340" x2="584" y2="214"/>
    <line x1="692" y1="340" x2="692" y2="214"/>
  </g>

  <!-- ============ x(t) fan into every gate ============ -->
  <line x1="380" y1="402" x2="380" y2="378" stroke="currentColor" stroke-opacity=".6" stroke-width="1.5" marker-end="url(#lstm-arr)"/>
  <circle cx="380" cy="378" r="2.6" fill="currentColor"/>
  <g stroke="currentColor" stroke-opacity=".45" stroke-width="1.2" stroke-dasharray="3 3">
    <line x1="380" y1="378" x2="256" y2="246"/>
    <line x1="380" y1="378" x2="444" y2="246"/>
    <line x1="380" y1="378" x2="584" y2="246"/>
    <line x1="380" y1="378" x2="692" y2="246"/>
  </g>

  <!-- ============ gate -> operator wiring ============ -->
  <g stroke="currentColor" stroke-opacity=".6" stroke-width="1.5" marker-end="url(#lstm-arr)">
    <!-- forget: σ -> ×f (up) -->
    <line x1="284" y1="176" x2="284" y2="124"/>
    <!-- input: σ -> + (up and right) -->
    <line x1="444" y1="176" x2="444" y2="124"/>
  </g>
  <!-- candidate: &#2360;-hat -> + (up and left) -->
  <line x1="584" y1="176" x2="460" y2="118" stroke="currentColor" stroke-opacity=".6" stroke-width="1.5" marker-end="url(#lstm-arr)"/>

  <!-- ============ tanh(C(t)) branch ============ -->
  <!-- tap off cell line between + and ×o, go down into tanh -->
  <line x1="520" y1="104" x2="520" y2="132" stroke="currentColor" stroke-opacity=".6" stroke-width="1.5"/>
  <rect x="490" y="132" width="60" height="30" rx="8" fill="currentColor" fill-opacity=".07" stroke="currentColor" stroke-opacity=".55" stroke-width="1.3"/>
  <text x="520" y="151" font-size="10.5" font-family="Vazirmatn, sans-serif" text-anchor="middle" fill="currentColor">tanh</text>
  <!-- tanh -> ×o (up and right) -->
  <line x1="550" y1="138" x2="620" y2="116" stroke="currentColor" stroke-opacity=".6" stroke-width="1.5" marker-end="url(#lstm-arr)"/>
  <circle cx="520" cy="104" r="2.6" fill="currentColor"/>

  <!-- output gate σ -> ×o -->
  <line x1="692" y1="176" x2="650" y2="120" stroke="currentColor" stroke-opacity=".6" stroke-width="1.5" marker-end="url(#lstm-arr)"/>

  <!-- ============ h(t) produced from ×o ============ -->
  <line x1="632" y1="120" x2="632" y2="318" stroke="currentColor" stroke-opacity=".6" stroke-width="1.5"/>
  <line x1="632" y1="318" x2="712" y2="318" stroke="currentColor" stroke-opacity=".6" stroke-width="1.5" marker-end="url(#lstm-arr)"/>

  <text x="512" y="112" font-size="9" font-family="Vazirmatn, sans-serif" text-anchor="end" fill="currentColor" opacity=".65">tanh(C(t))</text>
</svg>

| ویژگی | LSTM | GRU |
|---|---|---|
| حالت‌ها | حالت سلول $C_t$ + حالت مخفی $h_t$ | فقط حالت مخفی $h_t$ |
| تعداد گیت | سه گیت (فراموشی، ورودی، خروجی) | دو گیت (به‌روزرسانی، بازنشانی) |
| تعداد پارامتر | بیشتر | کمتر و سریع‌تر |
| کارایی | در توالی‌های بسیار طولانی و حافظهٔ دقیق | در حجم داده‌های کوچک‌تر اغلب قابل مقایسه یا بهتر |

::: note رفع چالش گرادیان
مسیر جمعی به‌جای ضربِ خط حافظه (به‌ویژه در $C_t = f_t \odot C_{t-1} + i_t \odot \hatC_t$) امکان عبور پایدار گرادیان در زمان‌های دور را فراهم می‌کند؛ به همین دلیل LSTM و GRU وابستگی‌های طولانی‌مدت را بهتر حفظ می‌کنند.
:::


## ۴. مکانیزم توجه | Attention Mechanism

### ۴.۱. فلسفهٔ توجه

در RNN و LSTM کل بافت گذشته مجبور است در یک بردار با طول ثابت فشرده شود که باعث تضعیف اطلاعات در فواصل طولانی می‌شود. مکانیزم توجه این محدودیت را برمی‌دارد و به مدل اجازه می‌دهد مستقیماً و با وزن‌های متفاوت به تمام کلمات قبلی نگاه کند.

### ۴.۲. سه‌گانهٔ Query، Key و Value و توجه ضرب نقطه‌ای مقیاس‌شده

در این مکانیزم هر واژه به سه بردار تصویر می‌شود:

- **Query ($Q$):** بردار پرس‌وجوی کلمهٔ جاری.
- **Key ($K$):** بردار کلید کلمات بافت برای شباهت‌سنجی.
- **Value ($V$):** بردار محتوای کلمات بافت.

```math
\text{Attention}(Q, K, V) = \text{softmax}\left(\frac{Q K^{\top}}{\sqrt{d_k}}\right) V
```

عامل $\sqrt{d_k}$ (جذر بعد بردارهای کلید) از بزرگ شدن مقادیر ضرب نقطه‌ای و اشباع تابع Softmax جلوگیری می‌کند. ماتریس $K^{\top}$ ترانهادهٔ ماتریس کلید است تا حاصل‌ضرب $Q K^{\top}$ ماتریس امتیازهای توجه (Attention Scores) با ابعاد «طول جمله × طول جمله» بسازد.

### ۴.۳. توجه چندسره و کدگذاری موقعیتی

- **توجه چندسره (Multi-Head Attention):** با اعمال چند مجموعه ماتریس $W^Q, W^K, W^V$ مستقل، مدل هم‌زمان به روابط متنی از جنبه‌های مختلف (نحوی، معنایی، مرجعی) توجه می‌کند.
- **کدگذاری موقعیتی (Positional Encoding):** چون پردازش در ترانسفورمر برخلاف RNN موازی است و ترتیب زمانی نیست، بردارهای کدگذاری موقعیتی به امبدینگ ورودی اضافه می‌شوند.
- **امبدینگ بافت‌مند (Contextual Embeddings مانند BERT):** خروجی این لایه‌ها بردارهای کاملاً بافت‌مند تولید می‌کند؛ به طوری که امبدینگ «شانه» در «سرم را شانه زدم» با «شانهٔ جاده» متفاوت است.


## ۵. پرسش و پاسخ‌های کلاس | Class Q&A

::: qa
Q | آیا می‌توان در ماتریس شباهت به‌جای هم‌رخدادی متنی یا PPMI از معکوس فاصلهٔ گرافی در وردنت استفاده کرد؟
A | بله، کاملاً معقول است. می‌توان معکوس کوتاه‌ترین فاصله در گراف وردنت را به‌صورت $\frac{1}{d(w_i, w_j) + 1}$ به‌عنوان معیار شباهت دو گره قرار داد. با این کار امبدینگ گرافی ساخته می‌شود که ارزش روابط ساختاری وردنت را در بر دارد.
Q | آیا امبدینگ حاصل از گراف وردنت مانند Word2Vec ایستا است یا تفاوتی دارد؟
A | در Word2Vec برای هر صورت واژه یک بردار ساخته می‌شود، اما در وردنت گره‌ها سنس (Synset) هستند؛ بنابراین ماتریس حاصل ابعاد $\text{Sense} \times \text{Sense}$ دارد و خروجی آن امبدینگ سنس است، نه امبدینگ واژه.
Q | تفاوت دقیق بین رابطهٔ استلزام و علیت در افعال چیست؟
A | استلزام لزوماً معکوس علیت نیست. «دویدن» باعث «نفس‌نفس زدن» می‌شود (علیت)، اما «نفس‌نفس زدن» مستلزم «دویدن» نیست، چون فرد ممکن است بر اثر اضطراب نفس‌نفس بزند. اما «خورپف کردن» مستلزم «خوابیدن» است.
Q | چرا در فرمول توجه بردار کلمه به سه بردار مجزای Query، Key و Value تجزیه می‌شود؟
A | این ابداع طراحان ترانسفورمر بود. یک کلمه وقتی نقش کلمهٔ جاری (پرس‌وجوکننده) را دارد بردار Query می‌گیرد، وقتی نقش کلمهٔ قبلی (مورد جستجو) را دارد بردار Key می‌گیرد، و وقتی می‌خواهد محتوای خود را به خروجی منتقل کند بردار Value می‌گیرد. این تفکیک نقشی یادگیری وزن‌ها را دقیق‌تر می‌کند.
:::


## ۶. واژه‌نامه | Glossary

| فارسی | English | توضیح کوتاه |
|---|---|---|
| امبدینگ سنس | Sense Embedding | بازنمایی برداری برای یک معنای خاص از کلمه (بر خلاف امبدینگ واژه) |
| رابطهٔ جزء و کل | Meronymy | رابطهٔ جز بودن یک شیء برای کل (Member, Part, Substance) |
| تروپونیمی | Troponymy | رابطهٔ هایپونیمی در افعال که شیوهٔ انجام فعل را نشان می‌دهد |
| پایین‌ترین پدر مشترک | Lowest Common Subsumer (LCS) | نزدیک‌ترین گره والد مشترک بین دو مفهوم در درخت وردنت |
| محتوای اطلاعات | Information Content (IC) | میزان اطلاعات یک مفهوم بر اساس منفی لگاریتم احتمال آن |
| رفع ابهام معنایی کلمه | Word Sense Disambiguation (WSD) | تشخیص معنای دقیق کلمهٔ چندمعنایی بر اساس بافت جمله |
| گیت فراموشی | Forget Gate | گیت کنترلی LSTM برای حذف اطلاعات غیرضروری از خط حافظه |
| واحد بازگشتی دروازه‌دار | Gated Recurrent Unit (GRU) | نسخهٔ سبک‌تر LSTM با دو گیت به‌روزرسانی و بازنشانی |
| توجه ضرب نقطه‌ای مقیاس‌شده | Scaled Dot-Product Attention | فرمول اصلی وزن‌های توجه با نرمال‌سازی $\sqrt{d_k}$ |
| توجه چندسره | Multi-Head Attention | استفادهٔ هم‌زمان از چند سر توجه برای استخراج روابط متنوع متنی |
| کدگذاری موقعیتی | Positional Encoding | افزودن اطلاعات ترتیب کلمات به امبدینگ ورودی ترانسفورمر |
| امبدینگ بافت‌مند | Contextual Embedding | بردار کلمه که بر اساس بافت و کلمات مجاور تغییر می‌کند (مانند BERT) |
