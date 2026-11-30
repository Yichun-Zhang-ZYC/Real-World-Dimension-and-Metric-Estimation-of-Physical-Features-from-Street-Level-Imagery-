/**
 * Simplifies the opening and closing of the deck:
 *  - opening: SCR slide without the duplicate goal band, research-question slide without the duplicate quote,
 *    data + benchmark slides merged into one;
 *  - closing: baseline, recommendation and next-steps slides replaced by Limitations and Future work.
 * Other slides are not changed except for page numbers, one typo fix and two speaker-note fixes.
 */
var BASE = 'https://raw.githubusercontent.com/Yichun-Zhang-ZYC/Real-World-Dimension-and-Metric-Estimation-of-Physical-Features-from-Street-Level-Imagery-/main/';
var C = {
  ink: '#16191D', text: '#3A3F45', mute: '#7B828B', line: '#D5D8DC', card: '#F3F4F6',
  maroon: '#800000', blue: '#2A78D6', green: '#1F8A5B', greenLt: '#E6F4EC',
  orange: '#D2642A', orangeLt: '#FBEDE4', grey: '#A3A9B0', white: '#FFFFFF'
};
var HF = 'Montserrat', BF = 'Lato';
var SECTIONS = ['Overview', 'Data', 'Pipeline', 'Results', 'Impact'];
var S = 1, PRES;

function simplify() {
  PRES = SlidesApp.getActivePresentation();
  S = PRES.getPageWidth() / 720;
  var find = function (prefix) {
    var all = PRES.getSlides();
    for (var i = 0; i < all.length; i++) {
      if (texts(all[i]).some(function (t) { return t.indexOf(prefix) === 0; })) return { slide: all[i], index: i };
    }
    return null;
  };
  // opening
  var scr = find('Clearance data is costly to collect'), rq = find('Research question'),
    data = find('Three sources build'), bench = find('80 benchmark bridges');
  if (scr && rq && data && bench) {
    var at = scr.index;
    var olds = [scr.slide, rq.slide, data.slide, bench.slide];
    [buildSCR, buildRQ, buildData].forEach(function (fn, k) {
      var sl = PRES.insertSlide(at + k, SlidesApp.PredefinedLayout.BLANK);
      sl.getBackground().setSolidFill(C.white);
      fn(sl);
    });
    olds.forEach(function (sl) { sl.remove(); });
  }
  // closing
  var base = find('A constant 4.97'), rec = find('Recommendation: deploy'), next = find('Next steps'), thanks = find('Thank You');
  if (base && rec && next && thanks) {
    var olds2 = [base.slide, rec.slide, next.slide];
    var at2 = thanks.index;
    [buildLimits, buildFuture].forEach(function (fn, k) {
      var sl = PRES.insertSlide(at2 + k, SlidesApp.PredefinedLayout.BLANK);
      sl.getBackground().setSolidFill(C.white);
      fn(sl);
    });
    olds2.forEach(function (sl) { sl.remove(); });
  }
  // small fixes
  PRES.replaceAllText('Mask2Fromer', 'Mask2Former');
  PRES.replaceAllText('Recommendation for HERE', 'Limitations & future work');
  var agenda = find('Agenda'), pipe = find('One modular pipeline');
  if (agenda) notesReplace(agenda.slide, 'And finally, what we recommend HERE do with it.', 'And finally, our limitations and future work.');
  if (pipe) notesReplace(pipe.slide, 'Five and six, in green: quality checks and a confidence decision, exported as GeoJSON for a review queue.', 'Five, in green: a quality check that is the same for every backbone.');
  // page numbers
  PRES.getSlides().forEach(function (sl, i) {
    sl.getShapes().forEach(function (sh) {
      if (/^PAGE \d+$/.test(sh.getText().asString().trim())) sh.getText().setText('PAGE ' + (i + 1));
    });
  });
}

/* ---------- helpers ---------- */
function texts(sl) { return sl.getShapes().map(function (sh) { return sh.getText().asString().trim(); }); }
function notesReplace(sl, a, b) { sl.getNotesPage().getSpeakerNotesShape().getText().replaceAllText(a, b); }
function setNotes(sl, str) { sl.getNotesPage().getSpeakerNotesShape().getText().setText(str); }
function rect(sl, x, y, w, h, fill, type, border) {
  var s = sl.insertShape(type || SlidesApp.ShapeType.RECTANGLE, x * S, y * S, w * S, h * S);
  if (fill) s.getFill().setSolidFill(fill); else s.getFill().setTransparent();
  if (border) { s.getBorder().getLineFill().setSolidFill(border); s.getBorder().setWeight(1); } else s.getBorder().setTransparent();
  return s;
}
function style(r, o) {
  r.getTextStyle().setFontFamily(o.font || BF).setFontSize(o.size || 12).setForegroundColor(o.color || C.text).setBold(!!o.bold);
  return r;
}
function text(sl, x, y, w, h, str, o) {
  o = o || {};
  var s = sl.insertTextBox(str, x * S, y * S, w * S, h * S);
  style(s.getText(), o);
  if (o.align) s.getText().getParagraphStyle().setParagraphAlignment(SlidesApp.ParagraphAlignment[o.align]);
  if (o.valign) s.setContentAlignment(SlidesApp.ContentAlignment[o.valign]);
  if (o.ls) s.getText().getParagraphStyle().setLineSpacing(o.ls);
  if (o.sb) s.getText().getParagraphStyle().setSpaceBelow(o.sb);
  return s;
}
function bullets(sl, x, y, w, h, items, o) {
  var s = text(sl, x, y, w, h, items.join('\n'), Object.assign({ size: 11, ls: 110, sb: 6 }, o || {}));
  s.getText().getListStyle().applyListPreset(SlidesApp.ListPreset.DISC_CIRCLE_SQUARE);
  return s;
}
function pill(sl, x, y, w, h, str, fill, color) {
  var p = rect(sl, x, y, w, h, fill, SlidesApp.ShapeType.ROUND_RECTANGLE);
  p.getText().setText(str);
  style(p.getText(), { font: HF, size: 9, bold: true, color: color || C.white });
  p.getText().getParagraphStyle().setParagraphAlignment(SlidesApp.ParagraphAlignment.CENTER);
  p.setContentAlignment(SlidesApp.ContentAlignment.MIDDLE);
  return p;
}
function img(sl, path, x, y, w, h) {
  var im = sl.insertImage(BASE + path);
  var r = Math.min(w / im.getWidth(), h / im.getHeight()), iw = im.getWidth() * r, ih = im.getHeight() * r;
  im.setWidth(iw * S).setHeight(ih * S).setLeft((x + (w - iw) / 2) * S).setTop((y + (h - ih) / 2) * S);
}
function title(sl, str, who) {
  rect(sl, 28, 26, 4, 34, C.maroon);
  text(sl, 38, 18, 560, 50, str, { font: HF, size: 20, bold: true, color: C.ink, valign: 'MIDDLE', ls: 100 });
  pill(sl, 620, 28, 76, 22, who, C.maroon);
}
function footer(sl, sec) {
  rect(sl, 0, 371, 720, 34, C.ink);
  text(sl, 18, 374, 160, 28, 'THE UNIVERSITY OF CHICAGO\nMS IN APPLIED DATA SCIENCE', { font: HF, size: 6.5, color: C.white, bold: true, valign: 'MIDDLE', ls: 110 });
  SECTIONS.forEach(function (name, i) {
    var on = i === sec;
    var sh = rect(sl, 190 + i * 88, 377, 92, 22, on ? '#D9DCE0' : C.ink, i === 0 ? SlidesApp.ShapeType.HOME_PLATE : SlidesApp.ShapeType.CHEVRON, on ? null : '#8A9099');
    sh.getText().setText(name);
    style(sh.getText(), { font: HF, size: 7, bold: on, color: on ? C.ink : C.white });
    sh.getText().getParagraphStyle().setParagraphAlignment(SlidesApp.ParagraphAlignment.CENTER);
    sh.setContentAlignment(SlidesApp.ContentAlignment.MIDDLE);
  });
  text(sl, 640, 374, 66, 28, 'PAGE 0', { font: HF, size: 7, color: C.white, bold: true, align: 'END', valign: 'MIDDLE' });
}

/* ---------- opening ---------- */
function buildSCR(sl) {
  title(sl, 'Clearance data is costly; the imagery already exists', 'ADAORA');
  var cols = [['SITUATION', C.ink, 'HERE needs clearance, width and height for truck routing and HD maps'],
    ['COMPLICATION', C.orange, 'They come from LiDAR surveys and field audits, costly to repeat network-wide'],
    ['RESOLUTION', C.green, 'Measure them from crowd-sourced Mapillary photos with 3D models that output metres']];
  cols.forEach(function (c, i) {
    var x = 38 + i * 220;
    pill(sl, x, 120, 200, 28, c[0], c[1]);
    text(sl, x, 164, 200, 120, c[2], { font: HF, size: 14, bold: true, color: C.ink, ls: 120 });
    if (i < 2) text(sl, x + 200, 120, 20, 28, '›', { font: HF, size: 20, bold: true, color: C.mute, align: 'CENTER', valign: 'MIDDLE' });
  });
  footer(sl, 0);
  setNotes(sl, "HERE maintains physical map attributes such as clearance, width and height, which matter for truck routing and HD maps.\n\nToday they come from LiDAR surveys and field audits, which are expensive to repeat across a whole road network.\n\nMeanwhile, millions of crowd-sourced street-level photos already exist on Mapillary, and new 3D vision models can recover depth in metres. So we asked whether we can measure these attributes from imagery that already exists.");
}
function buildRQ(sl) {
  title(sl, 'Can pretrained 3D models measure bridge clearance in metres?', 'ADAORA');
  var c = [['Test 1 · Accuracy', 'Does the estimate agree with the official inventory?', 'Reference: FHWA NBI Item 54B', C.blue],
    ['Test 2 · Added value', 'Is it better than guessing without any image?', 'Reference: constant regional median, 4.97 m', C.maroon]];
  c.forEach(function (r, i) {
    var x = 38 + i * 330;
    rect(sl, x, 104, 314, 170, C.card, SlidesApp.ShapeType.ROUND_RECTANGLE);
    rect(sl, x, 104, 314, 6, r[3]);
    text(sl, x + 16, 122, 282, 26, r[0], { font: HF, size: 13, bold: true, color: r[3] });
    text(sl, x + 16, 154, 282, 64, r[1], { font: HF, size: 15, bold: true, color: C.ink, ls: 115 });
    text(sl, x + 16, 228, 282, 30, r[2], { size: 11, color: C.mute });
  });
  text(sl, 38, 296, 644, 30, 'Main feature: bridge vertical clearance, Chicago metro', { size: 11, color: C.mute });
  footer(sl, 0);
  setNotes(sl, "Our research question: can pretrained 3D vision models measure bridge clearance in metres, and under which conditions?\n\nWe judged every result with two tests. First, accuracy: does the estimate agree with the official inventory value, NBI Item 54B? Second, added value: is it better than guessing without any image? For that we use a baseline that always predicts the regional median, 4.97 metres. Keep that second test in mind; we come back to it at the end.");
}
function buildData(sl) {
  title(sl, 'Data: street-level imagery, official ground truth, three test sets', 'ADAORA');
  var cards = [['Mapillary imagery', 'Crowd-sourced sequences with GPS, heading, capture time and lens parameters (2015–2026)', C.blue],
    ['FHWA NBI 2025', 'Item 54B: minimum vertical clearance under each bridge (IL, IN, WI)', C.maroon]];
  cards.forEach(function (r, i) {
    var y = 84 + i * 138;
    rect(sl, 38, y, 200, 128, C.card, SlidesApp.ShapeType.ROUND_RECTANGLE);
    rect(sl, 38, y, 4, 128, r[2]);
    text(sl, 50, y + 10, 180, 22, r[0], { font: HF, size: 12, bold: true, color: C.ink });
    text(sl, 50, y + 38, 180, 84, r[1], { size: 10.5, color: C.text, ls: 115 });
  });
  img(sl, 'results/mapanything/fig_kely_error_map.png', 248, 76, 234, 284);
  rect(sl, 492, 84, 190, 266, C.ink, SlidesApp.ShapeType.ROUND_RECTANGLE);
  text(sl, 504, 92, 170, 22, 'Test sets', { font: HF, size: 12, bold: true, color: C.white });
  [['80', 'Chicago benchmark, sampled from 523 underpasses; all rules set here'], ['51', 'held-out Chicago bridges'], ['120', 'bridges in Indianapolis + Milwaukee']].forEach(function (r, i) {
    var y = 122 + i * 74;
    text(sl, 504, y, 60, 34, r[0], { font: HF, size: 20, bold: true, color: '#E39B9B', valign: 'MIDDLE' });
    text(sl, 564, y, 112, 64, r[1], { size: 9.5, color: C.white, ls: 110 });
  });
  footer(sl, 1);
  setNotes(sl, "We combined two data sources. Street-level imagery comes from the Mapillary API: image sequences with GPS, heading, capture time and lens parameters. Ground truth comes from the Federal Highway Administration's National Bridge Inventory, Item 54B, the minimum vertical clearance under each bridge.\n\nFrom these we built three test sets. An 80-bridge Chicago benchmark, sampled from 523 highway underpasses across all clearance levels; every rule and threshold was set here and then frozen. 51 held-out Chicago bridges we never used for development. And 120 bridges in Indianapolis and Milwaukee. The map shows the benchmark; coloured points passed our quality check.");
}

/* ---------- closing ---------- */
function buildLimits(sl) {
  title(sl, 'Limitations: not yet better than guessing the average', 'KELY');
  text(sl, 38, 80, 380, 20, 'Mean absolute error on accepted bridges', { font: HF, size: 10.5, bold: true, color: C.ink });
  var rows = [['Chicago benchmark', 0.65, 0.59, 'n = 22'], ['Held-out Chicago', 0.73, 0.36, 'n = 43'], ['New cities', 0.70, 0.42, 'n = 46']];
  var k = 210; // points per metre
  rows.forEach(function (r, i) {
    var y = 110 + i * 70;
    text(sl, 38, y, 110, 40, r[0] + '\n' + r[3], { size: 10, color: C.ink, ls: 110 });
    rect(sl, 150, y + 2, r[1] * k, 16, C.maroon);
    text(sl, 154 + r[1] * k, y, 60, 20, r[1].toFixed(2) + ' m', { size: 10, bold: true, color: C.maroon });
    rect(sl, 150, y + 22, r[2] * k, 16, C.grey);
    text(sl, 154 + r[2] * k, y + 20, 60, 20, r[2].toFixed(2) + ' m', { size: 10, bold: true, color: C.mute });
  });
  rect(sl, 150, 320, 10, 10, C.maroon); text(sl, 162, 316, 80, 18, 'Our pipeline', { size: 9, color: C.ink });
  rect(sl, 250, 320, 10, 10, C.grey); text(sl, 262, 316, 150, 18, 'Constant guess, 4.97 m', { size: 9, color: C.ink });
  rect(sl, 440, 84, 242, 266, C.card, SlidesApp.ShapeType.ROUND_RECTANGLE);
  text(sl, 454, 94, 216, 22, 'Other limits', { font: HF, size: 12, bold: true, color: C.ink });
  bullets(sl, 454, 122, 220, 220, ['Coverage: at most 62.5% of bridges get a usable image',
    'Cameras: wide-angle dashcams are unreliable',
    'Ground truth: NBI reports a minimum; we measure a median',
    'Small samples: 22–46 accepted bridges per test set'], { size: 10.5 });
  footer(sl, 4);
  setNotes(sl, "Now the honest part: our estimates are not yet better than simply guessing the average.\n\nMost overpasses are built to a narrow band, about 4.3 to 5.2 metres, so always predicting the regional median, 4.97 metres, is a strong baseline. On accepted bridges it beats us in every test set: 0.59 versus 0.65 metres on the benchmark, 0.36 versus 0.73 on held-out bridges, and 0.42 versus 0.70 in the new cities. So right now the pipeline does not add practical value as a clearance value.\n\nThere are other limits too. At most 62.5 percent of bridges get a usable image. Wide-angle dashcams are unreliable. The inventory reports a minimum clearance, while we measure a median over the visible underside. And each test set has only a few dozen accepted bridges.");
}
function buildFuture(sl) {
  title(sl, 'Future work: beat the baseline first, then optimise for safety', 'KELY');
  rect(sl, 38, 84, 300, 220, C.card, SlidesApp.ShapeType.ROUND_RECTANGLE);
  rect(sl, 38, 84, 300, 6, C.blue);
  text(sl, 52, 98, 272, 22, 'Step 1 · Beat the constant guess on MAE', { font: HF, size: 12, bold: true, color: C.blue });
  bullets(sl, 52, 130, 276, 170, ['Map-matched retrieval with OpenStreetMap crossings', 'Handle wide-angle fleet cameras', 'Combine MapAnything + DA3 estimates', 'Calibrate on surveyed bridges'], { size: 11 });
  text(sl, 338, 176, 44, 30, '→', { font: HF, size: 24, bold: true, color: C.mute, align: 'CENTER', valign: 'MIDDLE' });
  rect(sl, 382, 84, 300, 220, C.card, SlidesApp.ShapeType.ROUND_RECTANGLE);
  rect(sl, 382, 84, 300, 6, C.maroon);
  text(sl, 396, 98, 272, 22, 'Step 2 · Change the objective', { font: HF, size: 12, bold: true, color: C.maroon });
  bullets(sl, 396, 130, 276, 170, ['Over-estimating clearance is the dangerous error: a truck thinks it fits', 'Penalise over-estimates more than under-estimates', 'Then use it as a screening layer for HERE'], { size: 11 });
  rect(sl, 38, 318, 644, 40, C.ink, SlidesApp.ShapeType.ROUND_RECTANGLE);
  text(sl, 52, 320, 616, 36, 'We started with MAE as a neutral metric. Once estimates are useful, the objective shifts toward safety.', { size: 11, bold: true, color: C.white, valign: 'MIDDLE' });
  footer(sl, 4);
  setNotes(sl, "So our future work has two steps.\n\nStep one: beat the constant guess on mean absolute error. The main levers are map-matched retrieval, using OpenStreetMap to find the road under each bridge; better handling of wide-angle fleet cameras; combining MapAnything and Depth Anything 3; and calibrating on bridges with surveyed clearances.\n\nStep two: change the objective. For truck routing, over-estimating clearance is the dangerous mistake, because the driver thinks the truck fits when it does not. We considered a loss that penalises over-estimates more than under-estimates. We deliberately started with MAE, a neutral metric, to find out first whether the method can be useful at all. If we can get it there, we would shift the objective toward safety, and the pipeline could become a screening layer for HERE.");
}
