import { jsPDF } from 'jspdf';
import type { DesignResponse } from '../types';

async function svgToPngDataUrl(svgElement: SVGSVGElement, scale = 2): Promise<string> {
  const clone = svgElement.cloneNode(true) as SVGSVGElement;
  const vb = svgElement.viewBox.baseVal;
  const width = vb && vb.width ? vb.width : svgElement.clientWidth || 800;
  const height = vb && vb.height ? vb.height : svgElement.clientHeight || 600;

  clone.setAttribute('width', String(width));
  clone.setAttribute('height', String(height));

  const serializer = new XMLSerializer();
  const svgString = serializer.serializeToString(clone);
  const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(svgBlob);

  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = width * scale;
      canvas.height = height * scale;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        URL.revokeObjectURL(url);
        reject(new Error('Canvas context unavailable'));
        return;
      }
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.scale(scale, scale);
      ctx.drawImage(img, 0, 0, width, height);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL('image/png'));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Failed to render SVG to PNG'));
    };
    img.src = url;
  });
}

export async function downloadSvgAsPng(
  svgElement: SVGSVGElement,
  filename: string
): Promise<void> {
  const dataUrl = await svgToPngDataUrl(svgElement, 2.5);
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export async function downloadDesignPdf(
  design: DesignResponse,
  svgElement: SVGSVGElement | null
): Promise<void> {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  let y = 16;

  // Header Banner
  doc.setFillColor(15, 23, 42);
  doc.rect(0, 0, pageWidth, 28, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text('AI HOME ARCHITECT', 14, 12);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(`Architectural Concept & Floor Plan Report  |  ${design.style}`, 14, 20);

  y = 38;
  doc.setTextColor(30, 41, 59);
  doc.setFontSize(15);
  doc.setFont('helvetica', 'bold');
  doc.text(design.project_name, 14, y);
  y += 7;

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);
  const metaLine = `Plot: ${design.plot_dimensions.width} ft x ${design.plot_dimensions.length} ft (${design.plot_dimensions.area_sqft} sq ft)   |   Floors: ${design.floors.length}   |   Built Area: ${design.area_utilization.total_built_area} sq ft (${design.area_utilization.utilization_percentage}% ground coverage)`;
  doc.text(metaLine, 14, y);
  y += 8;

  // Embedded Floor Plan Image
  if (svgElement) {
    try {
      const pngData = await svgToPngDataUrl(svgElement, 2);
      const vb = svgElement.viewBox.baseVal;
      const aspect = vb && vb.width && vb.height ? vb.height / vb.width : 0.75;
      const imgW = 140;
      const imgH = Math.min(105, imgW * aspect);
      const xOffset = (pageWidth - imgW) / 2;
      doc.setDrawColor(226, 232, 240);
      doc.rect(xOffset - 1, y - 1, imgW + 2, imgH + 2);
      doc.addImage(pngData, 'PNG', xOffset, y, imgW, imgH);
      y += imgH + 10;
    } catch {
      // Continue without image if rendering fails
    }
  }

  // Architectural Explanation
  doc.setTextColor(15, 23, 42);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text('Architectural Concept', 14, y);
  y += 5;
  doc.setFontSize(9.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(51, 65, 85);
  const expLines = doc.splitTextToSize(design.architectural_explanation, pageWidth - 28);
  doc.text(expLines, 14, y);
  y += expLines.length * 4.5 + 6;

  // Room Schedule
  if (y > 235) {
    doc.addPage();
    y = 18;
  }
  doc.setTextColor(15, 23, 42);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text('Room Dimensions Schedule', 14, y);
  y += 6;

  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  doc.setFillColor(241, 245, 249);
  doc.rect(14, y - 4, pageWidth - 28, 6.5, 'F');
  doc.text('Floor', 16, y);
  doc.text('Room Name', 44, y);
  doc.text('Type', 108, y);
  doc.text('Dimensions (ft)', 138, y);
  doc.text('Area (sq ft)', 174, y);
  y += 6;

  doc.setFont('helvetica', 'normal');
  for (const fl of design.floors) {
    for (const r of fl.rooms) {
      if (y > 275) {
        doc.addPage();
        y = 18;
      }
      doc.setTextColor(51, 65, 85);
      doc.text(fl.label, 16, y);
      doc.text(r.name.slice(0, 30), 44, y);
      doc.text(r.type, 108, y);
      doc.text(`${r.width} x ${r.length}`, 138, y);
      doc.text(`${r.area}`, 174, y);
      y += 5.5;
    }
  }

  y += 5;
  if (y > 250) {
    doc.addPage();
    y = 18;
  }
  doc.setTextColor(15, 23, 42);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text('Design Recommendations', 14, y);
  y += 5.5;
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(51, 65, 85);
  for (const rec of design.design_recommendations) {
    const recLines = doc.splitTextToSize(`• ${rec}`, pageWidth - 30);
    if (y + recLines.length * 4.5 > 280) {
      doc.addPage();
      y = 18;
    }
    doc.text(recLines, 16, y);
    y += recLines.length * 4.5 + 1.5;
  }

  const safeName = design.project_name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  doc.save(`${safeName}-floor-plan.pdf`);
}
