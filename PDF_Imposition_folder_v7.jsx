#target indesign

(function() {
    // ==========================================================
    // --- QUICK CONFIGURATION BLOCK (DEFAULTS AND PRESETS) ---
    // ==========================================================
    
    // Default unit setting: "mm" or "in"
    var UNIT_DEFAULT = "mm";

    // --- MILLIMETERS DEFAULTS ---
    var BLEED_DEFAULT_MM = "2"; 
    var OFFSET_DEFAULT_MM = "0"; 
    var MARK_LEN_DEFAULT_MM = "2"; 
    var INSET_DEFAULT_MM = "5";
    var GAP_X_DEFAULT_MM = "0";
    var GAP_Y_DEFAULT_MM = "0";
    var SHEET_W_DEFAULT_MM = "310";
    var SHEET_H_DEFAULT_MM = "460";

    // --- INCHES DEFAULTS ---
    var BLEED_DEFAULT_IN = "0.1"; 
    var OFFSET_DEFAULT_IN = "0"; 
    var MARK_LEN_DEFAULT_IN = "0.1"; 
    var INSET_DEFAULT_IN = "0.2";
    var GAP_X_DEFAULT_IN = "0";
    var GAP_Y_DEFAULT_IN = "0";
    var SHEET_W_DEFAULT_IN = "12";
    var SHEET_H_DEFAULT_IN = "18";

    // Metric Layout size presets [Width, Height] (mm)
    var C_PRESET_1 = ["216", "303"];
    var C_PRESET_2 = ["152", "214"];
    var C_PRESET_3 = ["150", "110"];
    var C_PRESET_4 = ["110", "75"];

    // Metric Print sheet size presets [Width, Height] (mm)
    var S_PRESET_1 = ["320", "470"]; // SRA3 Vertical
    var S_PRESET_2 = ["230", "320"]; // SRA3 Horizontal
    var S_PRESET_3 = ["210", "297"]; // A4 Vertical
    var S_PRESET_4 = ["297", "210"]; // A4 Horizontal

    // US Layout size presets [Width, Height] (inches)
    var C_PRESET_IN_1 = ["8.5", "11"];  // Letter
    var C_PRESET_IN_2 = ["5.5", "8.5"]; // Half Letter
    var C_PRESET_IN_3 = ["4", "6"];     // Postcard
    var C_PRESET_IN_4 = ["3.5", "2"];   // Business Card

    // US Print sheet size presets [Width, Height] (inches)
    var S_PRESET_IN_1 = ["13", "19"]; // Tabloid Extra
    var S_PRESET_IN_2 = ["12", "18"]; // Digital Press
    var S_PRESET_IN_3 = ["11", "17"]; // Tabloid
    var S_PRESET_IN_4 = ["8.5", "11"]; // Letter

    // --- UNIT CONVERSION HELPERS ---
    function mmToIn(val, decimals) {
        var factor = Math.pow(10, decimals || 3);
        return Math.round((val / 25.4) * factor) / factor;
    }
    function inToMm(val) { return Math.round(val * 25.4 * 10) / 10; }

    // --- PERSISTENT SETTINGS HELPERS ---
    function saveSettings(key, data) {
        try {
            var str = (typeof JSON !== "undefined" && JSON.stringify) ? JSON.stringify(data) : data.toSource();
            app.insertLabel(key, str);
        } catch(e) {}
    }

    function loadSettings(key) {
        try {
            var str = app.extractLabel(key);
            if (!str) return null;
            return (typeof JSON !== "undefined" && JSON.parse) ? JSON.parse(str) : eval("(" + str + ")");
        } catch(e) {
            return null;
        }
    }

    // Natural alphanumeric sorting comparison function (e.g. 1.pdf, 2.pdf, 10.pdf, 20.pdf)
    function naturalCompare(a, b) {
        var nameA = (a.name || a.displayName || String(a)).toLowerCase();
        var nameB = (b.name || b.displayName || String(b)).toLowerCase();
        var re = /(\d+)|(\D+)/g;
        var tokensA = nameA.match(re) || [];
        var tokensB = nameB.match(re) || [];
        while (tokensA.length > 0 && tokensB.length > 0) {
            var aPart = tokensA.shift();
            var bPart = tokensB.shift();
            var aNum = parseFloat(aPart);
            var bNum = parseFloat(bPart);
            var aIsNum = !isNaN(aNum) && /^\d+$/.test(aPart);
            var bIsNum = !isNaN(bNum) && /^\d+$/.test(bPart);
            if (aIsNum && bIsNum) {
                var numDiff = aNum - bNum;
                if (numDiff !== 0) return numDiff;
            } else {
                if (aPart !== bPart) return (aPart < bPart) ? -1 : 1;
            }
        }
        return tokensA.length - tokensB.length;
    }

    // Safe PDF placement function (with crop fallbacks)
    function safePlacePDF(rect, file, pgNum) {
        app.pdfPlacePreferences.pageNumber = pgNum;
        
        // 1. Try importing with CROP_BLEED (crop to bleed box)
        try {
            app.pdfPlacePreferences.pdfCrop = PDFCrop.CROP_BLEED;
            return rect.place(file)[0];
        } catch (e) {}

        // 2. Try importing with CROP_MEDIA (crop to media box)
        try {
            app.pdfPlacePreferences.pdfCrop = PDFCrop.CROP_MEDIA;
            return rect.place(file)[0];
        } catch (e) {}

        // 3. Fallback camelCase for older/specific versions: cropBleed
        try {
            app.pdfPlacePreferences.pdfCrop = PDFCrop.cropBleed;
            return rect.place(file)[0];
        } catch (e) {}

        // 4. Fallback camelCase: cropMedia
        try {
            app.pdfPlacePreferences.pdfCrop = PDFCrop.cropMedia;
            return rect.place(file)[0];
        } catch (e) {}

        // 5. Final fallback attempt without setting pdfCrop explicitly
        return rect.place(file)[0];
    }

    // Measure single PDF page dimensions
    function getPDFSize(file) {
        if (!file || !file.exists) return { width: 90, height: 50 };
        var tempDoc = app.documents.add(false); 
        var w = 90, h = 50;
        try {
            tempDoc.viewPreferences.horizontalMeasurementUnits = MeasurementUnits.MILLIMETERS;
            tempDoc.viewPreferences.verticalMeasurementUnits = MeasurementUnits.MILLIMETERS;
            var tempPage = tempDoc.pages[0];
            var tempRect = tempPage.rectangles.add();
            var pdfItem = safePlacePDF(tempRect, file, 1);
            var bounds = pdfItem.geometricBounds; 
            w = Math.round((bounds[3] - bounds[1]) * 10) / 10;
            h = Math.round((bounds[2] - bounds[0]) * 10) / 10;
        } catch(e) {}
        finally {
            try {
                tempDoc.close(SaveOptions.NO);
            } catch (err) {}
        }
        return { width: w, height: h };
    }

    // ==========================================================
    // --- LOAD SAVED STATE & INITIAL FOLDER ---
    // ==========================================================

    var saved = loadSettings("PDF_Imposition_Folder_Settings") || loadSettings("PDF_Imposition_Settings");
    var activeUnit = (saved && saved.unit) ? saved.unit : UNIT_DEFAULT;

    var currentFolder = null;
    if (saved && saved.folderPath) {
        var testF = new Folder(saved.folderPath);
        if (testF.exists) {
            currentFolder = testF;
        }
    }

    // If no folder saved, prompt once starting from Desktop/User folder
    if (!currentFolder) {
        var startPromptFolder = Folder.desktop;
        var initialPrompt = startPromptFolder.selectDialog("Select Folder with 1-page PDF files / Выберите папку с PDF файлами");
        if (initialPrompt && initialPrompt.exists) {
            currentFolder = initialPrompt;
        }
    }

    var pdfFiles = [];
    var initialPdfDim = { width: 90, height: 50 };

    function scanFolderFiles(folder) {
        var list = [];
        if (!folder || !folder.exists) return list;
        var allItems = folder.getFiles();
        if (allItems && allItems.length > 0) {
            for (var i = 0; i < allItems.length; i++) {
                var item = allItems[i];
                if (item instanceof File && /\.pdf$/i.test(item.name) && !item.hidden && item.name.indexOf("._") !== 0) {
                    list.push(item);
                }
            }
        }
        list.sort(naturalCompare);
        return list;
    }

    if (currentFolder) {
        pdfFiles = scanFolderFiles(currentFolder);
        if (pdfFiles.length > 0) {
            initialPdfDim = getPDFSize(pdfFiles[0]);
        }
    }

    // --- INITIAL VALUES ---
    var initCardW, initCardH, initTotalPg;
    var initSheetW, initSheetH, initBleed, initOffset, initMarkLen, initMarginX, initMarginY, initAutoRotate, initUseInset, initInset, initGapX, initGapY;

    if (saved) {
        initCardW = (saved.cardW !== undefined) ? saved.cardW : (activeUnit === "in" ? mmToIn(initialPdfDim.width) : initialPdfDim.width);
        initCardH = (saved.cardH !== undefined) ? saved.cardH : (activeUnit === "in" ? mmToIn(initialPdfDim.height) : initialPdfDim.height);
        initTotalPg = (pdfFiles.length > 0) ? String(pdfFiles.length) : ((saved.totalPg !== undefined) ? saved.totalPg : "1");
        initSheetW = saved.sheetW;
        initSheetH = saved.sheetH;
        initBleed = saved.bleed;
        initOffset = saved.offset;
        initMarkLen = saved.markLen;
        initMarginX = (saved.marginX !== undefined) ? saved.marginX : "Auto";
        initMarginY = (saved.marginY !== undefined) ? saved.marginY : "Auto";
        initGapX = (saved.gapX !== undefined) ? saved.gapX : ((activeUnit === "in") ? GAP_X_DEFAULT_IN : GAP_X_DEFAULT_MM);
        initGapY = (saved.gapY !== undefined) ? saved.gapY : ((activeUnit === "in") ? GAP_Y_DEFAULT_IN : GAP_Y_DEFAULT_MM);
        initAutoRotate = (saved.autoRotate !== undefined) ? saved.autoRotate : "ccw";
        initUseInset = (saved.useInset !== undefined) ? saved.useInset : false;
        initInset = (saved.inset !== undefined) ? saved.inset : ((activeUnit === "in") ? INSET_DEFAULT_IN : INSET_DEFAULT_MM);
    } else {
        initCardW = (activeUnit === "in") ? mmToIn(initialPdfDim.width) : initialPdfDim.width;
        initCardH = (activeUnit === "in") ? mmToIn(initialPdfDim.height) : initialPdfDim.height;
        initTotalPg = (pdfFiles.length > 0) ? String(pdfFiles.length) : "1";
        initMarginX = "Auto";
        initMarginY = "Auto";
        initAutoRotate = "ccw";
        initUseInset = false;
        if (activeUnit === "in") {
            initSheetW = parseFloat(SHEET_W_DEFAULT_IN);
            initSheetH = parseFloat(SHEET_H_DEFAULT_IN);
            initBleed = parseFloat(BLEED_DEFAULT_IN);
            initOffset = parseFloat(OFFSET_DEFAULT_IN);
            initMarkLen = parseFloat(MARK_LEN_DEFAULT_IN);
            initInset = parseFloat(INSET_DEFAULT_IN);
            initGapX = parseFloat(GAP_X_DEFAULT_IN);
            initGapY = parseFloat(GAP_Y_DEFAULT_IN);
        } else {
            initSheetW = parseFloat(SHEET_W_DEFAULT_MM);
            initSheetH = parseFloat(SHEET_H_DEFAULT_MM);
            initBleed = parseFloat(BLEED_DEFAULT_MM);
            initOffset = parseFloat(OFFSET_DEFAULT_MM);
            initMarkLen = parseFloat(MARK_LEN_DEFAULT_MM);
            initInset = parseFloat(INSET_DEFAULT_MM);
            initGapX = parseFloat(GAP_X_DEFAULT_MM);
            initGapY = parseFloat(GAP_Y_DEFAULT_MM);
        }
    }

    // ==========================================================
    // --- USER INTERFACE (DIALOG WINDOW) ---
    // ==========================================================

    var win = new Window("dialog", "PDF Imposition Folder v7.0");
    win.orientation = "column";
    win.alignChildren = ["fill", "top"];
    win.spacing = 10;
    win.margins = 16;
    win.preferredSize.width = 510;

    // --- TOP ROW: UNIT & AUTO-ROTATE ---
    var grpTop = win.add("group");
    grpTop.alignment = ["fill", "top"];
    grpTop.alignChildren = ["fill", "center"];

    var grpUnits = grpTop.add("group");
    grpUnits.alignment = ["left", "center"];
    grpUnits.spacing = 8;
    grpUnits.add("statictext", undefined, "Units:");
    var rdoMM = grpUnits.add("radiobutton", undefined, "mm");
    var rdoIN = grpUnits.add("radiobutton", undefined, "in");
    rdoMM.value = (activeUnit === "mm");
    rdoIN.value = (activeUnit === "in");
    var currentUnit = activeUnit;

    var grpRotate = grpTop.add("group");
    grpRotate.alignment = ["right", "center"];
    grpRotate.spacing = 6;
    grpRotate.add("statictext", undefined, "Auto-rotate:");
    var ddlRotate = grpRotate.add("dropdownlist", undefined, ["Counter-clockwise", "Clockwise", "Off"]);
    var autoRotateIdx = 0;
    if (initAutoRotate === "cw" || initAutoRotate === 1) autoRotateIdx = 1;
    else if (initAutoRotate === "off" || initAutoRotate === 2) autoRotateIdx = 2;
    ddlRotate.selection = autoRotateIdx;

    // --- SOURCE FOLDER PANEL ---
    var pnlFolder = win.add("panel", undefined, "Source Folder / Папка с PDF");
    pnlFolder.orientation = "column";
    pnlFolder.alignChildren = ["fill", "top"];
    pnlFolder.margins = 12;
    pnlFolder.spacing = 6;

    var grpFolderControls = pnlFolder.add("group");
    grpFolderControls.spacing = 6;
    grpFolderControls.alignChildren = ["fill", "center"];

    var txtFolderPath = grpFolderControls.add("edittext", undefined, currentFolder ? currentFolder.fsName : "No folder selected");
    txtFolderPath.preferredSize.width = 280;
    txtFolderPath.readonly = true;

    var btnBrowse = grpFolderControls.add("button", undefined, "Browse...");
    btnBrowse.preferredSize.width = 85;

    var btnRescan = grpFolderControls.add("button", undefined, "Rescan");
    btnRescan.preferredSize.width = 75;

    var lblFolderStatus = pnlFolder.add("statictext", undefined, "");
    lblFolderStatus.characters = 60;

    var suffix = (activeUnit === "in") ? " (in)" : " (mm)";

    // --- LAYOUT PANEL ---
    var pnlCard = win.add("panel", undefined, "Layout" + suffix);
    pnlCard.orientation = "column";
    pnlCard.alignment = ["fill", "top"];
    pnlCard.alignChildren = "left";
    pnlCard.margins = 15;
    
    var grpInputs = pnlCard.add("group");
    grpInputs.spacing = 10;
    grpInputs.add("statictext", undefined, "Width:");
    var cardW = grpInputs.add("edittext", undefined, String(initCardW)); cardW.characters = 5;
    grpInputs.add("statictext", undefined, "Height:");
    var cardH = grpInputs.add("edittext", undefined, String(initCardH)); cardH.characters = 5;
    grpInputs.add("statictext", undefined, "Qty (Files):");
    var totalPg = grpInputs.add("edittext", undefined, String(initTotalPg)); totalPg.characters = 5;

    var grpInset = pnlCard.add("group");
    grpInset.spacing = 6;
    var chkInset = grpInset.add("checkbox", undefined, "Fit with Inset:");
    chkInset.value = !!initUseInset;
    var txtInset = grpInset.add("edittext", undefined, String(initInset));
    txtInset.characters = 4;
    txtInset.enabled = chkInset.value;
    var lblInsetCalc = grpInset.add("statictext", undefined, "");
    lblInsetCalc.characters = 28;

    function updateInsetCalc() {
        var iVal = parseFloat(txtInset.text);
        var bVal = parseFloat(bleed.text);
        if (isNaN(iVal)) iVal = 0;
        if (isNaN(bVal)) bVal = 0;
        var diff = Math.round((iVal - bVal) * 100) / 100;
        var u = (currentUnit === "in") ? "in" : "mm";
        lblInsetCalc.text = " (" + iVal + " - " + bVal + " = " + diff + " " + u + " after trim)";
    }

    chkInset.onClick = function() {
        txtInset.enabled = chkInset.value;
        lblInsetCalc.enabled = chkInset.value;
    };
    txtInset.onChanging = updateInsetCalc;

    var grpCardPresets = pnlCard.add("group");
    var btnP1 = grpCardPresets.add("button", undefined, "");
    var btnP2 = grpCardPresets.add("button", undefined, "");
    var btnP3 = grpCardPresets.add("button", undefined, "");
    var btnP4 = grpCardPresets.add("button", undefined, "");

    // --- SHEET PANEL ---
    var pnlSheet = win.add("panel", undefined, "Sheet" + suffix);
    pnlSheet.orientation = "column";
    pnlSheet.alignment = ["fill", "top"];
    pnlSheet.margins = 15;

    var grpSheetInput = pnlSheet.add("group");
    grpSheetInput.spacing = 10;
    grpSheetInput.add("statictext", undefined, "Sheet:");
    var sheetW = grpSheetInput.add("edittext", undefined, String(initSheetW)); sheetW.characters = 6;
    var btnSwap = grpSheetInput.add("button", undefined, " \u2194 ");
    var sheetH = grpSheetInput.add("edittext", undefined, String(initSheetH)); sheetH.characters = 6;

    var grpPosInput = pnlSheet.add("group");
    grpPosInput.spacing = 10;
    grpPosInput.add("statictext", undefined, "Margin X:");
    var marginX = grpPosInput.add("edittext", undefined, String(initMarginX)); marginX.characters = 5;
    grpPosInput.add("statictext", undefined, "Margin Y:");
    var marginY = grpPosInput.add("edittext", undefined, String(initMarginY)); marginY.characters = 5;
    var btnResetPos = grpPosInput.add("button", undefined, "Center");

    // Horizontal & Vertical Gaps (Spacers)
    var grpGapsInput = pnlSheet.add("group");
    grpGapsInput.spacing = 10;
    grpGapsInput.add("statictext", undefined, "Gap X:");
    var gapX = grpGapsInput.add("edittext", undefined, String(initGapX)); gapX.characters = 5;
    grpGapsInput.add("statictext", undefined, "Gap Y:");
    var gapY = grpGapsInput.add("edittext", undefined, String(initGapY)); gapY.characters = 5;
    var btnResetGaps = grpGapsInput.add("button", undefined, "0 / 0");

    var grpSheetPresets = pnlSheet.add("group");
    var btnSRA3_V = grpSheetPresets.add("button", undefined, "");
    var btnSRA3_H = grpSheetPresets.add("button", undefined, "");
    var btnA4_V = grpSheetPresets.add("button", undefined, "");
    var btnA4_H = grpSheetPresets.add("button", undefined, "");

    // --- MARKS PANEL ---
    var pnlMarks = win.add("panel", undefined, "Crop Marks" + suffix);
    pnlMarks.orientation = "row";
    pnlMarks.alignment = ["fill", "top"];
    pnlMarks.margins = 15;
    pnlMarks.spacing = 10;

    pnlMarks.add("statictext", undefined, "Bleed:");
    var bleed = pnlMarks.add("edittext"); 
    bleed.text = String(initBleed); 
    bleed.characters = 4;
    bleed.onChanging = updateInsetCalc;
    
    pnlMarks.add("statictext", undefined, "Offset:");
    var offset = pnlMarks.add("edittext"); 
    offset.text = String(initOffset); 
    offset.characters = 4;
    
    pnlMarks.add("statictext", undefined, "Length:");
    var markLen = pnlMarks.add("edittext"); 
    markLen.text = String(initMarkLen); 
    markLen.characters = 4;

    // --- FOLDER UPDATE HANDLER ---
    function updateFolderDisplay(folder, updateCardDims) {
        if (!folder || !folder.exists) {
            txtFolderPath.text = "No folder selected";
            lblFolderStatus.text = "Please click 'Browse...' to select a folder.";
            lblFolderStatus.graphics.foregroundColor = win.graphics.newPen(win.graphics.PenType.SOLID_COLOR, [0.8, 0.2, 0.2, 1], 1);
            return;
        }
        txtFolderPath.text = folder.fsName;
        pdfFiles = scanFolderFiles(folder);
        if (pdfFiles.length === 0) {
            totalPg.text = "0";
            lblFolderStatus.text = "⚠️ No PDF files found in this folder!";
            lblFolderStatus.graphics.foregroundColor = win.graphics.newPen(win.graphics.PenType.SOLID_COLOR, [0.85, 0.45, 0, 1], 1);
        } else {
            totalPg.text = String(pdfFiles.length);
            var dim = getPDFSize(pdfFiles[0]);
            if (updateCardDims) {
                cardW.text = (currentUnit === "in") ? String(mmToIn(dim.width)) : String(dim.width);
                cardH.text = (currentUnit === "in") ? String(mmToIn(dim.height)) : String(dim.height);
            }
            lblFolderStatus.text = "✓ Found: " + pdfFiles.length + " PDF files  |  Size: " + dim.width + " × " + dim.height + " mm";
            lblFolderStatus.graphics.foregroundColor = win.graphics.newPen(win.graphics.PenType.SOLID_COLOR, [0.1, 0.6, 0.2, 1], 1);
        }
        updateInsetCalc();
    }

    btnBrowse.onClick = function() {
        var startDir = (currentFolder && currentFolder.exists) ? currentFolder : Folder.desktop;
        var chosen = startDir.selectDialog("Select Folder with 1-page PDF files / Выберите папку с PDF");
        if (chosen && chosen.exists) {
            currentFolder = chosen;
            updateFolderDisplay(currentFolder, true);
        }
    };

    btnRescan.onClick = function() {
        if (currentFolder && currentFolder.exists) {
            updateFolderDisplay(currentFolder, false);
        } else {
            btnBrowse.notify("onClick");
        }
    };

    // Initial folder status display
    updateFolderDisplay(currentFolder, false);

    // Initialize preset labels & calculation
    updatePresets(activeUnit === "in");
    updateInsetCalc();

    // --- CONVERSION LOGIC ---
    function updateField(field, isToInches, decimals) {
        var val = parseFloat(field.text);
        if (isNaN(val)) return;
        field.text = String(isToInches ? mmToIn(val, decimals) : inToMm(val));
    }

    function updateMarginField(field, isToInches) {
        var t = field.text;
        if (t.toLowerCase() === "auto" || t.toLowerCase() === "авто") return;
        updateField(field, isToInches, 3);
    }

    function setCardSize(index) {
        if (currentUnit === "in") {
            if (index === 1) { cardW.text = C_PRESET_IN_1[0]; cardH.text = C_PRESET_IN_1[1]; }
            if (index === 2) { cardW.text = C_PRESET_IN_2[0]; cardH.text = C_PRESET_IN_2[1]; }
            if (index === 3) { cardW.text = C_PRESET_IN_3[0]; cardH.text = C_PRESET_IN_3[1]; }
            if (index === 4) { cardW.text = C_PRESET_IN_4[0]; cardH.text = C_PRESET_IN_4[1]; }
        } else {
            if (index === 1) { cardW.text = C_PRESET_1[0]; cardH.text = C_PRESET_1[1]; }
            if (index === 2) { cardW.text = C_PRESET_2[0]; cardH.text = C_PRESET_2[1]; }
            if (index === 3) { cardW.text = C_PRESET_3[0]; cardH.text = C_PRESET_3[1]; }
            if (index === 4) { cardW.text = C_PRESET_4[0]; cardH.text = C_PRESET_4[1]; }
        }
    }

    function setSheetSize(index) {
        if (currentUnit === "in") {
            if (index === 1) { sheetW.text = S_PRESET_IN_1[0]; sheetH.text = S_PRESET_IN_1[1]; }
            if (index === 2) { sheetW.text = S_PRESET_IN_2[0]; sheetH.text = S_PRESET_IN_2[1]; }
            if (index === 3) { sheetW.text = S_PRESET_IN_3[0]; sheetH.text = S_PRESET_IN_3[1]; }
            if (index === 4) { sheetW.text = S_PRESET_IN_4[0]; sheetH.text = S_PRESET_IN_4[1]; }
        } else {
            if (index === 1) { sheetW.text = S_PRESET_1[0]; sheetH.text = S_PRESET_1[1]; }
            if (index === 2) { sheetW.text = S_PRESET_2[0]; sheetH.text = S_PRESET_2[1]; }
            if (index === 3) { sheetW.text = S_PRESET_3[0]; sheetH.text = S_PRESET_3[1]; }
            if (index === 4) { sheetW.text = S_PRESET_4[0]; sheetH.text = S_PRESET_4[1]; }
        }
    }

    function updatePresets(toInches) {
        if (toInches) {
            btnP1.text = C_PRESET_IN_1[0] + "x" + C_PRESET_IN_1[1];
            btnP2.text = C_PRESET_IN_2[0] + "x" + C_PRESET_IN_2[1];
            btnP3.text = C_PRESET_IN_3[0] + "x" + C_PRESET_IN_3[1];
            btnP4.text = C_PRESET_IN_4[0] + "x" + C_PRESET_IN_4[1];
            btnSRA3_V.text = S_PRESET_IN_1[0] + "x" + S_PRESET_IN_1[1];
            btnSRA3_H.text = S_PRESET_IN_2[0] + "x" + S_PRESET_IN_2[1];
            btnA4_V.text = S_PRESET_IN_3[0] + "x" + S_PRESET_IN_3[1];
            btnA4_H.text = S_PRESET_IN_4[0] + "x" + S_PRESET_IN_4[1];
        } else {
            btnP1.text = C_PRESET_1[0] + "x" + C_PRESET_1[1];
            btnP2.text = C_PRESET_2[0] + "x" + C_PRESET_2[1];
            btnP3.text = C_PRESET_3[0] + "x" + C_PRESET_3[1];
            btnP4.text = C_PRESET_4[0] + "x" + C_PRESET_4[1];
            btnSRA3_V.text = S_PRESET_1[0] + "x" + S_PRESET_1[1];
            btnSRA3_H.text = S_PRESET_2[0] + "x" + S_PRESET_2[1];
            btnA4_V.text = S_PRESET_3[0] + "x" + S_PRESET_3[1];
            btnA4_H.text = S_PRESET_4[0] + "x" + S_PRESET_4[1];
        }
    }

    rdoMM.onClick = function() {
        if (currentUnit === "mm") return;
        currentUnit = "mm";
        pnlCard.text = "Layout (mm)";
        pnlSheet.text = "Sheet (mm)";
        pnlMarks.text = "Crop Marks (mm)";
        updateField(cardW, false); updateField(cardH, false);
        updateField(sheetW, false); updateField(sheetH, false);
        updateField(bleed, false); updateField(offset, false); updateField(markLen, false);
        updateField(txtInset, false);
        updateField(gapX, false); updateField(gapY, false);
        updateMarginField(marginX, false); updateMarginField(marginY, false);
        updatePresets(false);
        updateInsetCalc();
    };

    rdoIN.onClick = function() {
        if (currentUnit === "in") return;
        currentUnit = "in";
        pnlCard.text = "Layout (in)";
        pnlSheet.text = "Sheet (in)";
        pnlMarks.text = "Crop Marks (in)";
        updateField(cardW, true, 3); updateField(cardH, true, 3);
        updateField(sheetW, true, 3); updateField(sheetH, true, 3);
        updateField(bleed, true, 1); updateField(offset, true, 1); updateField(markLen, true, 1);
        updateField(txtInset, true, 2);
        updateField(gapX, true, 2); updateField(gapY, true, 2);
        updateMarginField(marginX, true); updateMarginField(marginY, true);
        updatePresets(true);
        updateInsetCalc();
    };

    // --- BUTTON LOGIC ---
    btnP1.onClick = function() { setCardSize(1); };
    btnP2.onClick = function() { setCardSize(2); };
    btnP3.onClick = function() { setCardSize(3); };
    btnP4.onClick = function() { setCardSize(4); };
    
    btnSwap.onClick = function() { var t = sheetW.text; sheetW.text = sheetH.text; sheetH.text = t; };
    
    btnSRA3_V.onClick = function() { setSheetSize(1); };
    btnSRA3_H.onClick = function() { setSheetSize(2); };
    btnA4_V.onClick = function() { setSheetSize(3); };
    btnA4_H.onClick = function() { setSheetSize(4); };
    
    btnResetPos.onClick = function() { marginX.text = "Auto"; marginY.text = "Auto"; };
    btnResetGaps.onClick = function() { gapX.text = "0"; gapY.text = "0"; };

    var btnOk = win.add("button", undefined, "IMPOSE!", {name: "ok"});
    btnOk.preferredSize.height = 40;

    // --- HYPERLINKS ---
    function openURL(url) {
        var tempFile = new File(Folder.temp + "/imposition_redirect.html");
        tempFile.open("w");
        tempFile.write('<html><head><title>Redirecting...</title><script>window.location.replace("' + url + '");</script></head><body></body></html>');
        tempFile.close();
        tempFile.execute();
    }

    function makeHyperlink(parent, labelText, url) {
        var link = parent.add("statictext", undefined, labelText);
        link.preferredSize.height = 15;
        link.justify = "center";
        link.onDraw = function () {
            var g = this.graphics;
            var textPen = g.newPen(g.PenType.SOLID_COLOR, [0.85, 0.55, 0, 1], 1);
            var w = this.size.width || this.size[0];
            var h = this.size.height || this.size[1];
            var textDim = g.measureString(this.text, g.font);
            var x = Math.max(0, (w - textDim.width) / 2);
            var y = Math.max(0, (h - textDim.height) / 2);
            g.drawString(this.text, textPen, x, y, g.font);
        };
        link.addEventListener("click", function () {
            openURL(url);
        });
        return link;
    }

    var grpFooter = win.add("group");
    grpFooter.orientation = "column";
    grpFooter.alignment = ["fill", "bottom"];
    grpFooter.alignChildren = ["center", "bottom"];
    grpFooter.spacing = 3;

    makeHyperlink(grpFooter, "Author: github.com/SaidAuita/adobe-indesign-pdf-imposition", "https://github.com/SaidAuita/adobe-indesign-pdf-imposition");
    makeHyperlink(grpFooter, "More free scripts: ph-cu-s.com/tools", "http://ph-cu-s.com/tools");

    if (win.show() == 1) {
        if (!currentFolder || !currentFolder.exists || pdfFiles.length === 0) {
            alert("Please select a valid folder containing PDF files before imposing!\nПожалуйста, выберите папку с PDF файлами перед спуском!");
            return;
        }

        var autoRotateMode = "ccw";
        if (ddlRotate.selection) {
            if (ddlRotate.selection.index === 1) autoRotateMode = "cw";
            else if (ddlRotate.selection.index === 2) autoRotateMode = "off";
        }

        var p = {
            cardW: parseFloat(cardW.text), cardH: parseFloat(cardH.text),
            totalPg: parseInt(totalPg.text, 10) || pdfFiles.length, 
            sheetW: parseFloat(sheetW.text),
            sheetH: parseFloat(sheetH.text), bleed: parseFloat(bleed.text),
            offset: parseFloat(offset.text), markLen: parseFloat(markLen.text),
            marginX: marginX.text, marginY: marginY.text,
            gapX: parseFloat(gapX.text) || 0,
            gapY: parseFloat(gapY.text) || 0,
            autoRotate: autoRotateMode,
            useInset: chkInset.value,
            inset: parseFloat(txtInset.text) || 0,
            useInches: (currentUnit === "in")
        };

        saveSettings("PDF_Imposition_Folder_Settings", {
            unit: currentUnit,
            folderPath: currentFolder.fsName,
            autoRotate: autoRotateMode,
            cardW: cardW.text,
            cardH: cardH.text,
            totalPg: totalPg.text,
            sheetW: sheetW.text,
            sheetH: sheetH.text,
            marginX: marginX.text,
            marginY: marginY.text,
            gapX: gapX.text,
            gapY: gapY.text,
            bleed: bleed.text,
            offset: offset.text,
            markLen: markLen.text,
            useInset: chkInset.value,
            inset: txtInset.text
        });

        processFolderImposition(pdfFiles, p);
    }

    // --- RENDER CORE ---
    function processFolderImposition(filesList, p) {
        var markSpace = p.offset + p.markLen;
        var availW = p.sheetW - (markSpace * 2);
        var availH = p.sheetH - (markSpace * 2);

        var maxCols = Math.floor((availW + p.gapX) / (p.cardW + p.gapX));
        var maxRows = Math.floor((availH + p.gapY) / (p.cardH + p.gapY));
        if (maxCols <= 0 || maxRows <= 0) { alert("Does not fit on the sheet!"); return; }

        var gridW = maxCols * p.cardW + (maxCols - 1) * p.gapX;
        var gridH = maxRows * p.cardH + (maxRows - 1) * p.gapY;

        var finalOX = (p.marginX.toLowerCase() === "auto" || p.marginX.toLowerCase() === "авто") ? (p.sheetW - gridW) / 2 : parseFloat(p.marginX);
        var finalOY = (p.marginY.toLowerCase() === "auto" || p.marginY.toLowerCase() === "авто") ? (p.sheetH - gridH) / 2 : parseFloat(p.marginY);

        var doc = app.documents.add();
        if (p.useInches) {
            doc.viewPreferences.horizontalMeasurementUnits = MeasurementUnits.INCHES;
            doc.viewPreferences.verticalMeasurementUnits = MeasurementUnits.INCHES;
        } else {
            doc.viewPreferences.horizontalMeasurementUnits = MeasurementUnits.MILLIMETERS;
            doc.viewPreferences.verticalMeasurementUnits = MeasurementUnits.MILLIMETERS;
        }
        doc.zeroPoint = [0, 0];

        var cardsPerSheet = maxCols * maxRows;
        var totalToPlace = Math.min(p.totalPg, filesList.length);
        doc.documentPreferences.pagesPerDocument = Math.max(1, Math.ceil(totalToPlace / cardsPerSheet));
        doc.documentPreferences.pageWidth = p.sheetW;
        doc.documentPreferences.pageHeight = p.sheetH;
        doc.documentPreferences.facingPages = false;

        app.scriptPreferences.enableRedraw = false;
        try {
            for (var s = 0; s < doc.pages.length; s++) {
                var page = doc.pages[s];
                var cardsOnThisSheet = Math.min(cardsPerSheet, totalToPlace - (s * cardsPerSheet));
                for (var i = 0; i < cardsOnThisSheet; i++) {
                    var col = i % maxCols;
                    var row = Math.floor(i / maxCols);
                    var cellX = finalOX + col * (p.cardW + p.gapX);
                    var cellY = finalOY + row * (p.cardH + p.gapY);
                    var fileIdx = (s * cardsPerSheet) + i;
                    if (fileIdx < filesList.length) {
                        placePDFCard(page, filesList[fileIdx], 1, cellX, cellY, p.cardW, p.cardH, p.autoRotate, p.useInset, p.inset);
                    }
                }
                drawUltimateMarksWithGaps(page, finalOX, finalOY, p.cardW, p.cardH, p.gapX, p.gapY, maxCols, maxRows, p.bleed, p.offset, p.markLen);
            }
        } finally {
            app.scriptPreferences.enableRedraw = true;
        }
    }

    function placePDFCard(page, file, pgNum, x, y, w, h, autoRotate, useInset, insetVal) {
        var rect;
        var applyInset = useInset && (insetVal > 0) && (w > insetVal * 2) && (h > insetVal * 2);

        if (applyInset) {
            rect = page.rectangles.add({
                geometricBounds: [y + insetVal, x + insetVal, y + h - insetVal, x + w - insetVal],
                strokeWeight: 0,
                strokeColor: "None"
            });
        } else {
            rect = page.rectangles.add({
                geometricBounds: [y, x, y + h, x + w],
                strokeWeight: 0,
                strokeColor: "None"
            });
        }

        var pdfItem = safePlacePDF(rect, file, pgNum);

        if (!pdfItem && rect.allGraphics && rect.allGraphics.length > 0) {
            pdfItem = rect.allGraphics[0];
        }
        if (!pdfItem && rect.pdfs && rect.pdfs.length > 0) {
            pdfItem = rect.pdfs[0];
        }

        if (pdfItem && autoRotate && autoRotate !== "off") {
            var b = pdfItem.geometricBounds;
            var itemW = Math.abs(b[3] - b[1]);
            var itemH = Math.abs(b[2] - b[0]);

            var isSlotLandscape = w > h;
            var isPageLandscape = itemW > itemH;

            if (Math.abs(itemW - itemH) > 0.5 && isSlotLandscape !== isPageLandscape) {
                if (autoRotate === "cw") {
                    pdfItem.rotationAngle = -90;
                } else {
                    // "ccw" default (counter-clockwise)
                    pdfItem.rotationAngle = 90;
                }
            }
        }

        if (applyInset) {
            rect.fit(FitOptions.PROPORTIONALLY);
            rect.fit(FitOptions.CENTER_CONTENT);
            rect.geometricBounds = [y, x, y + h, x + w];
        } else {
            rect.fit(FitOptions.CENTER_CONTENT);
        }
    }

    function drawUltimateMarksWithGaps(page, xStart, yStart, w, h, gapX, gapY, cols, rows, bleed, offset, len) {
        var regColor = "Registration";
        var gridW = cols * w + (cols - 1) * gapX;
        var gridH = rows * h + (rows - 1) * gapY;
        var xEnd = xStart + gridW;
        var yEnd = yStart + gridH;

        // 1. External Vertical Marks (Top & Bottom)
        for (var c = 0; c < cols; c++) {
            var cellLeft = xStart + c * (w + gapX);
            var cellRight = cellLeft + w;
            var trimLeft = cellLeft + bleed;
            var trimRight = cellRight - bleed;

            // Left trim line of this column
            drawVLine(page, trimLeft, yStart - offset, len, -1, regColor);
            drawVLine(page, trimLeft, yEnd + offset, len, 1, regColor);

            // Right trim line of this column (if different from left trim)
            if (Math.abs(trimRight - trimLeft) > 0.01) {
                drawVLine(page, trimRight, yStart - offset, len, -1, regColor);
                drawVLine(page, trimRight, yEnd + offset, len, 1, regColor);
            }
        }

        // 2. External Horizontal Marks (Left & Right)
        for (var r = 0; r < rows; r++) {
            var cellTop = yStart + r * (h + gapY);
            var cellBottom = cellTop + h;
            var trimTop = cellTop + bleed;
            var trimBottom = cellBottom - bleed;

            // Top trim line of this row
            drawHLine(page, xStart - offset, trimTop, len, -1, regColor);
            drawHLine(page, xEnd + offset, trimTop, len, 1, regColor);

            // Bottom trim line of this row (if different from top trim)
            if (Math.abs(trimBottom - trimTop) > 0.01) {
                drawHLine(page, xStart - offset, trimBottom, len, -1, regColor);
                drawHLine(page, xEnd + offset, trimBottom, len, 1, regColor);
            }
        }

        // 3. Internal Marks inside Column Gaps (Horizontal tick marks between columns)
        if (gapX > 0 && cols > 1) {
            var availGapX = (gapX - offset * 2) / 2;
            var gapMarkLenX = Math.min(len, Math.max(0, availGapX));
            if (gapMarkLenX > 0.1) {
                for (var c = 0; c < cols - 1; c++) {
                    var gapLeftEdge = xStart + c * (w + gapX) + w;
                    var gapRightEdge = gapLeftEdge + gapX;

                    for (var r = 0; r < rows; r++) {
                        var cTop = yStart + r * (h + gapY);
                        var cBottom = cTop + h;
                        var tTop = cTop + bleed;
                        var tBottom = cBottom - bleed;

                        // Ticks extending right from left card edge
                        drawHLine(page, gapLeftEdge + offset, tTop, gapMarkLenX, 1, regColor);
                        if (Math.abs(tBottom - tTop) > 0.01) {
                            drawHLine(page, gapLeftEdge + offset, tBottom, gapMarkLenX, 1, regColor);
                        }

                        // Ticks extending left from right card edge
                        drawHLine(page, gapRightEdge - offset, tTop, gapMarkLenX, -1, regColor);
                        if (Math.abs(tBottom - tTop) > 0.01) {
                            drawHLine(page, gapRightEdge - offset, tBottom, gapMarkLenX, -1, regColor);
                        }
                    }
                }
            }
        }

        // 4. Internal Marks inside Row Gaps (Vertical tick marks between rows)
        if (gapY > 0 && rows > 1) {
            var availGapY = (gapY - offset * 2) / 2;
            var gapMarkLenY = Math.min(len, Math.max(0, availGapY));
            if (gapMarkLenY > 0.1) {
                for (var r = 0; r < rows - 1; r++) {
                    var gapTopEdge = yStart + r * (h + gapY) + h;
                    var gapBottomEdge = gapTopEdge + gapY;

                    for (var c = 0; c < cols; c++) {
                        var cLeft = xStart + c * (w + gapX);
                        var cRight = cLeft + w;
                        var tLeft = cLeft + bleed;
                        var tRight = cRight - bleed;

                        // Ticks extending down from top card edge
                        drawVLine(page, tLeft, gapTopEdge + offset, gapMarkLenY, 1, regColor);
                        if (Math.abs(tRight - tLeft) > 0.01) {
                            drawVLine(page, tRight, gapTopEdge + offset, gapMarkLenY, 1, regColor);
                        }

                        // Ticks extending up from bottom card edge
                        drawVLine(page, tLeft, gapBottomEdge - offset, gapMarkLenY, -1, regColor);
                        if (Math.abs(tRight - tLeft) > 0.01) {
                            drawVLine(page, tRight, gapBottomEdge - offset, gapMarkLenY, -1, regColor);
                        }
                    }
                }
            }
        }
    }

    function drawVLine(page, x, y, len, dir, col) {
        var l = page.graphicLines.add();
        l.paths[0].pathPoints[0].anchor = [x, y];
        l.paths[0].pathPoints[1].anchor = [x, y + (len * dir)];
        l.strokeWeight = "0.25pt"; l.strokeColor = col;
    }

    function drawHLine(page, x, y, len, dir, col) {
        var l = page.graphicLines.add();
        l.paths[0].pathPoints[0].anchor = [x, y];
        l.paths[0].pathPoints[1].anchor = [x + (len * dir), y];
        l.strokeWeight = "0.25pt"; l.strokeColor = col;
    }
})();
