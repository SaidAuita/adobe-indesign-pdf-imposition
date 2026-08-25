========================================================================
PDF Imposition Scripts for Adobe InDesign (v7.0)
========================================================================

Available Versions:
* PDF_Imposition_auto_v7.jsx — automatic page count detection (logarithmic binary search).
* PDF_Imposition_v7.jsx — fast manual page count entry.
* PDF_Imposition_folder_v7.jsx — batch folder imposition for individual single-page PDF files.

Key Features in v7.0:
1. Batch Folder Imposition (PDF_Imposition_folder_v7.jsx)
   - In-dialog folder selection and last-folder memory.
   - "Browse..." opens directly in the last used folder.
   - One-click "Rescan" button and natural alphanumeric sorting (1, 2, 10, 20).
   - Auto-detection of artwork dimensions and total file count.

2. Fit with Inset (Вписать с отступом)
   - Proportional Inner Fit: shrinks full-bleed artwork proportionally into a safe inner margin (default 5 mm / 0.2 in).
   - Live Trim Calculation: Margin - Bleed = Clean margin (e.g. 5 - 3 = 2 mm).

2. Spacings & Gaps (Распорки Gap X / Gap Y)
   - Independent horizontal and vertical spacing between adjacent items in the grid.
   - Quick 0 / 0 reset button.

3. Professional Cut & Stack Crop Marks
   - Generates single crop marks for shared edges and dual-tick marks when gap spacing is present.
   - Customizable mark length, thickness, and bleed offset.

4. Multi-Unit Support (Metric & Imperial)
   - Millimeters (mm) & Inches (in): Configurable startup defaults (using UNIT_DEFAULT = "mm" or "in").
   - Independent Layout & Sheet Presets for Metric (mm) and Imperial (in).
   - Seamless preset switching and smart rounding.

5. High-Performance Page Detection
   - Binary Search vs. Linear Search Comparison:
     +----------------+--------------------------+------------------------------+
     | PDF Pages      | Standard Linear Search   | Binary Search (Auto v7.0)    |
     +----------------+--------------------------+------------------------------+
     | 16             | 17 checks                | 10 checks                    |
     | 100            | 101 checks               | 14 checks                    |
     | 500            | 501 checks               | 18 checks                    |
     | 1000           | 1001 checks              | 20 checks                    |
     | 10000          | 10001 checks             | 26 checks                    |
     +----------------+--------------------------+------------------------------+

========================================================================
Author: Said Auita
GitHub: https://github.com/SaidAuita/adobe-indesign-pdf-imposition
Free Tools: https://ph-cu-s.com/tools
Photoshop ↔ ComfyUI: https://ph-cu-s.com
