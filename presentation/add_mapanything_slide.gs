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

  // left: the model, top to bottom
  var rows = [
    ['Inputs', '1 to N street images; intrinsics, poses or depth are optional', C.ink],
    ['Encoder', 'DINOv2 ViT-L turns each image into patch features', C.blue],
    ['Multi-view transformer', '24 layers alternate within-view and across-view attention, plus a scale token', C.blue],
    ['Factored outputs', '', C.maroon]];
  rows.forEach(function (r, i) {
    var y = 78 + i * 46;
    dot(sl, 38, y + 2, i + 1, r[2]);
    text(sl, 64, y - 2, 300, 18, r[0], { font: HF, size: 11, bold: true, color: C.ink });
    if (r[1]) text(sl, 64, y + 15, 302, 28, r[1], { size: 9.5, color: C.text, ls: 105 });
  });
  ['ray per pixel', 'depth on ray', 'camera pose', 'scale m'].forEach(function (t, i) {
    pill(sl, 64 + i * 76, 233, 70, 20, t, i === 3 ? C.maroon : '#E4E6EA', i === 3 ? C.white : C.ink, 8);
  });
  rect(sl, 38, 264, 330, 34, C.ink, SlidesApp.ShapeType.ROUND_RECTANGLE);
  text(sl, 48, 266, 310, 30, '3D point (m) = m × pose ( ray × depth )', { font: HF, size: 12, bold: true, color: C.yellow, align: 'CENTER', valign: 'MIDDLE' });

  // right: real output on one of our bridges
  rect(sl, 384, 78, 298, 220, C.ink, SlidesApp.ShapeType.ROUND_RECTANGLE);
  var im = sl.insertImage(BASE + 'presentation/assets/mapanything_pointcloud.png');
  var w = 282, h = w * im.getHeight() / im.getWidth();
  if (h > 170) { h = 170; w = h * im.getWidth() / im.getHeight(); }
  im.setWidth(w * S).setHeight(h * S).setLeft((384 + (298 - w) / 2) * S).setTop(86 * S);
  text(sl, 394, 262, 280, 32, 'MapAnything output for one benchmark bridge (NBI 4.80 m). Grey: bridge · light: road · yellow: measured underside', { size: 8.5, color: '#C9CDD2', ls: 105 });

  // bottom: how it was trained
  var t = [['13 training datasets', 'incl. Mapillary Planet-Scale Depth, the same source as our photos'],
    ['Random input dropout', 'optional inputs shown or hidden → one model, 12+ tasks'],
    ['Scale learned separately', 'geometry up to scale in log space; scale token learns metres']];
  t.forEach(function (r, i) {
    var x = 38 + i * 218;
    rect(sl, x, 308, 208, 56, C.card, SlidesApp.ShapeType.ROUND_RECTANGLE);
    text(sl, x + 10, 311, 190, 18, r[0], { font: HF, size: 9.5, bold: true, color: C.maroon });
    text(sl, x + 10, 328, 192, 34, r[1], { size: 8.5, color: C.text, ls: 105 });
  });
  footer(sl, 3);
  sl.getNotesPage().getSpeakerNotesShape().getText().setText(
    "Before the results, a quick look at how MapAnything works. It is a feed-forward transformer from Meta and Carnegie Mellon: one pass, no optimisation loop.\n\n" +
    "It takes one or more images, and optionally camera intrinsics, poses or depth. Each image goes through a DINOv2 ViT-L encoder that turns it into patch features. A 24-layer transformer then alternates attention within each image and across images, and a learnable scale token gathers information about absolute size.\n\n" +
    "The key idea is a factored output. Instead of predicting 3D points directly, it predicts a ray direction for every pixel, the depth along that ray, the camera pose, and one metric scale factor. Multiplying them out gives 3D points in metres. That is why it works from a single photo and, unlike VGGT, needs no GPS to set the scale.\n\n" +
    "Training: up to 13 datasets, including Mapillary's planet-scale depth data, the same source as our photos. Optional inputs are randomly shown or hidden during training, so one model handles more than twelve reconstruction tasks. Geometry is learned up to scale in log space, and the metric scale is learned separately.\n\n" +
    "On the right is its real output for one of our benchmark bridges: grey is the bridge, the light surface is the road, and the yellow points are the underside we measure.");
}
