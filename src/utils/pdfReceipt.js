window.IceBill = window.IceBill || {};

(function () {
  function dataUrlToUint8Array(dataUrl) {
    const base64 = dataUrl.split(',')[1];
    const binary = window.atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
  }

  function encodeAscii(str) {
    const bytes = new Uint8Array(str.length);
    for (let i = 0; i < str.length; i += 1) {
      bytes[i] = str.charCodeAt(i) & 0xff;
    }
    return bytes;
  }

  function buildPdfFromJpeg(jpegBytes, imgWidthPx, imgHeightPx) {
    // 80mm thermal paper width in PDF points (1 inch = 25.4mm = 72pt)
    const pageWidthPt = (80 / 25.4) * 72;
    const pageHeightPt = (imgHeightPx / imgWidthPx) * pageWidthPt;
    const wStr = pageWidthPt.toFixed(2);
    const hStr = pageHeightPt.toFixed(2);

    const contentStream = `q\n${wStr} 0 0 ${hStr} 0 0 cm\n/Im1 Do\nQ\n`;

    const chunks = [];
    const offsets = [0];
    let totalBytes = 0;

    function pushBytes(arr) {
      chunks.push(arr);
      totalBytes += arr.length;
    }

    function pushText(str) {
      pushBytes(encodeAscii(str));
    }

    pushText('%PDF-1.4\n%\xFF\xFF\xFF\xFF\n');

    // 1: Catalog
    offsets.push(totalBytes);
    pushText('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');

    // 2: Pages
    offsets.push(totalBytes);
    pushText('2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n');

    // 3: Page
    offsets.push(totalBytes);
    pushText(
      `3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${wStr} ${hStr}] /Resources << /XObject << /Im1 4 0 R >> >> /Contents 5 0 R >>\nendobj\n`
    );

    // 4: Image XObject
    offsets.push(totalBytes);
    pushText(
      `4 0 obj\n<< /Type /XObject /Subtype /Image /Width ${imgWidthPx} /Height ${imgHeightPx} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpegBytes.length} >>\nstream\n`
    );
    pushBytes(jpegBytes);
    pushText('\nendstream\nendobj\n');

    // 5: Content Stream
    offsets.push(totalBytes);
    pushText(`5 0 obj\n<< /Length ${contentStream.length} >>\nstream\n${contentStream}endstream\nendobj\n`);

    // xref
    const xrefOffset = totalBytes;
    pushText(`xref\n0 ${offsets.length}\n`);
    pushText('0000000000 65535 f \n');
    for (let i = 1; i < offsets.length; i += 1) {
      pushText(`${String(offsets[i]).padStart(10, '0')} 00000 n \n`);
    }

    pushText(
      `trailer\n<< /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`
    );

    const out = new Uint8Array(totalBytes);
    let pos = 0;
    for (const chunk of chunks) {
      out.set(chunk, pos);
      pos += chunk.length;
    }
    return new Blob([out], { type: 'application/pdf' });
  }

  function wrapLines(ctx, text, maxWidth) {
    const words = String(text || '').trim().split(/\s+/).filter(Boolean);
    if (words.length === 0) return [];
    const lines = [];
    let current = words[0];
    for (let i = 1; i < words.length; i += 1) {
      const next = `${current} ${words[i]}`;
      if (ctx.measureText(next).width <= maxWidth) {
        current = next;
      } else {
        lines.push(current);
        current = words[i];
      }
    }
    lines.push(current);
    return lines;
  }

  function downloadReceiptPdf(bill) {
    const { formatINR } = window.IceBill.currency;
    const { formatDateTime } = window.IceBill.dateTime;

    const width = 640; // ~203 DPI for 80mm thermal paper
    const padX = 32;
    const contentWidth = width - padX * 2;
    const shop = bill.shopInfo || window.IceBill.DEFAULT_SHOP_INFO;

    // Measure text height first using temporary canvas
    const measureCanvas = document.createElement('canvas');
    const mCtx = measureCanvas.getContext('2d');

    mCtx.font = 'bold 28px "Segoe UI", Arial, sans-serif';
    const shopLines = wrapLines(mCtx, shop.name || 'Chill Buddy', contentWidth);

    mCtx.font = '18px "Segoe UI", Arial, sans-serif';
    const addressLines = shop.address ? wrapLines(mCtx, shop.address, contentWidth) : [];

    // Estimate exact height
    let y = 36;
    y += shopLines.length * 34;
    y += addressLines.length * 24;
    if (shop.phone) y += 26;
    y += 26; // divider
    y += 28; // Bill No
    y += 28; // Date
    y += 24; // divider
    y += 28; // table header
    y += 14; // thin line

    mCtx.font = '19px "Segoe UI", Arial, sans-serif';
    const itemNameColWidth = 270;
    const itemLayouts = bill.items.map((item) => {
      const lines = wrapLines(mCtx, item.name, itemNameColWidth);
      const rowHeight = Math.max(1, lines.length) * 24 + 8;
      y += rowHeight;
      return { item, lines, rowHeight };
    });

    y += 20; // divider
    y += 28; // subtotal
    y += 28; // discount
    y += 16; // line
    y += 36; // grand total
    y += 24; // divider
    y += 28; // payment method
    if (bill.paymentMethod === 'Cash') {
      y += 28; // amount received
      y += 28; // change returned
    }
    y += 30; // divider
    y += 30; // thank you line 1
    y += 24; // thank you line 2
    y += 36; // bottom margin

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = Math.ceil(y);
    const ctx = canvas.getContext('2d');

    // White thermal paper background
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#111111';
    ctx.textBaseline = 'top';

    let curY = 36;

    function drawCentered(text, font, lineH) {
      ctx.font = font;
      ctx.textAlign = 'center';
      ctx.fillText(text, width / 2, curY);
      curY += lineH;
    }

    function drawDashedDivider() {
      curY += 8;
      ctx.save();
      ctx.strokeStyle = '#444444';
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.moveTo(padX, curY);
      ctx.lineTo(width - padX, curY);
      ctx.stroke();
      ctx.restore();
      curY += 16;
    }

    function drawSolidDivider() {
      curY += 4;
      ctx.save();
      ctx.strokeStyle = '#222222';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(padX, curY);
      ctx.lineTo(width - padX, curY);
      ctx.stroke();
      ctx.restore();
      curY += 10;
    }

    function drawKeyValue(label, value, font, lineH) {
      ctx.font = font;
      ctx.textAlign = 'left';
      ctx.fillText(label, padX, curY);
      ctx.textAlign = 'right';
      ctx.fillText(value, width - padX, curY);
      curY += lineH;
    }

    // Shop header
    shopLines.forEach((line) => drawCentered(line, 'bold 28px "Segoe UI", Arial, sans-serif', 34));
    addressLines.forEach((line) => drawCentered(line, '18px "Segoe UI", Arial, sans-serif', 24));
    if (shop.phone) {
      drawCentered(`Ph: ${shop.phone}`, '18px "Segoe UI", Arial, sans-serif', 26);
    }

    drawDashedDivider();

    // Bill metadata
    drawKeyValue('Bill No:', bill.billNumber, 'bold 19px "Segoe UI", Arial, sans-serif', 28);
    drawKeyValue('Date:', formatDateTime(bill.createdAt), '18px "Segoe UI", Arial, sans-serif', 28);

    drawDashedDivider();

    // Items Header
    ctx.font = 'bold 18px "Segoe UI", Arial, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('Item', padX, curY);
    ctx.textAlign = 'center';
    ctx.fillText('Qty', padX + 315, curY);
    ctx.textAlign = 'right';
    ctx.fillText('Rate', padX + 445, curY);
    ctx.fillText('Total', width - padX, curY);
    curY += 28;
    drawSolidDivider();

    // Items
    itemLayouts.forEach(({ item, lines, rowHeight }) => {
      ctx.font = '19px "Segoe UI", Arial, sans-serif';
      ctx.textAlign = 'left';
      lines.forEach((line, idx) => {
        ctx.fillText(line, padX, curY + idx * 24);
      });
      ctx.textAlign = 'center';
      ctx.fillText(String(item.quantity), padX + 315, curY);
      ctx.textAlign = 'right';
      ctx.fillText(formatINR(item.price, true), padX + 445, curY);
      ctx.fillText(formatINR(item.price * item.quantity, true), width - padX, curY);
      curY += rowHeight;
    });

    drawDashedDivider();

    drawKeyValue('Subtotal', formatINR(bill.subtotal, true), '19px "Segoe UI", Arial, sans-serif', 28);
    drawKeyValue('Discount', `- ${formatINR(bill.discount, true)}`, '19px "Segoe UI", Arial, sans-serif', 28);
    drawSolidDivider();
    drawKeyValue('GRAND TOTAL', formatINR(bill.grandTotal, true), 'bold 25px "Segoe UI", Arial, sans-serif', 36);

    drawDashedDivider();

    drawKeyValue('Payment Method', bill.paymentMethod, 'bold 19px "Segoe UI", Arial, sans-serif', 28);
    if (bill.paymentMethod === 'Cash') {
      drawKeyValue('Amount Received', formatINR(bill.amountReceived, true), '19px "Segoe UI", Arial, sans-serif', 28);
      drawKeyValue('Change Returned', formatINR(bill.changeReturned, true), '19px "Segoe UI", Arial, sans-serif', 28);
    }

    drawDashedDivider();

    drawCentered('Thank you for visiting!', 'bold 20px "Segoe UI", Arial, sans-serif', 30);
    drawCentered('Have a sweet day!', '17px "Segoe UI", Arial, sans-serif', 24);

    const jpegDataUrl = canvas.toDataURL('image/jpeg', 0.95);
    const jpegBytes = dataUrlToUint8Array(jpegDataUrl);
    const pdfBlob = buildPdfFromJpeg(jpegBytes, canvas.width, canvas.height);

    const url = URL.createObjectURL(pdfBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `IceBill-${bill.billNumber}.pdf`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  window.IceBill.pdfReceipt = {
    downloadReceiptPdf,
  };
})();
