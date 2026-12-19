---
session: 13
title_fa: معماری‌های ترانسفورمر، BERT و پس‌آموزش
title_en: Transformer Architectures, BERT & Post-Training
summary_fa: مرور سه خانوادهٔ معماری مدل‌های زبانی ترانسفورمری، مقایسهٔ BERT-Base و XLM-RoBERTa، راهبرد پوشاندن ۱۵٪ در MLM، چارچوب ارزیابی LLMها و چرخهٔ پس‌آموزش از پیش‌آموزش پیوسته تا SFT، LoRA و هم‌ترازی با ترجیح انسانی.
lecturer: دکتر مهرنوش شمس‌فرد
tags: [ترانسفورمر, BERT, XLM-RoBERTa, MLM, ارزیابی, پس‌آموزش, LoRA, RLHF]
---

## ۱. سه خانوادهٔ معماری مدل‌های ترانسفورمری | Three Transformer Architecture Families

مدل‌های زبانی مبتنی بر ترانسفورمر بر اساس ساختار توجه (Attention) و وظیفهٔ پیش‌آموزش به سه خانوادهٔ اصلی تقسیم می‌شوند: فقط رمزگشا (Decoder-Only)، فقط رمزگذار (Encoder-Only) و رمزگذار-رمزگشا (Encoder-Decoder).

| خانواده | سازوکار توجه | وظیفهٔ آموزش | مدل‌های نمونه | کاربردها |
|---|---|---|---|---|
| فقط رمزگشا (Decoder-Only) | توجه علّی (Causal) از چپ به راست؛ هر توکن فقط توکن‌های قبلی را می‌بیند | پیش‌بینی توکن بعدی (Next-Token Prediction) | GPT-4، LLaMA، Claude، Mistral، DeepSeek | تولید خودرگرسیون (Autoregressive Generation)، چت‌بات‌ها، پرامپت‌نویسی (Prompting) |
| فقط رمزگذار (Encoder-Only) | توجه دوسویهٔ کامل (Full Bidirectional) روی تمام توکن‌ها | پوشاندن زبان‌مدل (MLM) و پیش‌بینی جملهٔ بعدی (NSP) | BERT، RoBERTa، XLM-RoBERTa، DeBERTa | درک مطلب (Comprehension)، شناسایی موجودیت نام‌دار (NER)، طبقه‌بندی (Classification)، جست‌وجوی معنایی (Semantic Search) |
| رمزگذار-رمزگشا (Encoder-Decoder) | رمزگذار دوسویه + رمزگشای یک‌سویه | توالی‌به‌توالی (Sequence-to-Sequence) و بازیابی بازهٔ پوشانده‌شده (Masked Span Recovery) | T5، BART | ترجمهٔ ماشینی (Machine Translation)، خلاصه‌سازی (Summarization)، بازنویسی ساختارمند (Structured Rewriting) |

::: note تفاوت بنیادی خانواده‌ها
آنچه خانواده‌ها را از هم جدا می‌کند، جهت‌داری توجه و در نتیجه نوع وظیفهٔ پیش‌آموزش است: مدل‌های فقط رمزگشا برای ادامهٔ توالی و تولید متن آموزش می‌بینند، مدل‌های فقط رمزگذار برای فهم دوسویهٔ ورودی، و مدل‌های رمزگذار-رمزگشا برای تبدیل یک توالی کامل ورودی به یک توالی خروجی.
:::

## ۲. مقایسهٔ BERT-Base و XLM-RoBERTa | BERT-Base vs. XLM-RoBERTa

دو مدل مشهور خانوادهٔ Encoder-Only در سال‌های ۲۰۱۹ و ۲۰۲۰ معرفی شدند و تفاوت‌های آن‌ها در زبان‌ها، ابعاد و اندازهٔ شبکه به‌صورت زیر است:

| ویژگی | BERT-Base (2019) | XLM-RoBERTa (2020) |
|---|---|---|
| زبان‌ها | تک‌زبانه (انگلیسی) | چندزبانه (بیش از ۱۰۰ زبان) |
| اندازهٔ واژگان (Vocab Size) | ذکر نشده در یادداشت | ذکر نشده در یادداشت |
| پنجرهٔ بافت (Context Window) | ۵۱۲ توکن | ۵۱۲ توکن |
| بعد پنهان (Hidden Dim) | ۷۶۸ | ۱۰۲۴ |
| تعداد لایه‌ها (Layers) | ۱۲ | ۲۴ |
| سرهای توجه دوسویه (Heads) | ۱۲ | ۱۶ |
| پارامترهای کل (Total Params) | ۱۱۰ میلیون (110M) | ۵۵۰ میلیون (550M) |

::: note یادداشت آموزشی استاد
BERT با ۱۱۰ میلیون پارامتر در مقایسه با مدل‌های چند میلیارد پارامتری امروز بسیار کوچک است. همین اندازهٔ کوچک باعث می‌شود آموزش و ریزتنظیم (Fine-Tuning) آن روی پردازنده‌های معمولی آسان و سریع باشد.
:::

## ۳. راهبرد پوشاندن در MLM | MLM 15% Masking Strategy

در پیش‌آموزش پوشاندن زبان‌مدل (Masked Language Modeling — MLM)، ابتدا ۱۵٪ از توکن‌های جمله به‌صورت تصادفی انتخاب می‌شوند. سپس برای این ۱۵٪ توکن‌های انتخاب‌شده سه سرنوشت متفاوت اعمال می‌شود:

| سهم از توکن‌های انتخاب‌شده | اقدام روی توکن |
|---|---|
| ۸۰٪ | جایگزینی با توکن `[MASK]` |
| ۱۰٪ | جایگزینی با یک توکن تصادفی از واژگان |
| ۱۰٪ | بدون تغییر (حفظ توکن اصلی) |

```svg
<svg viewBox="0 0 900 300" fill="none" aria-hidden="true" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
  <defs>
    <marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse" markerUnits="strokeWidth">
      <path d="M0,1 L10,5 L0,9 Z" fill="currentColor" stroke="none"/>
    </marker>
  </defs>

  <!-- ===== selected 15% box ===== -->
  <rect x="320" y="48" width="260" height="44" rx="6" stroke-opacity=".6"/>
  <text x="450" y="75" text-anchor="middle" font-size="13" fill="currentColor" stroke="none" font-family="'JetBrains Mono', 'DejaVu Sans Mono', monospace">Randomly selected 15% of tokens</text>
  <line x1="450" y1="92" x2="450" y2="130" marker-end="url(#ah)"/>

  <!-- ===== proportion bar: 80% / 10% / 10% ===== -->
  <rect x="60" y="132" width="624" height="44" rx="4" fill="currentColor" fill-opacity=".14" stroke-opacity=".6"/>
  <rect x="684" y="132" width="78" height="44" fill="currentColor" fill-opacity=".26" stroke-opacity=".6"/>
  <rect x="762" y="132" width="78" height="44" rx="4" fill="currentColor" fill-opacity=".06" stroke-opacity=".6"/>
  <text x="372" y="159" text-anchor="middle" font-size="13" font-weight="600" fill="currentColor" stroke="none" font-family="'JetBrains Mono', 'DejaVu Sans Mono', monospace">80% · [MASK]</text>
  <text x="723" y="159" text-anchor="middle" font-size="11" font-weight="600" fill="currentColor" stroke="none" font-family="'JetBrains Mono', 'DejaVu Sans Mono', monospace">10%</text>
  <text x="801" y="159" text-anchor="middle" font-size="11" font-weight="600" fill="currentColor" stroke="none" font-family="'JetBrains Mono', 'DejaVu Sans Mono', monospace">10%</text>

  <!-- ===== legend ===== -->
  <rect x="80" y="196" width="16" height="16" rx="3" fill="currentColor" fill-opacity=".14" stroke-opacity=".6"/>
  <text x="108" y="209" font-size="12" fill="currentColor" stroke="none" font-family="'JetBrains Mono', 'DejaVu Sans Mono', monospace">80% — replace with [MASK]</text>
  <rect x="80" y="226" width="16" height="16" rx="3" fill="currentColor" fill-opacity=".26" stroke-opacity=".6"/>
  <text x="108" y="239" font-size="12" fill="currentColor" stroke="none" font-family="'JetBrains Mono', 'DejaVu Sans Mono', monospace">10% — replace with a random vocabulary token</text>
  <rect x="80" y="256" width="16" height="16" rx="3" fill="currentColor" fill-opacity=".06" stroke-opacity=".6"/>
  <text x="108" y="269" font-size="12" fill="currentColor" stroke="none" font-family="'JetBrains Mono', 'DejaVu Sans Mono', monospace">10% — keep unchanged</text>

  <!-- caption: last, LTR isolate -->
  <g direction="ltr" style="unicode-bidi:isolate">
    <text x="450" y="24" text-anchor="middle" font-size="13" font-weight="600" fill="currentColor" stroke="none">MLM — تقسیم ۱۵٪ توکن‌های انتخابی به نسبت ۸۰ / ۱۰ / ۱۰</text>
  </g>
</svg>
```

### ۳.۱. چرا ۱۰٪ جایگزینی با واژهٔ تصادفی؟

اگر مدل در آموزش فقط توکن `[MASK]` را ببیند، در زمان استنتاج (Inference) که هیچ توکن `[MASK]` وجود ندارد عملکرد آن افت می‌کند؛ زیرا توکن‌های واقعی در آموزش هرگز به‌عنوان ورودیِ نیازمند بازسازی دیده نشده‌اند. جایگزینی تصادفی باعث می‌شود مدل مجبور شود همهٔ توکن‌ها را بررسی کند و به هیچ توکنی کورکورانه اعتماد نکند.

### ۳.۲. چرا ۱۰٪ بدون تغییر؟

نگه‌داشتن ۱۰٪ توکن‌ها بدون تغییر، بازنمایی‌های لایه‌های بالایی (Upper-Layer Representations) را برای توکن‌های واقعی حفظ می‌کند و به هم‌ترازی بازنمایی‌ها (Representation Alignment) کمک می‌کند.

### ۳.۳. تابع هزینهٔ MLM

تابع هزینه فقط روی همان ۱۵٪ توکن‌های انتخاب‌شده محاسبه می‌شود:

$L_{\text{MLM}} = -\sum_{i \in \text{Masked}} \log P(w_i \mid X_{\text{masked}})$

در این رابطه $w_i$ توکن اصلی در موقعیت $i$ و $X_{\text{masked}}$ توالی ورودیِ پوشانده‌شده است و مجموع فقط روی موقعیت‌های متعلق به ۱۵٪ انتخاب‌شده گرفته می‌شود.

## ۴. چارچوب ارزیابی مدل‌های زبانی بزرگ | LLM Evaluation Framework

ارزیابی LLMها در دو محور اصلی کیفیت خروجی و ایمنی/اخلاق انجام می‌شود:

| محور | مؤلفه‌ها |
|---|---|
| کیفیت متن و کارکرد (Text Quality / Function) | روانی (Fluency)، انسجام (Coherence)، اطلاع‌رسانی (Informativeness) |
| ایمنی، اخلاق و هم‌ترازی (Safety / Ethics / Alignment) | سمّیت (Toxicity)، انصاف و سوگیری (Fairness & Bias: جنسیتی، قومی، مذهبی، اجتماعی)، حریم خصوصی (Privacy: عدم افشای داده‌های حساس مجموعهٔ آموزش) |

::: tip انصاف و سوگیری
سوگیری می‌تواند در چند محور بررسی شود: جنسیت، قومیت، مذهب و طبقهٔ اجتماعی. حریم خصوصی نیز به معنای جلوگیری از نشت اطلاعات حساس موجود در داده‌های آموزش مدل است.
:::

## ۵. چرخهٔ پس‌آموزش | Post-Training Lifecycle

پس از پیش‌آموزش، مدل از طریق چهار مرحله برای کاربردهای واقعی آماده می‌شود:

1. **پیش‌آموزش پیوسته (Continued Pre-training) روی داده‌های دامنه:** ادامهٔ آموزش روی داده‌های تخصصی مانند داده‌های پزشکی یا حقوقی، با همان تابع هزینهٔ پیش‌آموزش.
2. **ریزتنظیم دستور‌محور (Instruction Fine-Tuning / SFT):** آموزش روی جفت‌های (دستور، پاسخ مرجع) تا مدل به‌جای ادامهٔ متن، به دستور پاسخ دهد.
3. **ریزتنظیم کارآمد پارامتری (PEFT):** روش‌هایی مانند LoRA که در آن‌ها تغییر وزن کم‌رتبهٔ $\Delta W = A \cdot B$ آموزش داده می‌شود؛ این روش هزینهٔ سخت‌افزاری را تا ۹۹٪ کاهش می‌دهد.
4. **هم‌ترازی با ترجیح انسانی (Human Preference Alignment):** روش‌های RLHF و DPO برای بهبود ایمنی، سودمندی (Helpfulness) و صداقت (Honesty).

::: definition PEFT و LoRA
در PEFT (Parameter-Efficient Fine-Tuning) به‌جای به‌روزرسانی تمام وزن‌های مدل، تغییر وزن به‌صورت کم‌رتبه و با ضرب دو ماتریس $A$ و $B$ مدل‌سازی می‌شود ($\Delta W = A \cdot B$) تا هزینهٔ سخت‌افزاری و محاسباتی ریزتنظیم به‌شدت کاهش یابد.
:::

## ۶. پرسش و پاسخ خودآزمایی | Self-Check Q&A

::: qa
Q | تفاوت اصلی سه خانوادهٔ معماری ترانسفورمری (Decoder-Only، Encoder-Only و Encoder-Decoder) در چیست؟
A | خانوادهٔ Decoder-Only از توجه علّی چپ‌به‌راست و پیش‌بینی توکن بعدی استفاده می‌کند (مانند GPT-4، LLaMA، Claude، Mistral و DeepSeek) و برای تولید خودرگرسیون، چت‌بات و پرامپت‌نویسی به کار می‌رود. خانوادهٔ Encoder-Only توجه دوسویهٔ کامل دارد و با MLM و NSP آموزش می‌بیند (مانند BERT، RoBERTa، XLM-RoBERTa و DeBERTa) برای درک مطلب، NER، طبقه‌بندی و جست‌وجوی معنایی. خانوادهٔ Encoder-Decoder ترکیب رمزگذار دوسویه و رمزگشای یک‌سویه است و با توالی‌به‌توالی و بازیابی بازهٔ پوشانده‌شده آموزش می‌بیند (مانند T5 و BART) برای ترجمهٔ ماشینی، خلاصه‌سازی و بازنویسی ساختارمند.
Q | در MLM چرا فقط ۸۰٪ از توکن‌های انتخاب‌شده با [MASK] جایگزین می‌شوند و ۱۰٪ تصادفی و ۱۰٪ بدون تغییر می‌مانند؟
A | اگر مدل فقط [MASK] ببیند، در زمان استنتاج که هیچ توکن [MASK] وجود ندارد عملکرد افت می‌کند؛ جایگزینی با واژهٔ تصادفی مدل را مجبور می‌کند همهٔ توکن‌ها را بررسی کند و به هیچ توکنی کورکورانه اعتماد نکند. ۱۰٪ بدون تغییر نیز بازنمایی‌های لایه‌های بالایی را برای توکن‌های واقعی حفظ می‌کند و به هم‌ترازی بازنمایی‌ها کمک می‌کند.
Q | تابع هزینهٔ MLM روی کدام توکن‌ها محاسبه می‌شود؟
A | فقط روی همان ۱۵٪ توکن‌های انتخاب‌شده: $L_{\text{MLM}} = -\sum_{i \in \text{Masked}} \log P(w_i \mid X_{\text{masked}})$.
Q | BERT-Base (2019) و XLM-RoBERTa (2020) از نظر زبان‌ها، ابعاد پنهان، تعداد لایه‌ها، سرهای توجه و تعداد پارامترها چه تفاوتی دارند؟
A | BERT-Base تک‌زبانه (انگلیسی) است، بعد پنهان ۷۶۸، ۱۲ لایه، ۱۲ سر توجه دوسویه و ۱۱۰ میلیون پارامتر دارد؛ XLM-RoBERTa چندزبانه (بیش از ۱۰۰ زبان) است، بعد پنهان ۱۰۲۴، ۲۴ لایه، ۱۶ سر توجه دوسویه و ۵۵۰ میلیون پارامتر دارد. پنجرهٔ بافت هر دو ۵۱۲ توکن است.
Q | چهار مرحلهٔ چرخهٔ پس‌آموزش چیست؟
A | ۱) پیش‌آموزش پیوسته روی داده‌های دامنه (مانند پزشکی/حقوقی) با همان تابع هزینه؛ ۲) ریزتنظیم دستور‌محور (SFT) روی جفت‌های (دستور، پاسخ مرجع)؛ ۳) PEFT مانند LoRA با یادگیری تغییر وزن کم‌رتبهٔ $\Delta W = A \cdot B$ که هزینهٔ سخت‌افزاری را تا ۹۹٪ کاهش می‌دهد؛ ۴) هم‌ترازی با ترجیح انسانی با RLHF و DPO برای ایمنی، سودمندی و صداقت.
:::

## ۷. واژه‌نامه | Glossary

| فارسی | English | توضیح کوتاه |
|---|---|---|
| فقط رمزگشا | Decoder-Only | خانوادهٔ مبتنی بر توجه علّی و پیش‌بینی توکن بعدی برای تولید خودرگرسیون |
| فقط رمزگذار | Encoder-Only | خانوادهٔ با توجه دوسویهٔ کامل و پیش‌آموزش MLM و NSP برای وظایف فهم متن |
| رمزگذار-رمزگشا | Encoder-Decoder | معماری ترکیبی برای تبدیل توالی به توالی مانند ترجمه و خلاصه‌سازی |
| پوشاندن زبان‌مدل | Masked Language Modeling (MLM) | پیش‌بینی توکن‌های پوشانده‌شده به‌کمک بافت دوطرفه |
| پیش‌بینی جملهٔ بعدی | Next Sentence Prediction (NSP) | وظیفهٔ کمکی BERT برای تشخیص توالی جمله‌های مرتبط |
| توجه علّی | Causal Attention | محدود کردن هر توکن به دیدن توکن‌های قبلی در جهت چپ به راست |
| واژهٔ تصادفی | Random Token Replacement | جایگزینی ۱۰٪ از توکن‌های انتخابی با یک واژهٔ تصادفی از واژگان |
| پیش‌آموزش پیوسته | Continued Pre-training | ادامهٔ آموزش مدل روی داده‌های دامنهٔ تخصصی با همان تابع هزینه |
| ریزتنظیم دستور‌محور | Instruction Fine-Tuning (SFT) | آموزش روی جفت‌های دستور و پاسخ مرجع برای پاسخ‌گویی به‌جای ادامهٔ متن |
| ریزتنظیم کارآمد پارامتری | PEFT | ریزتنظیم با تعداد کمی پارامتر قابل آموزش، مانند LoRA |
| لورا | LoRA | روش PEFT با یادگیری تغییر وزن کم‌رتبهٔ $\Delta W = A \cdot B$ |
| هم‌ترازی با ترجیح انسانی | Human Preference Alignment | تنظیم مدل با RLHF و DPO برای ایمنی، سودمندی و صداقت |
| روانی، انسجام، اطلاع‌رسانی | Fluency, Coherence, Informativeness | سه مؤلفهٔ ارزیابی کیفیت متن و کارکرد مدل |
| سمّیت، انصاف، حریم خصوصی | Toxicity, Fairness, Privacy | مؤلفه‌های ارزیابی ایمنی، اخلاق و هم‌ترازی مدل |
