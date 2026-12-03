(function () {
  "use strict";

  var overlayId = "demo-share-overlay";

  function clean(value) {
    return String(value || "").replace(/\s+/g, " ").trim();
  }

  function receiptData() {
    var root = document.getElementById("recibo-content");
    if (!root) return null;

    var direct = root.querySelector(":scope > div > div");
    var spans = direct ? direct.querySelectorAll(":scope > span") : [];
    var amount = spans[1] ? clean(spans[1].textContent) : "S/0.00";
    var date = spans[2] ? clean(spans[2].textContent) : "";
    var rows = [];

    root.querySelectorAll(".box").forEach(function (box) {
      var title = clean(box.querySelector(":scope > span")?.textContent);
      var values = Array.from(box.querySelectorAll(":scope > div > span"))
        .map(function (span) { return clean(span.textContent); })
        .filter(Boolean);
      if (title && values.length) rows.push({ title: title, values: values });
    });

    return { amount: amount, date: date, rows: rows };
  }

  function roundedRect(ctx, x, y, width, height, radius) {
    var r = Math.min(radius, width / 2, height / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + width, y, x + width, y + height, r);
    ctx.arcTo(x + width, y + height, x, y + height, r);
    ctx.arcTo(x, y + height, x, y, r);
    ctx.arcTo(x, y, x + width, y, r);
    ctx.closePath();
  }

  function fitText(ctx, value, maxWidth, startSize, minSize, weight) {
    var size = startSize;
    do {
      ctx.font = (weight || "400") + " " + size + "px Arial, sans-serif";
      if (ctx.measureText(value).width <= maxWidth) break;
      size -= 2;
    } while (size > minSize);
    return size;
  }

  function drawReceipt(data) {
    var canvas = document.createElement("canvas");
    canvas.width = 720;
    canvas.height = 1280;
    var ctx = canvas.getContext("2d");
    var navy = "#062b78";
    var orange = "#ff7800";
    var dark = "#202936";
    var gray = "#66707a";

    ctx.fillStyle = "#f2f5fb";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#ffffff";
    roundedRect(ctx, 28, 24, 664, 1230, 28);
    ctx.fill();

    ctx.fillStyle = orange;
    roundedRect(ctx, 62, 62, 18, 48, 9);
    ctx.fill();
    ctx.fillStyle = navy;
    ctx.font = "700 31px Arial, sans-serif";
    ctx.fillText("APP DEMO", 96, 100);

    ctx.fillStyle = "#fff1e6";
    roundedRect(ctx, 430, 58, 214, 58, 29);
    ctx.fill();
    ctx.fillStyle = "#c54f00";
    ctx.font = "700 20px Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("DEMO · SIN VALIDEZ", 537, 94);

    ctx.fillStyle = dark;
    ctx.font = "700 38px Arial, sans-serif";
    ctx.fillText("¡Operación exitosa!", 360, 186);

    ctx.fillStyle = navy;
    fitText(ctx, data.amount, 560, 72, 42, "400");
    ctx.fillText(data.amount, 360, 280);
    ctx.fillStyle = gray;
    ctx.font = "400 23px Arial, sans-serif";
    ctx.fillText(data.date, 360, 330);

    ctx.textAlign = "left";
    var y = 388;
    data.rows.slice(0, 5).forEach(function (row) {
      ctx.strokeStyle = "#e6e9ee";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(64, y - 22);
      ctx.lineTo(656, y - 22);
      ctx.stroke();

      ctx.fillStyle = dark;
      ctx.font = "400 25px Arial, sans-serif";
      ctx.fillText(row.title, 66, y + 16);

      ctx.textAlign = "right";
      row.values.slice(0, 3).forEach(function (value, index) {
        ctx.fillStyle = index === 0 ? dark : gray;
        var weight = index === 0 ? "700" : "400";
        fitText(ctx, value, 330, index === 0 ? 25 : 22, 17, weight);
        ctx.fillText(value, 650, y + 16 + index * 31);
      });
      ctx.textAlign = "left";
      y += Math.max(112, 56 + row.values.slice(0, 3).length * 28);
    });

    ctx.save();
    ctx.globalAlpha = 0.12;
    ctx.fillStyle = "#67316f";
    ctx.font = "700 34px Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.translate(360, 640);
    ctx.rotate(-Math.PI / 5.5);
    [-500, -250, 0, 250, 500].forEach(function (offset) {
      ctx.fillText("DEMO · SIN VALIDEZ", 0, offset);
    });
    ctx.restore();

    ctx.fillStyle = navy;
    ctx.font = "600 19px Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("Documento de demostración — no acredita ninguna operación", 360, 1214);
    return canvas;
  }

  function addStyles() {
    if (document.getElementById("demo-share-styles")) return;
    var style = document.createElement("style");
    style.id = "demo-share-styles";
    style.textContent = [
      "#" + overlayId + "{position:fixed;inset:0;z-index:10000;background:rgba(0,24,73,.82);display:flex;align-items:center;justify-content:center;padding:4vh 5vw;box-sizing:border-box}",
      "#" + overlayId + " .share-sheet{position:relative;width:min(88vw,390px);max-height:92vh;background:#fff;border-radius:3vh;padding:2.2vh 4vw 2.5vh;box-sizing:border-box;display:flex;flex-direction:column;align-items:center;box-shadow:0 2vh 6vh rgba(0,0,0,.3)}",
      "#" + overlayId + " .share-close{position:absolute;right:3vw;top:1.3vh;border:0;background:transparent;color:#68727d;font-size:3.4vh;line-height:1;z-index:1}",
      "#" + overlayId + " .share-title{color:#062b78;font-size:2.1vh;font-weight:700;margin:.3vh 0 1.5vh}",
      "#" + overlayId + " .share-preview{display:block;width:auto;max-width:72vw;height:auto;max-height:66vh;object-fit:contain;border-radius:1.2vh;box-shadow:0 .5vh 2vh rgba(0,0,0,.13)}",
      "#" + overlayId + " .share-action{width:82%;border:0;border-radius:5vh;background:#ff7800;color:#fff;font-size:1.9vh;font-weight:700;padding:1.5vh 2vw;margin-top:1.8vh}",
      "#" + overlayId + " .share-note{color:#7a838d;font-size:1.35vh;text-align:center;margin-top:1vh}",
      "@media(max-height:650px){#" + overlayId + " .share-preview{max-height:57vh}#" + overlayId + " .share-sheet{padding-top:1.5vh}}"
    ].join("");
    document.head.appendChild(style);
  }

  function canvasBlob(canvas) {
    return new Promise(function (resolve) { canvas.toBlob(resolve, "image/png", 0.96); });
  }

  async function shareCanvas(canvas) {
    var blob = await canvasBlob(canvas);
    if (!blob) return;
    var file = new File([blob], "comprobante-demo.png", { type: "image/png" });
    if (navigator.share && (!navigator.canShare || navigator.canShare({ files: [file] }))) {
      try {
        await navigator.share({ title: "Comprobante demo", text: "DEMO — SIN VALIDEZ", files: [file] });
        return;
      } catch (error) {
        if (error && error.name === "AbortError") return;
      }
    }
    var link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "comprobante-demo.png";
    link.click();
    setTimeout(function () { URL.revokeObjectURL(link.href); }, 2000);
  }

  function openPreview() {
    var data = receiptData();
    if (!data || document.getElementById(overlayId)) return;
    addStyles();
    var canvas = drawReceipt(data);
    var overlay = document.createElement("div");
    overlay.id = overlayId;
    overlay.innerHTML = '<div class="share-sheet" role="dialog" aria-modal="true" aria-label="Vista previa del comprobante demo"><button class="share-close" type="button" aria-label="Cerrar">×</button><div class="share-title">Vista previa para compartir</div><img class="share-preview" alt="Comprobante de demostración"><button class="share-action" type="button">Compartir imagen</button><div class="share-note">DEMO — SIN VALIDEZ</div></div>';
    overlay.querySelector(".share-preview").src = canvas.toDataURL("image/png");
    overlay.querySelector(".share-close").addEventListener("click", function () { overlay.remove(); });
    overlay.addEventListener("click", function (event) { if (event.target === overlay) overlay.remove(); });
    overlay.querySelector(".share-action").addEventListener("click", function () { shareCanvas(canvas); });
    document.body.appendChild(overlay);
  }

  document.addEventListener("click", function (event) {
    var option = event.target.closest(".descom > div");
    if (!option || clean(option.textContent) !== "Compartir") return;
    event.preventDefault();
    event.stopPropagation();
    openPreview();
  }, true);
})();
