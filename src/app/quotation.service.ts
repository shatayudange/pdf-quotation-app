import { Injectable } from '@angular/core';
import pdfMake from 'pdfmake/build/pdfmake';
import * as pdfFonts from 'pdfmake/build/vfs_fonts';
import type { TDocumentDefinitions } from 'pdfmake/interfaces';

// pdfmake ships its fonts as a vfs object; wiring differs slightly by version,
// so this covers both shapes safely.
(pdfMake as any).vfs =
  (pdfFonts as any).vfs ?? (pdfFonts as any).pdfMake?.vfs ?? (pdfFonts as any).default?.vfs;

export interface QuotationItem {
  code: string;
  description: string;
  quantity: number;
  unitPrice: number;
  taxes?: string;
}

export interface QuotationValues {
  quotationNo: string;
  clientName: string;
  quotationDate: string;
  expirationDate: string;
  items: QuotationItem[];
}

const BRAND_BLUE = '#8fa6cc';
const TEXT_GREY = '#4a4a4a';
const LIGHT_ROW = '#f4f6fa';

// Path to the cover page image in assets (served at runtime by Angular).
const COVER_IMAGE_PATH = 'assets/templates/cover-page.png';

@Injectable({
  providedIn: 'root'
})
export class QuotationService {

  // Loads the cover image and converts it to a base64 data URL, since
  // pdfmake needs images as data URLs / base64, not plain file paths.
  private async loadCoverImageDataUrl(): Promise<string> {
    const response = await fetch(COVER_IMAGE_PATH);
    const blob = await response.blob();
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  }

  async generateQuotation(values: QuotationValues): Promise<void> {
    const coverImageDataUrl = await this.loadCoverImageDataUrl();

    const untaxedAmount = values.items.reduce((sum, i) => sum + i.quantity * i.unitPrice, 0);
    const total = untaxedAmount; // extend here if you add tax calculation later

    const tableBody: any[] = [
      [
        { text: 'Description', style: 'tableHeader' },
        { text: 'Quantity', style: 'tableHeader', alignment: 'right' },
        { text: 'Unit Price', style: 'tableHeader', alignment: 'right' },
        { text: 'Taxes', style: 'tableHeader', alignment: 'right' },
        { text: 'Amount', style: 'tableHeader', alignment: 'right' }
      ],
      ...values.items.map((item) => {
        const quantity = Number(item.quantity || 0);
        const unitPrice = Number(item.unitPrice || 0);
        const descriptionText = item.description?.trim() ? item.description : '—';
        const codeText = item.code?.trim();
        const displayDescription = codeText ? `[${codeText}] ${descriptionText}` : descriptionText;

        return [
          { text: displayDescription, style: 'tableCell' },
          { text: `${quantity.toFixed(2)} Units`, style: 'tableCell', alignment: 'right' },
          { text: unitPrice.toFixed(2), style: 'tableCell', alignment: 'right' },
          { text: item.taxes ?? '', style: 'tableCell', alignment: 'right' },
          { text: `₹ ${(quantity * unitPrice).toFixed(2)}`, style: 'tableCell', alignment: 'right' }
        ];
      })
    ];

    const docDefinition: TDocumentDefinitions = {
      pageSize: 'A4',
      pageMargins: [40, 100, 40, 60],

      header: (currentPage: number) => {
        if (currentPage === 1) return undefined;
        return {
          margin: [40, 30, 40, 0],
          columns: [
            {
              width: '*',
              text: 'The Soul Strings',
              fontSize: 16,
              bold: true,
              color: BRAND_BLUE
            },
            {
              width: 'auto',
              stack: [
                { text: '+91 9284827315 | 0253-4036910', alignment: 'right', fontSize: 9, color: TEXT_GREY },
                { text: 'soulstrings30@gmail.com', alignment: 'right', fontSize: 9, color: TEXT_GREY, margin: [0, 2, 0, 0] }
              ]
            }
          ]
        };
      },

      footer: (currentPage: number, pageCount: number) => {
        if (currentPage === 1) return undefined;
        return {
          margin: [40, 10, 40, 0],
          stack: [
            {
              columns: [
                { text: 'WE DO NOT COVER GRIHAPRAVESH COVERAGE IN OUR SERVICES', fontSize: 8, color: TEXT_GREY },
                { text: `Page ${currentPage} / ${pageCount}`, alignment: 'right', fontSize: 8, color: TEXT_GREY }
              ]
            },
            { text: 'Flat No 8, Shaligram Apartment, Gangapur Road, Nashik - 422005', fontSize: 8, color: TEXT_GREY, margin: [0, 4, 0, 0] }
          ]
        };
      },

      content: [
        {
          image: coverImageDataUrl,
          width: 595.28,
          height: 841.89,
          absolutePosition: { x: 0, y: 0 }
        },
        { text: '', pageBreak: 'after' },

        {
          columns: [
            { width: '*', text: '' },
            {
              width: 'auto',
              stack: [
                { text: 'Quotation #', fontSize: 20, color: BRAND_BLUE, alignment: 'right' },
                { text: values.quotationNo, fontSize: 20, color: BRAND_BLUE, alignment: 'right', bold: true }
              ]
            }
          ],
          margin: [0, 0, 0, 20]
        },
        {
          columns: [
            {
              width: '*',
              stack: [
                { text: values.clientName, bold: true, fontSize: 11 }
              ]
            }
          ]
        },
        {
          columns: [
            {
              width: '*',
              stack: [
                { text: 'Quotation Date', color: BRAND_BLUE, bold: true, fontSize: 10, margin: [0, 15, 0, 2] },
                { text: values.quotationDate, fontSize: 10 }
              ]
            },
            {
              width: '*',
              stack: [
                { text: 'Expiration', color: BRAND_BLUE, bold: true, fontSize: 10, margin: [0, 15, 0, 2] },
                { text: values.expirationDate, fontSize: 10 }
              ]
            }
          ]
        },
        {
          margin: [0, 20, 0, 0],
          table: {
            headerRows: 1,
            widths: ['*', 'auto', 'auto', 'auto', 'auto'],
            body: tableBody
          },
          layout: {
            hLineWidth: (i: number) => (i === 1 ? 1 : 0.5),
            vLineWidth: () => 0,
            hLineColor: () => '#dddddd',
            fillColor: (rowIndex: number) => (rowIndex === 0 ? null : (rowIndex % 2 === 0 ? LIGHT_ROW : null))
          }
        },
        {
          margin: [0, 10, 0, 0],
          columns: [
            { width: '*', text: '' },
            {
              width: 200,
              table: {
                widths: ['*', 'auto'],
                body: [
                  [
                    { text: 'Untaxed Amount', fontSize: 10, color: TEXT_GREY },
                    { text: `\u20B9 ${untaxedAmount.toFixed(2)}`, fontSize: 10, alignment: 'right' }
                  ],
                  [
                    { text: 'Total', fontSize: 11, bold: true, color: BRAND_BLUE },
                    { text: `\u20B9 ${total.toFixed(2)}`, fontSize: 11, bold: true, alignment: 'right' }
                  ]
                ]
              },
              layout: 'noBorders'
            }
          ]
        },
        {
          margin: [0, 25, 0, 0],
          ul: [
            'Payment Structure: 80% Upfront, 20% Upon Completion',
            'Event dates will be finalized once the upfront payment is received.',
            'In case of cancellation after the booking, the upfront payment will be non-refundable.',
            'All travel and accommodation expenses will be the responsibility of the client.'
          ],
          fontSize: 9,
          color: TEXT_GREY
        }
      ],
      styles: {
        tableHeader: { fontSize: 9, bold: true, color: BRAND_BLUE, margin: [0, 4, 0, 4] },
        tableCell: { fontSize: 9, margin: [0, 4, 0, 4] }
      },
      defaultStyle: {
        color: TEXT_GREY
      }
    };

    pdfMake.createPdf(docDefinition).download(`quotation-${values.quotationNo}.pdf`);
  }
}
