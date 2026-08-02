import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, FormArray, Validators, ReactiveFormsModule } from '@angular/forms';
import { QuotationService } from '../quotation.service';
import { SERVICE_CATALOG, ServiceOption } from '../services.data';

@Component({
  selector: 'app-quotation-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './quotation-form.component.html',
  styleUrl: './quotation-form.component.css'
})
export class QuotationFormComponent {
  serviceCatalog: ServiceOption[] = SERVICE_CATALOG;

  form: FormGroup;

  constructor(private fb: FormBuilder, private quotationService: QuotationService) {
    const today = new Date().toISOString().substring(0, 10);

    this.form = this.fb.group({
      quotationNo: ['', Validators.required],
      clientName: ['', Validators.required],
      quotationDate: [today, Validators.required],
      expirationDate: ['', Validators.required],
      items: this.fb.array([this.createItemGroup()])
    });
  }

  get items(): FormArray {
    return this.form.get('items') as FormArray;
  }

  createItemGroup(): FormGroup {
    return this.fb.group({
      code: [''],
      description: [''],
      quantity: [1, [Validators.min(0.01)]],
      unitPrice: [0, [Validators.min(0)]],
      taxes: ['']
    });
  }

  addItem(): void {
    this.items.push(this.createItemGroup());
  }

  removeItem(index: number): void {
    if (this.items.length > 1) {
      this.items.removeAt(index);
    }
  }

  // When a user picks a service from the dropdown, prefill description + default price.
  // Selecting the empty option clears the prefilled values so the user can enter their own.
  onServiceSelected(index: number, code: string): void {
    const group = this.items.at(index) as FormGroup;

    if (!code) {
      group.patchValue({ description: '', unitPrice: 0 });
      return;
    }

    const service = this.serviceCatalog.find(s => s.code === code);
    if (!service) return;

    group.patchValue({
      description: service.label,
      unitPrice: service.defaultUnitPrice
    });
  }

  rowAmount(index: number): number {
    const group = this.items.at(index) as FormGroup;
    const qty = Number(group.get('quantity')?.value) || 0;
    const price = Number(group.get('unitPrice')?.value) || 0;
    return qty * price;
  }

  get untaxedTotal(): number {
    return this.items.controls.reduce((sum, group) => {
      const qty = Number(group.get('quantity')?.value) || 0;
      const price = Number(group.get('unitPrice')?.value) || 0;
      return sum + qty * price;
    }, 0);
  }

  isGenerating = false;

  async downloadQuotation(): Promise<void> {
    const basicFields = ['quotationNo', 'clientName', 'quotationDate', 'expirationDate'] as const;
    const hasBasicFields = basicFields.every((field) => {
      const control = this.form.get(field);
      return !!control?.value?.toString().trim();
    });

    if (!hasBasicFields) {
      basicFields.forEach((field) => this.form.get(field)?.markAsTouched());
      return;
    }

    const raw = this.form.value;
    this.isGenerating = true;

    try {
      await this.quotationService.generateQuotation({
        quotationNo: raw.quotationNo,
        clientName: raw.clientName,
        quotationDate: raw.quotationDate,
        expirationDate: raw.expirationDate,
        items: raw.items.map((i: any) => ({
          code: i.code,
          description: i.description,
          quantity: Number(i.quantity),
          unitPrice: Number(i.unitPrice),
          taxes: i.taxes
        }))
      });
    } finally {
      this.isGenerating = false;
    }
  }
}