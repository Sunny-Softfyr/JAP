/**
 * Shared A4 portrait PDF generator for Application Slip containers.
 * Clones the target element into an off-screen A4-proportioned (794px) wrapper
 * so mobile viewports never produce narrow captures, and paginates tall slips
 * across multiple A4 pages at full printable width without shrinking horizontally.
 */
export async function generateApplicationSlipPdf({
  container,
  filename,
  scale = 2,
  marginMm = 10,
  captureWidthPx = 794,
  imageQuality = 0.95,
}) {
  if (!container || !window.html2canvas || !window.jspdf) {
    throw new Error("PDF libraries not loaded. Please wait and try again.");
  }

  const wrapper = document.createElement("div");
  wrapper.style.position = "fixed";
  wrapper.style.left = "-10000px";
  wrapper.style.top = "0";
  wrapper.style.width = `${captureWidthPx}px`;
  wrapper.style.maxWidth = `${captureWidthPx}px`;
  wrapper.style.background = "#ffffff";
  wrapper.style.overflow = "visible";
  wrapper.style.zIndex = "-1";
  wrapper.style.pointerEvents = "none";

  const clone = container.cloneNode(true);
  clone.style.position = "static";
  clone.style.left = "0";
  clone.style.top = "0";
  clone.style.width = `${captureWidthPx}px`;
  clone.style.maxWidth = `${captureWidthPx}px`;
  clone.style.minWidth = `${captureWidthPx}px`;
  clone.style.margin = "0";
  clone.style.overflow = "visible";
  clone.style.maxHeight = "none";
  clone.style.height = "auto";
  clone.style.boxSizing = "border-box";

  wrapper.appendChild(clone);
  document.body.appendChild(wrapper);

  try {
    if (document.fonts && document.fonts.ready) {
      await document.fonts.ready.catch(() => {});
    }

    const images = Array.from(clone.querySelectorAll("img"));
    await Promise.all(
      images.map((img) => {
        if (img.complete && img.naturalWidth > 0 && img.naturalHeight > 0) {
          return Promise.resolve();
        }
        return new Promise((resolve) => {
          const timeout = setTimeout(resolve, 5000);
          img.onload = () => {
            clearTimeout(timeout);
            resolve();
          };
          img.onerror = () => {
            clearTimeout(timeout);
            resolve();
          };
        });
      })
    );

    await new Promise((resolve) => setTimeout(resolve, 150));

    const fullHeight = Math.max(
      clone.scrollHeight,
      clone.offsetHeight,
      clone.clientHeight
    );

    // Measure atomic blocks (table rows & marked keep-together sections) in CSS px
    const cloneRect = clone.getBoundingClientRect();
    const atomicBlocks = Array.from(
      clone.querySelectorAll("tr, [data-pdf-keep]")
    )
      .map((el) => {
        const rect = el.getBoundingClientRect();
        return {
          top: Math.max(0, rect.top - cloneRect.top),
          bottom: Math.max(0, rect.bottom - cloneRect.top),
        };
      })
      .filter((b) => b.bottom > b.top);

    const canvas = await window.html2canvas(clone, {
      scale,
      useCORS: false,
      logging: false,
      backgroundColor: "#ffffff",
      allowTaint: false,
      width: captureWidthPx,
      height: fullHeight,
      windowWidth: captureWidthPx,
      windowHeight: fullHeight,
      scrollX: 0,
      scrollY: 0,
      removeContainer: false,
      imageTimeout: 15000,
    });

    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF({
      unit: "mm",
      format: "a4",
      orientation: "portrait",
    });

    const pdfWidth = pdf.internal.pageSize.getWidth(); // 210mm
    const pdfHeight = pdf.internal.pageSize.getHeight(); // 297mm
    const imgWidth = pdfWidth - 2 * marginMm;
    const printableHeightMm = pdfHeight - 2 * marginMm;
    const totalImgHeightMm = (canvas.height * imgWidth) / canvas.width;

    if (totalImgHeightMm <= printableHeightMm) {
      const imgData = canvas.toDataURL("image/png", imageQuality);
      pdf.addImage(
        imgData,
        "PNG",
        marginMm,
        marginMm,
        imgWidth,
        totalImgHeightMm
      );
    } else {
      const canvasPxPerMm = canvas.width / imgWidth;
      const maxSlicePx = Math.floor(printableHeightMm * canvasPxPerMm);
      const cssToCanvas = canvas.height / fullHeight;
      const canvasBlocks = atomicBlocks.map((b) => ({
        top: Math.floor(b.top * cssToCanvas),
        bottom: Math.ceil(b.bottom * cssToCanvas),
      }));

      let yOffset = 0;
      let page = 0;

      while (yOffset < canvas.height) {
        if (page > 0) pdf.addPage();

        let cutY = Math.min(yOffset + maxSlicePx, canvas.height);

        // If not at the end, avoid slicing through an atomic block
        if (cutY < canvas.height) {
          let adjustedCutY = cutY;
          for (const block of canvasBlocks) {
            if (
              block.top > yOffset + 8 &&
              block.top < adjustedCutY &&
              block.bottom > adjustedCutY &&
              block.bottom - block.top < maxSlicePx * 0.85
            ) {
              adjustedCutY = Math.min(adjustedCutY, block.top - 2);
            }
          }
          if (adjustedCutY > yOffset + 20) {
            cutY = adjustedCutY;
          }
        }

        const sliceHeightPx = Math.max(1, cutY - yOffset);
        const sliceCanvas = document.createElement("canvas");
        sliceCanvas.width = canvas.width;
        sliceCanvas.height = sliceHeightPx;

        const ctx = sliceCanvas.getContext("2d");
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, sliceCanvas.width, sliceCanvas.height);
        ctx.drawImage(
          canvas,
          0,
          yOffset,
          canvas.width,
          sliceHeightPx,
          0,
          0,
          canvas.width,
          sliceHeightPx
        );

        const sliceHeightMm = (sliceHeightPx * imgWidth) / canvas.width;
        pdf.addImage(
          sliceCanvas.toDataURL("image/png", imageQuality),
          "PNG",
          marginMm,
          marginMm,
          imgWidth,
          sliceHeightMm
        );

        yOffset = cutY;
        page += 1;
      }
    }

    pdf.save(filename);
    return { pageCount: pdf.internal.getNumberOfPages() };
  } finally {
    if (wrapper.parentNode) {
      wrapper.parentNode.removeChild(wrapper);
    }
  }
}
