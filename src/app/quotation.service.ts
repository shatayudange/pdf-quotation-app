import { Injectable } from '@angular/core';
import pdfMake from 'pdfmake/build/pdfmake';
import * as pdfFonts from 'pdfmake/build/vfs_fonts';
import type { TDocumentDefinitions } from 'pdfmake/interfaces';
import { numberToIndianWords } from './number-to-words';

// pdfmake ships its fonts as a vfs object; wiring differs slightly by version,
// so this covers both shapes safely.
(pdfMake as any).vfs =
  (pdfFonts as any).vfs ?? (pdfFonts as any).pdfMake?.vfs ?? (pdfFonts as any).default?.vfs;

export interface QuotationItem {
  code: string;
  description: string;   // Service name (printed in the Service column)
  quantity: number;
  details?: string;       // printed in the Details column
  amount: number;         // printed in the Total column for this row
}

export interface QuotationValues {
  serialNo: string;
  quotationDate: string;
  reference: string;
  clientTitle: string;    // e.g. "Mr.", "Mrs.", "Ms."
  clientName: string;
  items: QuotationItem[];
  teamSizeLine: string;   // e.g. "Team Size 7: Traditional Photographer 1, ..."
}

const BRAND_BLUE = '#8fa6cc';
const HEADER_BLUE = '#8296bd';
const TEXT_GREY = '#5a5a5a';
const LIGHT_ROW = '#f4f6fa';

// Path to the header banner image in assets (served at runtime by Angular).
const HEADER_IMAGE_PATH = 'assets/templates/invoice-header.png';

@Injectable({
  providedIn: 'root'
})
export class QuotationService {

  // Loads an image from assets and converts it to a base64 data URL, since
  // pdfmake needs images as data URLs / base64, not plain file paths.
  private async loadImageDataUrl(path: string): Promise<string> {
    const response = await fetch(path);
    const blob = await response.blob();
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  }

  async generateQuotation(values: QuotationValues): Promise<void> {
    const headerImageDataUrl = await this.loadImageDataUrl(HEADER_IMAGE_PATH);

    const total = values.items.reduce((sum, i) => sum + Number(i.amount || 0), 0);
    const totalWords = numberToIndianWords(total);

    const tableBody: any[] = [
      [
        { text: 'Service', style: 'tableHeader' },
        { text: 'Quantity', style: 'tableHeader', alignment: 'center' },
        { text: 'Details', style: 'tableHeader', alignment: 'center' },
        { text: 'Total', style: 'tableHeader', alignment: 'right' }
      ],
      ...values.items.map((item) => ([
        { text: item.description || '—', style: 'tableCell' },
        { text: item.quantity ? String(item.quantity) : '', style: 'tableCell', alignment: 'center' },
        { text: item.details ?? '', style: 'tableCell', alignment: 'center' },
        { text: item.amount ? `\u20B9 ${item.amount.toLocaleString('en-IN')}/-` : '', style: 'tableCell', alignment: 'right' }
      ])),
      [
        { text: '', style: 'tableCell' },
        { text: 'Total', style: 'tableCell', bold: true, color: BRAND_BLUE },
        { text: '', style: 'tableCell' },
        { text: `\u20B9${total.toLocaleString('en-IN')}/-`, style: 'tableCell', bold: true, alignment: 'right', color: BRAND_BLUE }
      ]
    ];

    const docDefinition: TDocumentDefinitions = {
      pageSize: 'A4',
      pageMargins: [40, 170, 40, 60],

      // Header banner image repeats on every page.
      header: {
        image: headerImageDataUrl,
        width: 595.28,
        absolutePosition: { x: 0, y: 0 }
      },

      footer: {
        margin: [40, 10, 40, 0],
        columns: [
          { text: 'The Soul Strings', fontSize: 8, color: TEXT_GREY }
        ]
      },

      content: [
        // Proforma Invoice / Serial No / Date block, right-aligned
        {
          columns: [
            { width: '*', text: '' },
            {
              width: 'auto',
              stack: [
                { text: 'Proforma Invoice', bold: true, fontSize: 12, color: HEADER_BLUE, alignment: 'right' },
                { text: [{ text: 'Serial No: ', bold: true }, values.serialNo], fontSize: 10, color: HEADER_BLUE, alignment: 'right' },
                { text: [{ text: 'Date: ', bold: true }, values.quotationDate], fontSize: 10, color: HEADER_BLUE, alignment: 'right' }
              ]
            }
          ],
          margin: [0, 0, 0, 15]
        },

        { text: [{ text: 'Reference: ', bold: true }, values.reference], color: HEADER_BLUE, fontSize: 11, margin: [0, 0, 0, 15] },

        {
          text: [
            { text: `Dear ${values.clientTitle} ${values.clientName},\n`, bold: true },
            { text: 'Thank You for Your Enquiry with Us!', bold: true }
          ],
          color: HEADER_BLUE,
          fontSize: 11,
          margin: [0, 0, 0, 15]
        },

        {
          table: {
            headerRows: 1,
            widths: ['*', 'auto', '*', 'auto'],
            body: tableBody
          },
          layout: {
            hLineWidth: () => 0.75,
            vLineWidth: () => 0.75,
            hLineColor: () => '#c7d0e0',
            vLineColor: () => '#c7d0e0',
            fillColor: (rowIndex: number) => (rowIndex === 0 ? null : (rowIndex % 2 === 0 ? LIGHT_ROW : null))
          }
        },

        {
          text: [{ text: 'Total: ', bold: true }, `${totalWords} Only`],
          color: HEADER_BLUE,
          fontSize: 13,
          bold: true,
          margin: [0, 15, 0, 20]
        },

        {
          columns: [
            { width: 95, text: 'Payment Term', bold: true, color: TEXT_GREY, fontSize: 10 },
            {
              width: '*',
              text: ':80% Advance, Remaining payment to be done on the next day of wedding\nDates will be confirmed after advance payment.\nIf the order is cancelled after booking, Advance will not be Refunded.',
              color: TEXT_GREY,
              fontSize: 10
            }
          ],
          margin: [0, 0, 0, 12]
        },

        {
          text: [
            { text: 'Extra Expenses: ', bold: true },
            'Traveling & Accommodation will be borne by customer.'
          ],
          color: TEXT_GREY,
          fontSize: 10,
          margin: [0, 0, 0, 12]
        },

        {
          text: 'WE DO NOT COVER GRIHA PRAVESH CEREMONY IN OUR SERVICES.',
          bold: true,
          color: HEADER_BLUE,
          fontSize: 10,
          margin: [0, 0, 0, 12]
        },

        {
          text: values.teamSizeLine,
          fontSize: 9,
          color: '#333333',
          margin: [0, 0, 0, 8]
        },

        {
          text: 'All the Raw Data will be Provided.',
          fontSize: 9,
          color: '#333333'
        }
      ],

      styles: {
        tableHeader: { fontSize: 10, bold: true, color: HEADER_BLUE, margin: [4, 6, 4, 6] },
        tableCell: { fontSize: 9.5, color: HEADER_BLUE, margin: [4, 6, 4, 6] }
      },
      defaultStyle: {
        color: TEXT_GREY
      }
    };

    pdfMake.createPdf(docDefinition).download(`quotation-${values.serialNo}.pdf`);
  }
}
