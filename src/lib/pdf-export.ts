'use client';

import type { StageElement, ShowInfo, InputChannel, StageSettings, MusicianGroup, Logistics } from './types';
import { format } from 'date-fns';
import { Timestamp } from 'firebase/firestore';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import html2canvas from 'html2canvas';

type SectionId = 'show-info' | 'musicians' | 'mix-config' | 'input-list' | 'stage-plot' | 'layout-optimizer' | 'logistics';

interface ExportData {
  showInfo: ShowInfo;
  inputs: InputChannel[];
  stageElements: StageElement[];
  stageSettings: StageSettings;
  musicianGroups: MusicianGroup[];
  sections: SectionId[];
  orderedSections: SectionId[];
  theme: 'light' | 'dark';
  logistics: Logistics;
}

interface ColorPalette {
  primaryColor: string;
  foregroundColor: string;
  primaryForegroundColor: string;
  backgroundColor: string;
  accentColor: string;
  mutedColor: string;
}

const lightThemeColors: ColorPalette = {
    primaryColor: '#000000',
    foregroundColor: '#111827',
    primaryForegroundColor: '#FFFFFF',
    backgroundColor: '#FFFFFF',
    accentColor: '#2563EB',
    mutedColor: '#F3F4F6',
};

const darkThemeColors: ColorPalette = {
    primaryColor: '#FFFFFF',
    foregroundColor: '#F9FAFB',
    primaryForegroundColor: '#000000',
    backgroundColor: '#0B0E14',
    accentColor: '#3B82F6',
    mutedColor: '#1F2937',
};

export async function exportToPdf(data: ExportData) {
  const { showInfo, inputs, stageElements, musicianGroups, stageSettings, sections, orderedSections, theme, logistics } = data;
  
  const doc = new jsPDF({
    orientation: 'p',
    unit: 'pt',
    format: 'a4',
  });

  const pageHeight = doc.internal.pageSize.getHeight();
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 40;
  
  const colors = theme === 'dark' ? darkThemeColors : lightThemeColors;

  const addHeader = (pageNumber: number) => {
    doc.setFillColor(colors.primaryColor);
    doc.rect(0, 0, pageWidth, 50, 'F');
    
    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(colors.primaryForegroundColor);
    doc.text('RIDER TECH CREATOR', margin, 30);
    
    doc.setFont('helvetica', 'normal');
    doc.text(showInfo.artistName?.toUpperCase() || 'TECH RIDER', pageWidth - margin, 30, { align: 'right' });
  };

  const addFooter = (pageNumber: number, totalPages: number) => {
    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(colors.foregroundColor);
    doc.text(`Pagina ${pageNumber} di ${totalPages}`, pageWidth / 2, pageHeight - 20, { align: 'center' });
    doc.text('Generato con Rider Tech Creator', margin, pageHeight - 20);
    const now = format(new Date(), 'dd/MM/yyyy HH:mm');
    doc.text(now, pageWidth - margin, pageHeight - 20, { align: 'right' });
  };

  const addPageBackground = () => {
    doc.setFillColor(colors.backgroundColor);
    doc.rect(0, 0, pageWidth, pageHeight, 'F');
  };

  // Override addPage to automatically add background
  const originalAddPage = doc.addPage.bind(doc);
  doc.addPage = function (this: any, ...args: any[]) {
    originalAddPage(...args);
    addPageBackground();
    return this;
  } as typeof doc.addPage;

  // Helper for consistent headers
  const addSectionHeader = (title: string, y: number) => {
    if (y > pageHeight - 120) {
      doc.addPage();
      y = 80;
    }
    doc.setFontSize(18);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(colors.accentColor);
    doc.text(title.toUpperCase(), margin, y);
    doc.setDrawColor(colors.accentColor);
    doc.setLineWidth(2);
    doc.line(margin, y + 5, margin + 50, y + 5);
    return y + 30;
  };

  addPageBackground(); // Fill the first page
  let yPos = 80;

  const getValidDate = (date: ShowInfo['showDate']): Date | null => {
    if (!date) return null;
    if (date instanceof Date) return date;
    if (typeof date === 'object' && 'seconds' in date) {
      return new Timestamp((date as any).seconds, (date as any).nanoseconds).toDate();
    }
    return null;
  };
  
  const validShowDate = getValidDate(showInfo.showDate);

  const getAssociatedParticipantNames = (ids: string[] = []): string => {
    return ids
        .map(id => {
            const m = musicianGroups.find(mg => mg.id === id);
            if (m) return m.name;
            const c = showInfo.contacts?.find(cg => cg.id === id);
            if (c) return c.name;
            return null;
        })
        .filter(Boolean)
        .join(', ');
  };

  // Pre-process for totals
  const totalPagesEstimate = sections.length; // rough estimate

  for (const sectionId of orderedSections) {
    if (!sections.includes(sectionId)) continue;

    switch (sectionId) {
      case 'show-info':
        // Cover-like info
        if (showInfo.logoUrl) {
          try {
            const imgProps = doc.getImageProperties(showInfo.logoUrl);
            const maxWidth = 180;
            const logoHeight = (imgProps.height * maxWidth) / imgProps.width;
            doc.addImage(showInfo.logoUrl, 'PNG', (pageWidth - maxWidth) / 2, yPos, maxWidth, logoHeight);
            yPos += logoHeight + 40;
          } catch (e) {
            yPos += 20;
          }
        }

        doc.setFontSize(32);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(colors.primaryColor);
        doc.text(showInfo.artistName || 'Nuovo Rider', pageWidth / 2, yPos, { align: 'center' });
        yPos += 40;

        doc.setFontSize(14);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(colors.foregroundColor);
        doc.text(`${showInfo.location || 'Venue N/D'}`, pageWidth / 2, yPos, { align: 'center' });
        yPos += 20;
        
        if(validShowDate) {
            doc.text(`${format(validShowDate, 'PPP')}`, pageWidth / 2, yPos, { align: 'center' });
            yPos += 20;
        }

        yPos += 40;

        if (showInfo.contacts && showInfo.contacts.length > 0) {
          yPos = addSectionHeader('Contatti Staff', yPos);
          autoTable(doc, {
            startY: yPos,
            head: [['Ruolo', 'Nome', 'Telefono', 'Email']],
            body: showInfo.contacts.map(c => [c.role, c.name, c.phone, c.email]),
            theme: 'striped',
            headStyles: { fillColor: colors.accentColor, textColor: colors.primaryForegroundColor, fontStyle: 'bold' },
            styles: { fillColor: colors.backgroundColor, textColor: colors.foregroundColor, fontSize: 10 },
            alternateRowStyles: { fillColor: colors.mutedColor },
            margin: { left: margin, right: margin, top: 80, bottom: 60 },
          });
          yPos = (doc as any).lastAutoTable.finalY + 40;
        }
        break;

      case 'musicians':
        if (musicianGroups.length > 0) {
          yPos = addSectionHeader('Formazione', yPos);
          
          const getIemName = (mixId: number | null): string => {
              if (mixId === null) return 'N/A';
              const mix = showInfo.iemMixes.find(m => m.id === mixId);
              return mix?.name || `Mix ${mixId || ''}`;
          };

          autoTable(doc, {
              startY: yPos,
              head: [['Musicista', 'Strumento', 'IEM Mix']],
              body: musicianGroups.map(group => [group.name, group.instrument, getIemName(group.iemMixId)]),
              theme: 'striped',
              headStyles: { fillColor: colors.accentColor, textColor: colors.primaryForegroundColor, fontStyle: 'bold' },
              styles: { fillColor: colors.backgroundColor, textColor: colors.foregroundColor, fontSize: 10 },
              alternateRowStyles: { fillColor: colors.mutedColor },
              margin: { left: margin, right: margin, top: 80, bottom: 60 },
          });
          yPos = (doc as any).lastAutoTable.finalY + 40;
        }
        break;

      case 'mix-config':
        const visibleMixes = (showInfo.iemMixes || []).filter(m => !m.isSlave);
        if (visibleMixes.length > 0) {
          yPos = addSectionHeader('Monitoring', yPos);
          autoTable(doc, {
            startY: yPos,
            head: [['Mix', 'Nome', 'Tipo', 'Sistema', 'Patch']],
            body: visibleMixes.map(mix => [
                mix.type === 'stereo' ? `${mix.id}-${mix.id + 1}` : mix.id.toString(),
                mix.name || `Mix ${mix.id}`,
                mix.type.toUpperCase(),
                mix.outputType,
                mix.outputPatch || '-'
            ]),
            theme: 'striped',
            headStyles: { fillColor: colors.accentColor, textColor: colors.primaryForegroundColor, fontStyle: 'bold' },
            styles: { fillColor: colors.backgroundColor, textColor: colors.foregroundColor, fontSize: 10 },
            alternateRowStyles: { fillColor: colors.mutedColor },
            margin: { left: margin, right: margin, top: 80, bottom: 60 },
          });
          yPos = (doc as any).lastAutoTable.finalY + 40;
        }
        break;

      case 'input-list':
        if (inputs.length > 0) {
          doc.addPage(); yPos = 80;
          yPos = addSectionHeader('Input List', yPos);
          const masterMixes = (showInfo.iemMixes || []).filter(m => !m.isSlave);
          const iemMixHeaders = masterMixes.map(m => `M${m.id}`);

          autoTable(doc, {
            startY: yPos,
            head: [['Ch', 'Input', 'Mic/DI', '48V', 'Patch', 'Stand', ...iemMixHeaders]],
            body: inputs.map(i => [
              i.type === 'stereo' ? `${i.channel}-${i.channel + 1}` : i.channel.toString(),
              i.name,
              i.mic,
              i.phantom_48v ? '✓' : '',
              i.patch || '',
              i.standType || '',
              ...masterMixes.map(mix => (i.iemRouting || []).includes(mix.id) ? '✓' : '')
            ]),
            theme: 'striped',
            headStyles: { fillColor: colors.accentColor, textColor: colors.primaryForegroundColor, fontSize: 9, fontStyle: 'bold' },
            styles: { fillColor: colors.backgroundColor, textColor: colors.foregroundColor, fontSize: 9, cellPadding: 4 },
            alternateRowStyles: { fillColor: colors.mutedColor },
            columnStyles: {
              0: { cellWidth: 30, halign: 'center' },
              3: { cellWidth: 25, halign: 'center' },
            },
            margin: { left: margin, right: margin, top: 80, bottom: 60 },
          });
          yPos = (doc as any).lastAutoTable.finalY + 40;
        }
        break;

      case 'stage-plot':
        const stagePlotElement = document.getElementById('stage-plot-render-area');
        if (stagePlotElement) {
            doc.addPage(); yPos = 80;
            yPos = addSectionHeader('Stage Plot', yPos);
            try {
                const canvas = await html2canvas(stagePlotElement, {
                  scale: 3, // High scale for crisp resolution
                  useCORS: true,
                  logging: false,
                  backgroundColor: colors.backgroundColor === '#0B0E14' ? '#0B0E14' : '#FFFFFF',
                });
                
                // Using high-quality JPEG for best balance of size and quality
                const imgData = canvas.toDataURL('image/jpeg', 0.95);
                const availableWidth = pageWidth - margin * 2;
                const imgHeight = (canvas.height * availableWidth) / canvas.width;
                
                doc.addImage(imgData, 'JPEG', margin, yPos, availableWidth, imgHeight, undefined, 'FAST');
                yPos += imgHeight + 40;
            } catch (e) {
                console.error("Stage Plot PDF Error:", e);
            }
        }
        break;

      case 'logistics':
        const hasLogistics = (logistics.travels?.length || 0) > 0 || (logistics.hotels?.length || 0) > 0 || (logistics.rehearsals?.length || 0) > 0;
        if (hasLogistics) {
          yPos = addSectionHeader('Logistica', yPos);

          if (logistics.travels?.length > 0) {
            doc.setFontSize(12); doc.setFont('helvetica', 'bold');
            doc.setTextColor(colors.foregroundColor);
            doc.text('Viaggi', margin, yPos);
            yPos += 10;
            autoTable(doc, {
                startY: yPos,
                head: [['Tipo', 'Da', 'A', 'Partenza', 'Arrivo']],
                body: logistics.travels.map(t => [t.type.toUpperCase(), t.from, t.to, t.departure, t.arrival]),
                theme: 'striped',
                headStyles: { fillColor: colors.accentColor, textColor: colors.primaryForegroundColor, fontStyle: 'bold' },
                styles: { fillColor: colors.backgroundColor, textColor: colors.foregroundColor, fontSize: 10 },
                alternateRowStyles: { fillColor: colors.mutedColor },
                margin: { left: margin, right: margin, top: 80, bottom: 60 },
            });
            yPos = (doc as any).lastAutoTable.finalY + 20;
          }

          if (logistics.hotels?.length > 0) {
            if (yPos > pageHeight - 150) { doc.addPage(); yPos = 80; }
            doc.setFontSize(12); doc.setFont('helvetica', 'bold');
            doc.setTextColor(colors.foregroundColor);
            doc.text('Hotel', margin, yPos);
            yPos += 10;
            autoTable(doc, {
                startY: yPos,
                head: [['Nome', 'Indirizzo', 'Check-in', 'Check-out']],
                body: logistics.hotels.map(h => [h.name, h.address, h.checkIn, h.checkOut]),
                theme: 'striped',
                headStyles: { fillColor: colors.accentColor, textColor: colors.primaryForegroundColor, fontStyle: 'bold' },
                styles: { fillColor: colors.backgroundColor, textColor: colors.foregroundColor, fontSize: 10 },
                alternateRowStyles: { fillColor: colors.mutedColor },
                margin: { left: margin, right: margin, top: 80, bottom: 60 },
            });
            yPos = (doc as any).lastAutoTable.finalY + 20;
          }
        }
        break;
    }
  }

  // Final touches: add headers and footers to all pages
  const totalPages = (doc.internal as any).getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    addHeader(i);
    addFooter(i, totalPages);
  }

  const fileName = `${(showInfo.artistName || 'Rider').replace(/\s+/g, '_')}_TechRider.pdf`;
  doc.save(fileName);
}
