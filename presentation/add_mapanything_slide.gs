/**
 * Adds a "How MapAnything works" slide right before the MapAnything results slide.
 * Re-running replaces the slide it added before. Other slides only get their page numbers updated.
 * Sources: Keetha et al., "MapAnything: Universal Feed-Forward Metric 3D Reconstruction" (arXiv 2509.13414).
 */
var BASE = 'https://raw.githubusercontent.com/Yichun-Zhang-ZYC/Real-World-Dimension-and-Metric-Estimation-of-Physical-Features-from-Street-Level-Imagery-/main/';
var C = { ink: '#16191D', text: '#3A3F45', mute: '#7B828B', card: '#F3F4F6', maroon: '#800000', blue: '#2A78D6', green: '#1F8A5B', yellow: '#FFD400', white: '#FFFFFF' };
var HF = 'Montserrat', BF = 'Lato';
var SECTIONS = ['Overview', 'Data', 'Pipeline', 'Results', 'Impact'];
var TITLE = 'How MapAnything works: photos in, metric 3D out';
var S = 1, PRES;

function addMapAnythingSlide() {
  PRES = SlidesApp.getActivePresentation();
  S = PRES.getPageWidth() / 720;
  PRES.getSlides().forEach(function (sl) { if (texts(sl).indexOf(TITLE) >= 0) sl.remove(); });
  var slides = PRES.getSlides(), at = -1;
  for (var i = 0; i < slides.length; i++) if (texts(slides[i]).indexOf('0.92 / 1.09 m') >= 0) { at = i; break; }
  if (at < 0) throw new Error('MapAnything results slide not found');
  var sl = PRES.insertSlide(at, SlidesApp.PredefinedLayout.BLANK);
  sl.getBackground().setSolidFill(C.white);
  build(sl);
  PRES.getSlides().forEach(function (s, k) {
    s.getShapes().forEach(function (sh) { if (/^PAGE \d+$/.test(sh.getText().asString().trim())) sh.getText().setText('PAGE ' + (k + 1)); });
  });
}

function texts(sl) { return sl.getShapes().map(function (sh) { return sh.getText().asString().trim(); }); }
function rect(sl, x, y, w, h, fill, type) {
  var s = sl.insertShape(type || SlidesApp.ShapeType.RECTANGLE, x * S, y * S, w * S, h * S);
  if (fill) s.getFill().setSolidFill(fill); else s.getFill().setTransparent();
  s.getBorder().setTransparent();
  return s;
}
function style(r, o) { r.getTextStyle().setFontFamily(o.font || BF).setFontSize(o.size || 12).setForegroundColor(o.color || C.text).setBold(!!o.bold); return r; }
function text(sl, x, y, w, h, str, o) {
  o = o || {};
  var s = sl.insertTextBox(str, x * S, y * S, w * S, h * S);
  style(s.getText(), o);
  if (o.align) s.getText().getParagraphStyle().setParagraphAlignment(SlidesApp.ParagraphAlignment[o.align]);
  if (o.valign) s.setContentAlignment(SlidesApp.ContentAlignment[o.valign]);
  if (o.ls) s.getText().getParagraphStyle().setLineSpacing(o.ls);
  return s;
}
function pill(sl, x, y, w, h, str, fill, color, size) {
  var p = rect(sl, x, y, w, h, fill, SlidesApp.ShapeType.ROUND_RECTANGLE);
  p.getText().setText(str);
  style(p.getText(), { font: HF, size: size || 9, bold: true, color: color || C.white });
  p.getText().getParagraphStyle().setParagraphAlignment(SlidesApp.ParagraphAlignment.CENTER);
  p.setContentAlignment(SlidesApp.ContentAlignment.MIDDLE);
  return p;
}
function dot(sl, x, y, n, fill) {
  var d = rect(sl, x, y, 20, 20, fill, SlidesApp.ShapeType.ELLIPSE);
  d.getText().setText(String(n));
  style(d.getText(), { font: HF, size: 9, bold: true, color: C.white });
  d.getText().getParagraphStyle().setParagraphAlignment(SlidesApp.ParagraphAlignment.CENTER);
  d.setContentAlignment(SlidesApp.ContentAlignment.MIDDLE);
}
function footer(sl, sec) {
  rect(sl, 0, 371, 720, 34, C.ink);
  text(sl, 18, 374, 160, 28, 'THE UNIVERSITY OF CHICAGO\nMS IN APPLIED DATA SCIENCE', { font: HF, size: 6.5, color: C.white, bold: true, valign: 'MIDDLE', ls: 110 });
  SECTIONS.forEach(function (name, i) {
    var on = i === sec;
    var sh = sl.insertShape(i === 0 ? SlidesApp.ShapeType.HOME_PLATE : SlidesApp.ShapeType.CHEVRON, (190 + i * 88) * S, 377 * S, 92 * S, 22 * S);
    sh.getFill().setSolidFill(on ? '#D9DCE0' : C.ink);
    if (on) sh.getBorder().setTransparent(); else { sh.getBorder().getLineFill().setSolidFill('#8A9099'); sh.getBorder().setWeight(1); }
    sh.getText().setText(name);
    style(sh.getText(), { font: HF, size: 7, bold: on, color: on ? C.ink : C.white });
    sh.getText().getParagraphStyle().setParagraphAlignment(SlidesApp.ParagraphAlignment.CENTER);
    sh.setContentAlignment(SlidesApp.ContentAlignment.MIDDLE);
  });
  text(sl, 640, 374, 66, 28, 'PAGE 0', { font: HF, size: 7, color: C.white, bold: true, align: 'END', valign: 'MIDDLE' });
}

function build(sl) {
  rect(sl, 28, 26, 4, 34, C.maroon);
  text(sl, 38, 18, 560, 50, TITLE, { font: HF, size: 20, bold: true, color: C.ink, valign: 'MIDDLE' });
  pill(sl, 620, 28, 76, 22, 'KELY', C.maroon);

  // left: input -> model -> output
  var box = function (y, h, label, color) {
    rect(sl, 38, y, 330, h, C.card, SlidesApp.ShapeType.ROUND_RECTANGLE);
    rect(sl, 38, y, 4, h, color);
    text(sl, 50, y + 6, 120, 16, label, { font: HF, size: 8.5, bold: true, color: color });
  };
  var arrow = function (y) { text(sl, 38, y, 330, 18, '↓', { font: HF, size: 14, bold: true, color: C.mute, align: 'CENTER', valign: 'MIDDLE' }); };
  box(80, 62, 'INPUT', C.ink);
  text(sl, 50, 98, 310, 20, 'One or more images', { font: HF, size: 13, bold: true, color: C.ink });
  text(sl, 50, 118, 310, 20, 'Optional: camera intrinsics · poses · depth', { size: 10.5, color: C.text });
  arrow(144);
  box(164, 52, 'MODEL', C.blue);
  text(sl, 50, 182, 310, 30, 'DINOv2 encoder → multi-view transformer', { font: HF, size: 12, bold: true, color: C.ink });
  arrow(218);
  box(238, 62, 'FACTORED OUTPUT', C.maroon);
  ['ray per pixel', 'depth on ray', 'camera pose', 'scale m'].forEach(function (t, i) {
    pill(sl, 50 + i * 78, 266, 72, 24, t, i === 3 ? C.maroon : '#E0E3E7', i === 3 ? C.white : C.ink, 8.5);
  });
  rect(sl, 38, 314, 330, 40, C.ink, SlidesApp.ShapeType.ROUND_RECTANGLE);
  text(sl, 48, 316, 310, 36, '3D point (m) = m × pose ( ray × depth )', { font: HF, size: 12.5, bold: true, color: C.yellow, align: 'CENTER', valign: 'MIDDLE' });

  // right: real output on one of our bridges
  rect(sl, 384, 80, 298, 274, C.ink, SlidesApp.ShapeType.ROUND_RECTANGLE);
  var im = sl.insertImage(BASE + 'presentation/assets/mapanything_pointcloud.png');
  var w = 282, h = w * im.getHeight() / im.getWidth();
  if (h > 210) { h = 210; w = h * im.getWidth() / im.getHeight(); }
  im.setWidth(w * S).setHeight(h * S).setLeft((384 + (298 - w) / 2) * S).setTop(96 * S);
  text(sl, 396, 312, 276, 36, 'MapAnything output for one of our bridges. Grey: bridge · light: road · yellow: measured underside', { size: 9, color: '#C9CDD2', ls: 105 });
  footer(sl, 3);
  sl.getNotesPage().getSpeakerNotesShape().getText().setText(
    "MapAnything takes one or more images, plus optional camera intrinsics, poses and depth, and sends them through a DINOv2 encoder and a multi-view transformer. " +
    "Instead of predicting 3D points directly, it outputs four factors: a ray for every pixel, the depth along that ray, the camera pose, and one metric scale factor. " +
    "Multiplying them together gives a 3D scene in real metres, even from a single photo, like this reconstruction of one of our bridges, where the yellow points are the underside we measure.");
}
