# dsh-labor-contract

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (`0.4.1-alpha.1` PTC डिफ़ॉल्ट मोड के अनुकूल) · Node `^24.22.3 || >=26.13.1` · शून्य रनटाइम निर्भरताएँ, केवल स्थानीय सादा टेक्स्ट/CSV, कोई नेटवर्क कॉल नहीं
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm कुल डाउनलोड: **2,870** (2026-11-02 से 2026-12-21, [आधिकारिक API](https://api.npmjs.org/downloads/point/2026-11-02:2026-12-21/dsh-labor-contract); npm आधिकारिक गणना, CI/मिरर/बॉट सहित)
<!-- /automd:npm-downloads -->

![dsh-labor-contract tool result card screenshot](docs/assets/dsh-labor-contract-tool-card-2026-12-13.png)

## अवलोकन

`dsh-labor-contract` DeepSeek Harness के लिए एक स्थानीय श्रम अनुबंध समीक्षा प्लगइन है। यह 9 अनिवार्य खंडों, वैधानिक परिवीक्षा सीमाओं (0 / 1 / 2 / 6 माह) और परिवीक्षा वेतन अनुपात (पूर्णांक सेंट में गणना किया गया ≥80%) के लिए एकल सादा-टेक्स्ट श्रम अनुबंधों की जांच करता है, समाप्ति और परिवीक्षा समस्याओं के लिए 7-कॉलम कर्मचारी अनुबंध CSV का बैच-ऑडिट करता है, और SHA-256 डाइजेस्ट के साथ RFC 4180 CSV समस्या सूची निर्यात करता है।

## त्वरित प्रारंभ

1. प्लगइन इंस्टॉल करें:

```sh
dsh plugin --profile web add dsh-labor-contract
```

2. न्यूनतम कॉन्फ़िगरेशन (`cordis.patch.yml`, कोई प्लगइन-स्तरीय कुंजी आवश्यक नहीं):

```yaml
- insert:
    - id: dsh-labor-contract
      name: dsh-labor-contract
```

3. शामिल नमूने के साथ सत्यापित करें:

```sh
node samples/quickstart/run.mjs --check
```

`dsh plugin --profile web remove dsh-labor-contract` से अनइंस्टॉल करें।

## मुख्य क्षमताएं

- **9 अनिवार्य खंड जांच**: `labor_check` प्रत्येक वैधानिक खंड को `present`, `attention`, या `missing` के रूप में वर्गीकृत करता है और `disclaimer_zh` संलग्न करता है।
- **परिवीक्षा सीमा और वेतन अनुपात सत्यापन**: 0 / 1 / 2 / 6-माह की परिवीक्षा सीमा (अंतिम तिथियों सहित) लागू करता है, पूर्णांक सेंट में ≥80% परिवीक्षा वेतन की जांच करता है, और गैर-प्रतिस्पर्धा मासिक मुआवजे व 2-वर्ष की सीमा के नोट्स चिह्नित करता है।
- **बैच अनुबंध लेजर ऑडिट**: `labor_batch` `CONTRACT_EXPIRING` (90 दिनों के भीतर), `CONTRACT_EXPIRED`, और परिवीक्षा विसंगतियों को चिह्नित करने के लिए `as_of` (डिफ़ॉल्ट आज) के विरुद्ध 7-कॉलम UTF-8 CSV का निरीक्षण करता है।
- **ऑडिट योग्य CSV निर्यात**: `labor_export` सख्त `[A-Za-z0-9._-]` फ़ाइलनाम सत्यापन के साथ `$DSH_HOME/dsh-labor-contract/exports/` के अंतर्गत RFC 4180 CSV फ़ाइलें लिखता है और `sha256` लौटाता है।

## यह कैसे काम करता है

![dsh-labor-contract workflow diagram](docs/assets/dsh-labor-contract-flow-v5-light.svg)

`labor_check` एकल सादा-टेक्स्ट अनुबंधों का नियतात्मक रूप से मूल्यांकन करता है; `labor_batch` समाप्ति विंडो और परिवीक्षा नियमों के लिए कर्मचारी CSV पंक्तियों को स्कैन करता है; `labor_export` SHA-256 चेकसम के साथ सीमित निर्यात निर्देशिका में समीक्षा निष्कर्षों को सहेजता है।

![dsh-labor-contract quickstart terminal output](docs/assets/quickstart.png)

## कमांड, टूल और UI

यह बिना किसी स्लैश कमांड, वेब रूट या क्लाइंट UI स्लॉट वाला होस्ट-ओनली टूल प्लगइन है। यह 3 टूल पंजीकृत करता है:

| टूल | जोखिम स्तर | विवरण |
|---|---|---|
| `labor_check` | R0 केवल-पठन | सादे टेक्स्ट पर 9 अनिवार्य खंड, परिवीक्षा सीमा, परिवीक्षा वेतन अनुपात और गैर-प्रतिस्पर्धा संकेतों की जांच करता है |
| `labor_batch` | R0 केवल-पठन | समाप्ति विंडो और परिवीक्षा विसंगतियों के लिए 7-कॉलम UTF-8 कर्मचारी CSV की बैच-जांच करता है |
| `labor_export` | R1 स्थानीय लेखन | `sha256` के साथ `$DSH_HOME/dsh-labor-contract/exports/` के अंतर्गत समस्या पंक्तियों को RFC 4180 CSV में निर्यात करता है |

पूर्ण पैरामीटर और CSV कॉलम विवरण के लिए [docs/configuration.md](docs/configuration.md) देखें।

## कॉन्फ़िगरेशन

कोई Schemastery कॉन्फ़िगरेशन कुंजी आवश्यक नहीं है। `$DSH_HOME/dsh-labor-contract/exports/` की मूल निर्देशिका नियंत्रित करने के लिए `DSH_HOME` सेट करें। पूर्ण संदर्भ के लिए [docs/configuration.md](docs/configuration.md) देखें।

## सुरक्षा सीमाएं, अनुमतियां और ज्ञात सीमाएं

- **ऑफ़लाइन और शून्य निर्भरता**: शून्य रनटाइम निर्भरता, कोई नेटवर्क या LLM कॉल नहीं; इनपुट मेमोरी में केवल-पठन होते हैं और केवल `labor_export` `$DSH_HOME/dsh-labor-contract/exports/` के भीतर लिखता है।
- **केवल सादा-टेक्स्ट / CSV**: PDF, DOCX, या OCR स्कैन को सीधे पार्स नहीं करता।
- **सलाहकार सीमा**: केवल नियतात्मक नियम स्क्रीनिंग; आउटपुट HR/कानूनी समीक्षा का समर्थन करता है और औपचारिक कानूनी सलाह नहीं है।

## संगतता

| आयाम | आवश्यकता |
|---|---|
| DeepSeek Harness | `>=0.4.0-rc.1 <0.5.0-0` |
| Node.js | `>=24.9.0 <25 || >=26.13.1` |
| रनटाइम निर्भरताएं | कोई नहीं (शून्य रनटाइम निर्भरता) |
| प्लेटफ़ॉर्म | DSH चलाने वाला कोई भी परिवेश (शुद्ध ESM) |

## एक्सटेंशन और उन्नत उपयोग

- **पॉइंट-इन-टाइम बैच जांच**: आगामी तिमाही-अंत या वर्ष-अंत नवीनीकरण विंडो का पूर्वावलोकन करने के लिए `labor_batch` को `as_of` (जैसे `2026-12-31`) पास करें।
- **दस्तावेज़ पाइपलाइन संयोजन**: `labor_check` को देने से पहले Word या PDF अनुबंधों को अपस्ट्रीम में सादे UTF-8 टेक्स्ट में परिवर्तित करें।

## सामान्य प्रश्न

**80% परिवीक्षा वेतन जांच की गणना पूर्णांक सेंट में क्यों की जाती है?**  
पूर्णांक-सेंट अंकगणित सटीक 80% सीमा मानों के आसपास फ़्लोटिंग-पॉइंट राउंडिंग त्रुटि को रोकता है।

**क्या मैं 90-दिन की समाप्ति विंडो के लिए संदर्भ तिथि को अनुकूलित कर सकता हूँ?**  
हाँ। `labor_batch` को वैकल्पिक `as_of` (`YYYY-MM-DD`) तर्क पास करें।

**`labor_export` पर कौन से फ़ाइलनाम नियम लागू होते हैं?**  
पाथ ट्रैवर्सल को रोकने के लिए, फ़ाइलनाम को `[A-Za-z0-9._-]` से मेल खाना चाहिए और हमेशा `$DSH_HOME/dsh-labor-contract/exports/` के भीतर लिखा जाता है।

## इकोसिस्टम और अंतरसंचालनीयता

- सभी टूल बिना किसी होस्ट सतह विरोध के `labor_*` नेमस्पेस के अंतर्गत हैं। [dsh-payroll-audit](https://github.com/PerryLink/dsh-payroll-audit), [dsh-attendance-check](https://github.com/PerryLink/dsh-attendance-check), और [dsh-legal-clause](https://github.com/PerryLink/dsh-legal-clause) के साथ अच्छी तरह जुड़ता है।
- पूर्ण 99-प्लगइन PerryLink DSH कैटलॉग के लिए [docs/family.md](docs/family.md) देखें।

## विकास और लाइसेंस

```sh
pnpm install --frozen-lockfile
pnpm run check
pnpm run build
node samples/quickstart/run.mjs --check
```

`pnpm run check` `lint`, `typecheck`, `test`, और `gate` चलाता है। [Apache License 2.0](LICENSE) के तहत लाइसेंस प्राप्त (`NOTICE` और `THIRD-PARTY-NOTICES` भी देखें)। सामुदायिक प्लगइन, DeepSeek से संबद्ध नहीं।

<!-- automd:footer -->
<!-- /automd:footer -->
