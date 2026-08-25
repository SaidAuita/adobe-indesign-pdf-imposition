# PDF Imposition Scripts for Adobe InDesign (v7.0)

A suite of highly optimized scripts for digital press layout, pagination, and imposition in Adobe InDesign.

![PDF Imposition v7.0](images/PDF_Imposition_v7.png)

## Available Versions

* **[PDF_Imposition_auto_v7.jsx](PDF_Imposition_auto_v7.jsx)** — Automatic PDF page count detection using a logarithmic binary search engine.
* **[PDF_Imposition_v7.jsx](PDF_Imposition_v7.jsx)** — Fast manual page count entry (instant launch without initial PDF scan).
* **[PDF_Imposition_folder_v7.jsx](PDF_Imposition_folder_v7.jsx)** — Batch folder imposition for individual single-page PDF files.

---

## Key Features in v7.0

### 1. Fit with Inset (Вписать с отступом)
* **Proportional Inner Fit**: Enables shrinking full-bleed artwork proportionally into a safe inner margin (default 5 mm / 0.2 in) while preserving outer crop and bleed bounds.
* **Live Trim Calculation**: Real-time margin preview calculation `Margin - Bleed = Clean margin` (e.g. `[5] 5 - 3 = 2 mm`) showing exact remaining safe margin after guillotine cutting.

### 2. Spacings & Gaps (Распорки Gap X / Gap Y)
* **Independent Gaps**: Dedicated horizontal and vertical spacing inputs between adjacent items in the grid.
* **One-Click Reset**: Quick `0 / 0` reset button to clear spacing immediately for standard step-and-repeat layouts.

### 3. Professional Cut & Stack Crop Marks
* **Double-Tick Inner Marks**: Automatically generates single crop marks for shared edges and dual-tick marks when gap spacing is present.
* **Customizable Marks**: Configurable mark length, thickness, and bleed offset.

### 4. Multi-Unit Support (Metric & Imperial)
* **Millimeters (mm) & Inches (in)**: Configurable startup defaults (using `UNIT_DEFAULT = "mm"` or `"in"`).
* **Independent Layout & Sheet Presets**:
  * **Metric (mm)** presets: Layouts (`216x303`, `152x214`, `150x110`, `110x75`), Sheets (`320x470` SRA3 V, `230x320` SRA3 H, `210x297` A4 V, `297x210` A4 H).
  * **Imperial (inches)** US standard presets: Layouts (`8.5x11` Letter, `5.5x8.5` Half Letter, `4x6` Postcard, `3.5x2` Business Card), Sheets (`13x19` Tabloid Extra, `12x18` Digital Press, `11x17` Tabloid, `8.5x11` Letter).
* **Preset switching**: Seamlessly switches preset dimensions, textboxes, and labels between Metric and Imperial values.
* **Smart Rounding**: Layout and sheet values convert and round to 3 decimal places in inches, while crop marks and bleed parameters round to clean, standard single-decimal metrics (e.g. `2mm` is rounded cleanly to `0.1 in`).

### 5. High-Performance Page Detection
* Instant automatic page count detection using a logarithmic binary search engine:

  | PDF Pages | Standard Linear Search | Binary Search (Auto v7.0) |
  | --------- | ---------------------- | ------------------------- |
  | 16        | 17 checks              | 10 checks                 |
  | 100       | 101 checks             | 14 checks                 |
  | 500       | 501 checks             | 18 checks                 |
  | 1000      | 1001 checks            | 20 checks                 |
  | 10000     | 10001 checks           | 26 checks                 |

---

## Installation

1. Download the latest release `.zip` archive.
2. In Adobe InDesign, open the **Scripts Panel** (`Window` → `Utilities` → `Scripts`).
3. Right-click the **User** folder and choose **Reveal in Explorer** (Windows) or **Reveal in Finder** (macOS).
4. Place `PDF_Imposition_auto_v7.jsx` and `PDF_Imposition_v7.jsx` into the folder.
5. Double-click either script to run.

---

## About the Author

Developed by **Said Auita**.

* **GitHub Repository**: [github.com/SaidAuita/adobe-indesign-pdf-imposition](https://github.com/SaidAuita/adobe-indesign-pdf-imposition)
* **Free Graphic Arts Scripts & Tools**: [ph-cu-s.com/tools](https://ph-cu-s.com/tools)
* **Photoshop ↔ ComfyUI Plugin**: [ph-cu-s.com](https://ph-cu-s.com)
