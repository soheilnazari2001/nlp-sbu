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
دویدن ⇒ نفس‌نفس زدن (علیت) برقرار است، اما نفس‌نفس زدن ⇒ دویدن (استلزام) برقرار نیست. پیش‌نیاز، علیت و استلزام سه رابطهٔ متفاوت‌اند.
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
== گام ۱ — گیت فراموشی (Forget Gate): چه بخشی از حافظه دور ریخته شود
f_t = \sigma(W_f \cdot [h_{t-1}, x_t] + b_f)
== گام ۲ — گیت ورودی (Input Gate): چه اطلاعات جدیدی ثبت شود
i_t = \sigma(W_i \cdot [h_{t-1}, x_t] + b_i)
== گام ۲ — مقدار نامزد (Candidate): محتوای پیشنهادی سلول
\hatC_t = \tanh(W_c \cdot [h_{t-1}, x_t] + b_c)
== گام ۳ — به‌روزرسانی حالت سلول (Cell State)
C_t = f_t \odot C_{t-1} + i_t \odot \hatC_t
== گام ۴ — گیت خروجی (Output Gate) و حالت مخفی جدید
o_t = \sigma(W_o \cdot [h_{t-1}, x_t] + b_o)
h_t = o_t \odot \tanh(C_t)
```

```svg
<svg viewBox="0 0 900 480" fill="none" aria-hidden="true" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
  <defs>
    <marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse" markerUnits="strokeWidth">
      <path d="M0,1 L10,5 L0,9 Z" fill="currentColor" stroke="none"/>
    </marker>
  </defs>

  <!-- ===== cell line C(t-1) -> C(t) ===== -->
  <line x1="60" y1="110" x2="151" y2="110" marker-end="url(#ah)"/>
  <line x1="189" y1="110" x2="321" y2="110"/>
  <line x1="359" y1="110" x2="661" y2="110"/>
  <line x1="735" y1="110" x2="780" y2="110" marker-end="url(#ah)"/>
  <line x1="699" y1="110" x2="735" y2="110"/>
  <circle cx="170" cy="110" r="15"/>
  <circle cx="340" cy="110" r="15"/>
  <circle cx="680" cy="110" r="15"/>
  <text x="170" y="115.3" text-anchor="middle" font-size="15" fill="currentColor" stroke="none" font-family="'JetBrains Mono', 'DejaVu Sans Mono', monospace">×</text>
  <text x="340" y="116" text-anchor="middle" font-size="15" font-weight="600" fill="currentColor" stroke="none" font-family="'JetBrains Mono', 'DejaVu Sans Mono', monospace">+</text>
  <text x="680" y="115.3" text-anchor="middle" font-size="15" fill="currentColor" stroke="none" font-family="'JetBrains Mono', 'DejaVu Sans Mono', monospace">×</text>

  <!-- ===== gate-to-cell-line verticals ===== -->
  <line x1="170" y1="250" x2="170" y2="129" marker-end="url(#ah)"/>
  <line x1="340" y1="250" x2="340" y2="129" marker-end="url(#ah)"/>
  <line x1="680" y1="250" x2="680" y2="129" marker-end="url(#ah)"/>
  <polyline points="510,250 510,215 355,215 355,129" marker-end="url(#ah)"/>

  <!-- ===== tanh(C(t)) branch ===== -->
  <line x1="600" y1="110" x2="600" y2="140"/>
  <rect x="570" y="140" width="60" height="30" rx="4"/>
  <text x="600" y="159.5" text-anchor="middle" font-size="10" fill="currentColor" stroke="none" font-family="'JetBrains Mono', 'DejaVu Sans Mono', monospace">tanh</text>
  <line x1="630" y1="155" x2="661.5" y2="120" marker-end="url(#ah)"/>
  <text x="560" y="155.3" text-anchor="end" font-size="9.5" opacity=".75" fill="currentColor" stroke="none" font-family="'JetBrains Mono', 'DejaVu Sans Mono', monospace">tanh(C(t))</text>

  <!-- ===== h(t) exit ===== -->
  <line x1="735" y1="110" x2="735" y2="122"/>
  <circle cx="735" cy="110" r="2.5"/>
  <text x="748" y="124" font-size="10.5" opacity=".8" fill="currentColor" stroke="none" font-family="'JetBrains Mono', 'DejaVu Sans Mono', monospace">h(t)</text>

  <!-- ===== h(t-1) bus ===== -->
  <line x1="80" y1="360" x2="740" y2="360"/>
  <line x1="170" y1="360" x2="170" y2="296" stroke-dasharray="5 4" stroke-opacity=".55" stroke-width="1.3"/>
  <line x1="340" y1="360" x2="340" y2="296" stroke-dasharray="5 4" stroke-opacity=".55" stroke-width="1.3"/>
  <line x1="510" y1="360" x2="510" y2="296" stroke-dasharray="5 4" stroke-opacity=".55" stroke-width="1.3"/>
  <line x1="680" y1="360" x2="680" y2="296" stroke-dasharray="5 4" stroke-opacity=".55" stroke-width="1.3"/>
  <circle cx="170" cy="360" r="2.5"/><circle cx="340" cy="360" r="2.5"/><circle cx="510" cy="360" r="2.5"/><circle cx="680" cy="360" r="2.5"/>

  <!-- ===== x(t) bus ===== -->
  <line x1="380" y1="462" x2="380" y2="444" marker-end="url(#ah)"/>
  <line x1="170" y1="440" x2="680" y2="440" stroke-dasharray="5 4" stroke-opacity=".55" stroke-width="1.3"/>
  <polyline points="170,440 170,415 112,415 112,273" stroke-dasharray="5 4" stroke-opacity=".55" stroke-width="1.3" marker-end="url(#ah)"/>
  <polyline points="340,440 340,415 282,415 282,273" stroke-dasharray="5 4" stroke-opacity=".55" stroke-width="1.3" marker-end="url(#ah)"/>
  <polyline points="510,440 510,415 447,415 447,273" stroke-dasharray="5 4" stroke-opacity=".55" stroke-width="1.3" marker-end="url(#ah)"/>
  <polyline points="680,440 680,415 622,415 622,273" stroke-dasharray="5 4" stroke-opacity=".55" stroke-width="1.3" marker-end="url(#ah)"/>
  <circle cx="170" cy="440" r="2.5"/><circle cx="340" cy="440" r="2.5"/><circle cx="510" cy="440" r="2.5"/><circle cx="680" cy="440" r="2.5"/>

  <!-- ===== gate boxes ===== -->
  <rect x="110" y="250" width="120" height="42" rx="5" stroke-opacity=".6"/>
  <rect x="280" y="250" width="120" height="42" rx="5" stroke-opacity=".6"/>
  <rect x="445" y="250" width="130" height="42" rx="5" stroke-opacity=".6"/>
  <rect x="620" y="250" width="120" height="42" rx="5" stroke-opacity=".6"/>

  <!-- ===== labels (glyph text first, caption last) ===== -->
  <text x="40" y="114" font-size="12" fill="currentColor" stroke="none" font-family="'JetBrains Mono', 'DejaVu Sans Mono', monospace">C(t−1)</text>
  <text x="790" y="114" font-size="12" font-weight="600" fill="currentColor" stroke="none" font-family="'JetBrains Mono', 'DejaVu Sans Mono', monospace">C(t)</text>
  <text x="790" y="94" font-size="12" font-weight="600" fill="currentColor" stroke="none" font-family="'JetBrains Mono', 'DejaVu Sans Mono', monospace">h(t)</text>
  <text x="40" y="364" font-size="12" fill="currentColor" stroke="none" font-family="'JetBrains Mono', 'DejaVu Sans Mono', monospace">h(t−1)</text>
  <text x="380" y="474" text-anchor="middle" font-size="12" fill="currentColor" stroke="none" font-family="'JetBrains Mono', 'DejaVu Sans Mono', monospace">x(t)</text>
  <text x="170" y="267" text-anchor="middle" font-size="9.5" opacity=".75" fill="currentColor" stroke="none">Forget</text>
  <text x="170" y="282" text-anchor="middle" font-size="11" font-weight="600" fill="currentColor" stroke="none" font-family="Vazirmatn, sans-serif">σ</text>
  <text x="340" y="267" text-anchor="middle" font-size="9.5" opacity=".75" fill="currentColor" stroke="none">Input</text>
  <text x="340" y="282" text-anchor="middle" font-size="11" font-weight="600" fill="currentColor" stroke="none" font-family="Vazirmatn, sans-serif">σ</text>
  <text x="510" y="267" text-anchor="middle" font-size="9.5" opacity=".75" fill="currentColor" stroke="none">Candidate</text>
  <text x="510" y="282" text-anchor="middle" font-size="11" font-weight="600" fill="currentColor" stroke="none" font-family="'JetBrains Mono', 'DejaVu Sans Mono', monospace">tanh</text>
  <text x="680" y="267" text-anchor="middle" font-size="9.5" opacity=".75" fill="currentColor" stroke="none">Output</text>
  <text x="680" y="282" text-anchor="middle" font-size="11" font-weight="600" fill="currentColor" stroke="none" font-family="Vazirmatn, sans-serif">σ</text>

  <!-- caption: last, LTR isolate -->
  <g direction="ltr" style="unicode-bidi:isolate">
    <text x="450" y="24" text-anchor="middle" font-size="13" font-weight="600" fill="currentColor" stroke="none">LSTM — یک گام زمانی</text>
  </g>
</svg>
```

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
