import { ComponentFixture, TestBed } from '@angular/core/testing';
import { QuotationFormComponent } from './quotation-form.component';
import { QuotationService } from '../quotation.service';

declare const describe: any;
declare const beforeEach: any;
declare const it: any;
declare const expect: any;
declare const jasmine: any;

describe('QuotationFormComponent', () => {
  let component: QuotationFormComponent;
  let fixture: ComponentFixture<QuotationFormComponent>;
  let quotationService: any;

  beforeEach(async () => {
    const quotationServiceSpy = jasmine.createSpyObj('QuotationService', ['generateQuotation']);

    await TestBed.configureTestingModule({
      imports: [QuotationFormComponent],
      providers: [{ provide: QuotationService, useValue: quotationServiceSpy }]
    }).compileComponents();

    fixture = TestBed.createComponent(QuotationFormComponent);
    component = fixture.componentInstance;
    quotationService = TestBed.inject(QuotationService);
  });

  it('should allow download even when the item values are empty', async () => {
    component.form.patchValue({
      quotationNo: 'Q-001',
      clientName: 'Test Client',
      quotationDate: '2026-08-02',
      expirationDate: '2026-08-10'
    });

    component.items.at(0).patchValue({
      code: '',
      description: '',
      quantity: 1,
      unitPrice: 0,
      taxes: ''
    });

    await component.downloadQuotation();

    expect(quotationService.generateQuotation).toHaveBeenCalled();
  });
});
