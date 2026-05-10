'use client';

import type { StageElement, ShowInfo, InputChannel, StageSettings, MusicianGroup, Logistics, Contact } from './types';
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
}

const lightThemeColors: ColorPalette = {
    primaryColor: '#2563EB', // blue-600
    foregroundColor: '#111827', // gray-900
    primaryForegroundColor: '#FFFFFF',
    backgroundColor: '#FFFFFF',
};

const darkThemeColors: ColorPalette = {
    primaryColor: '#3B82F6', // blue-500
    foregroundColor: '#F9FAFB', // gray-50
    primaryForegroundColor: '#FFFFFF',
    backgroundColor: '#0B0E14',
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

  const addPageBackground = () => {
    doc.setFillColor(colors.backgroundColor);
    doc.rect(0, 0, pageWidth, pageHeight, 'F');
  };

  addPageBackground();
  let yPos = margin;

  const checkNewPage = (neededHeight: number) => {
    if (yPos + neededHeight > pageHeight - margin) {
        doc.addPage();
        addPageBackground();
        yPos = margin;
        return true;
    }
    return false;
  };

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

  // Iterate through sections in the order they appear in the UI
  for (const sectionId of orderedSections) {
    // Only export if selected in the PDF dialog
    if (!sections.includes(sectionId)) continue;

    switch (sectionId) {
      case 'show-info':
        // Band Logo with aspect ratio preservation
        if (showInfo.logoUrl) {
          try {
            const imgProps = doc.getImageProperties(showInfo.logoUrl);
            const maxWidth = 120;
            const logoHeight = (imgProps.height * maxWidth) / imgProps.width;
            
            doc.addImage(showInfo.logoUrl, 'PNG', margin, yPos, maxWidth, logoHeight);
            yPos += logoHeight + 20;
          } catch (e) {
            console.error("Logo PDF Error:", e);
            yPos += 20;
          }
        }

        doc.setFontSize(24);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(colors.primaryColor);
        doc.text(showInfo.artistName || 'Nuovo Rider', margin, yPos + 20);
        yPos += 45;

        doc.setFontSize(12);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(colors.foregroundColor);

        doc.text(`Location: ${showInfo.location || 'N/D'}`, margin, yPos);
        if(validShowDate) {
            doc.text(`Data: ${format(validShowDate, 'PPP')}`, pageWidth - margin, yPos, { align: 'right' });
        }
        yPos += 20;
        
        doc.setDrawColor(colors.primaryColor);
        doc.setLineWidth(1);
        doc.line(margin, yPos, pageWidth - margin, yPos);
        yPos += 30;

        // Contacts Table (part of show-info)
        if (showInfo.contacts && showInfo.contacts.length > 0) {
          checkNewPage(100);
          doc.setFontSize(14);
          doc.setFont('helvetica', 'bold');
          doc.setTextColor(colors.primaryColor);
          doc.text('Contatti Staff', margin, yPos);
          yPos += 15;

          autoTable(doc, {
            startY: yPos,
            head: [['Ruolo', 'Nome', 'Telefono', 'Email']],
            body: showInfo.contacts.map(c => [c.role, c.name, c.phone, c.email]),
            theme: 'grid',
            headStyles: { fillColor: colors.primaryColor, textColor: colors.primaryForegroundColor, fontStyle: 'bold' },
            styles: { fillColor: colors.backgroundColor, textColor: colors.foregroundColor, lineColor: colors.primaryColor },
            margin: { left: margin, right: margin },
          });
          yPos = (doc as any).lastAutoTable.finalY + 30;
        }
        break;

      case 'musicians':
        if (musicianGroups.length > 0) {
          checkNewPage(100);
          doc.setFontSize(16);
          doc.setFont('helvetica', 'bold');
          doc.setTextColor(colors.primaryColor);
          doc.text('Musicisti', margin, yPos);
          yPos += 15;

          const getIemName = (mixId: number | null): string => {
              if (mixId === null) return 'N/A';
              const mix = showInfo.iemMixes.find(m => m.id === mixId);
              if (!mix) return 'N/A';
              return mix.name || `Mix ${mix.id}`;
          };

          autoTable(doc, {
              startY: yPos,
              head: [['Musicista', 'Strumento', 'IEM Mix']],
              body: musicianGroups.map(group => [
                  group.name,
                  group.instrument,
                  getIemName(group.iemMixId)
              ]),
              theme: 'grid',
              headStyles: { fillColor: colors.primaryColor, textColor: colors.primaryForegroundColor, fontStyle: 'bold' },
              styles: { fillColor: colors.backgroundColor, textColor: colors.foregroundColor, lineColor: colors.primaryColor },
              margin: { left: margin, right: margin },
          });
          yPos = (doc as any).lastAutoTable.finalY + 30;
        }
        break;

      case 'mix-config':
        const visibleMixes = (showInfo.iemMixes || []).filter(m => !m.isSlave);
        if (visibleMixes.length > 0) {
          checkNewPage(100);
          doc.setFontSize(16);
          doc.setFont('helvetica', 'bold');
          doc.setTextColor(colors.primaryColor);
          doc.text('Configurazione Mix', margin, yPos);
          yPos += 15;

          autoTable(doc, {
            startY: yPos,
            head: [['Mix ID', 'Nome', 'Tipo', 'Output', 'Patch']],
            body: visibleMixes.map(mix => {
                const idLabel = mix.type === 'stereo' ? `${mix.id}-${mix.id + 1}` : mix.id.toString();
                return [idLabel, mix.name || `Mix ${mix.id}`, mix.type === 'stereo' ? 'Stereo' : 'Mono', mix.outputType, mix.outputPatch || '']
            }),
            theme: 'grid',
            headStyles: { fillColor: colors.primaryColor, textColor: colors.primaryForegroundColor, fontStyle: 'bold' },
            styles: { fillColor: colors.backgroundColor, textColor: colors.foregroundColor, lineColor: colors.primaryColor },
            margin: { left: margin, right: margin },
          });
          yPos = (doc as any).lastAutoTable.finalY + 30;
        }
        break;

      case 'input-list':
        if (inputs.length > 0) {
          checkNewPage(120);
          doc.setFontSize(16);
          doc.setFont('helvetica', 'bold');
          doc.setTextColor(colors.primaryColor);
          doc.text('Input List', margin, yPos);
          yPos += 15;

          const masterMixes = (showInfo.iemMixes || []).filter(m => !m.isSlave);
          const iemMixHeaders = masterMixes.map(m => `M${m.id}`);

          autoTable(doc, {
            startY: yPos,
            head: [['Ch', 'Input', 'Mic', '48V', 'Patch', 'Note', 'Stand', ...iemMixHeaders]],
            body: inputs.map(i => [
              i.type === 'stereo' ? `${i.channel}-${i.channel + 1}` : i.channel.toString(),
              i.name,
              i.mic,
              i.phantom_48v ? 'X' : '',
              i.patch || '',
              i.inputNote || '',
              i.standType || '',
              ...masterMixes.map(mix => (i.iemRouting || []).includes(mix.id) ? 'X' : '')
            ]),
            theme: 'grid',
            headStyles: { fillColor: colors.primaryColor, textColor: colors.primaryForegroundColor, fontStyle: 'bold', fontSize: 7 },
            styles: { fillColor: colors.backgroundColor, textColor: colors.foregroundColor, lineColor: colors.primaryColor, fontSize: 7 },
            columnStyles: {
              0: { cellWidth: 25, halign: 'center' },
              3: { cellWidth: 20, halign: 'center' },
              ...masterMixes.reduce((acc, _, idx) => ({ ...acc, [7+idx]: { cellWidth: 18, halign: 'center' }}), {})
            },
            margin: { left: margin, right: margin },
          });
          
          yPos = (doc as any).lastAutoTable.finalY + 30;
        }
        break;

      case 'logistics':
        const hasTravels = (logistics.travels?.length || 0) > 0;
        const hasHotels = (logistics.hotels?.length || 0) > 0;
        const hasRehearsals = (logistics.rehearsals?.length || 0) > 0;

        if (hasTravels || hasHotels || hasRehearsals) {
          checkNewPage(100);
          doc.setFontSize(16);
          doc.setFont('helvetica', 'bold');
          doc.setTextColor(colors.primaryColor);
          doc.text('Logistica', margin, yPos);
          yPos += 15;

          if (hasTravels) {
            autoTable(doc, {
                startY: yPos,
                head: [['VIAGGI - Tipo', 'Da', 'A', 'Partenza', 'Arrivo', 'Partecipanti']],
                body: logistics.travels.map(t => [t.type, t.from, t.to, t.departure, t.arrival, getAssociatedParticipantNames(t.musicianIds)]),
                theme: 'grid', 
                headStyles: { fillColor: colors.primaryColor, textColor: colors.primaryForegroundColor, fontSize: 8 },
                styles: { fillColor: colors.backgroundColor, textColor: colors.foregroundColor, lineColor: colors.primaryColor, fontSize: 8 },
                margin: { left: margin, right: margin },
            });
            yPos = (doc as any).lastAutoTable.finalY + 15;
          }

          if (hasHotels) {
            checkNewPage(60);
            autoTable(doc, {
                startY: yPos,
                head: [['HOTEL - Nome', 'Indirizzo', 'Check-in', 'Check-out', 'Ospiti']],
                body: logistics.hotels.map(h => [h.name, h.address, h.checkIn, h.checkOut, getAssociatedParticipantNames(h.musicianIds)]),
                theme: 'grid', 
                headStyles: { fillColor: colors.primaryColor, textColor: colors.primaryForegroundColor, fontSize: 8 },
                styles: { fillColor: colors.backgroundColor, textColor: colors.foregroundColor, lineColor: colors.primaryColor, fontSize: 8 },
                margin: { left: margin, right: margin },
            });
            yPos = (doc as any).lastAutoTable.finalY + 15;
          }

          if (hasRehearsals) {
            checkNewPage(60);
            autoTable(doc, {
                startY: yPos,
                head: [['PROVE - Data', 'Inizio', 'Fine', 'Luogo', 'Note']],
                body: logistics.rehearsals.map(r => [r.date, r.startTime, r.endTime, r.location, r.notes]),
                theme: 'grid', 
                headStyles: { fillColor: colors.primaryColor, textColor: colors.primaryForegroundColor, fontSize: 8 },
                styles: { fillColor: colors.backgroundColor, textColor: colors.foregroundColor, lineColor: colors.primaryColor, fontSize: 8 },
                margin: { left: margin, right: margin },
            });
            yPos = (doc as any).lastAutoTable.finalY + 30;
          } else {
            yPos += 15;
          }
        }
        break;

      case 'stage-plot':
        const stagePlotElement = document.getElementById('stage-plot-render-area');
        if (stageElements.length > 0 && stagePlotElement) {
            checkNewPage(250);
            doc.setFontSize(16);
            doc.setFont('helvetica', 'bold');
            doc.setTextColor(colors.primaryColor);
            doc.text('Stage Plot', margin, yPos);
            yPos += 15;
            
            try {
                const canvas = await html2canvas(stagePlotElement, {
                  scale: 2,
                  useCORS: true,
                  logging: false,
                  backgroundColor: colors.backgroundColor,
                });
                
                const imgData = canvas.toDataURL('image/png');
                const imgWidth = canvas.width;
                const imgHeight = canvas.height;
                const aspectRatio = imgWidth / imgHeight;

                const availableWidth = pageWidth - margin * 2;
                let calculatedHeight = availableWidth / aspectRatio;
                let calculatedWidth = availableWidth;

                if (yPos + calculatedHeight > pageHeight - margin) {
                    doc.addPage();
                    addPageBackground();
                    yPos = margin + 20;
                }
                
                const xOffset = (pageWidth - calculatedWidth) / 2;
                doc.addImage(imgData, 'PNG', xOffset, yPos, calculatedWidth, calculatedHeight);
                yPos += calculatedHeight + 30;
            } catch (e) {
                console.error("Stage Plot PDF Error:", e);
            }
        }
        break;
    }
  }

  // --- Save PDF ---
  const fileName = `${(showInfo.artistName || 'Rider').replace(/\s+/g, '_')}_TechRider.pdf`;
  doc.save(fileName);
}
