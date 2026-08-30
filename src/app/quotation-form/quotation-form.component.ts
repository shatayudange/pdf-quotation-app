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
  isGenerating = false;

  constructor(private fb: FormBuilder, private quotationService: QuotationService) {
    const today = new Date().toISOString().substring(0, 10);

    this.form = this.fb.group({
      serialNo: ['', Validators.required],
      quotationDate: [today, Validators.required],
      reference: ['Wedding Photography', Validators.required],
      clientTitle: ['Mr.', Validators.required],
      clientName: ['', Validators.required],
      teamSizeLine: ['Team Size 7: Traditional Photographer 1, Traditional Videographer 1, Candid Photographer 2, Cinematographer 1, Editor 1, Assistant 1'],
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
      quantity: [1, [Validators.min(0)]],
      details: [''],
      amount: [0, [Validators.min(0)]]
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

  // When a user picks a service from the dropdown, prefill the description.
  // Selecting the empty option clears it so the user can enter their own.
  onServiceSelected(index: number, code: string): void {
    const group = this.items.at(index) as FormGroup;

    if (!code) {
      group.patchValue({ description: '' });
      return;
    }

    const service = this.serviceCatalog.find(s => s.code === code);
    if (!service) return;

    group.patchValue({
      description: service.label
    });
  }

  get grandTotal(): number {
    return this.items.controls.reduce((sum, group) => {
      return sum + (Number(group.get('amount')?.value) || 0);
    }, 0);
  }

  async downloadQuotation(): Promise<void> {
    const requiredFields = ['serialNo', 'quotationDate', 'reference', 'clientTitle', 'clientName'] as const;
    const hasRequiredFields = requiredFields.every((field) => {
      const control = this.form.get(field);
      return !!control?.value?.toString().trim();
    });

    if (!hasRequiredFields) {
      requiredFields.forEach((field) => this.form.get(field)?.markAsTouched());
      return;
    }

    const raw = this.form.value;
    this.isGenerating = true;

    try {
      await this.quotationService.generateQuotation({
        serialNo: raw.serialNo,
        quotationDate: raw.quotationDate,
        reference: raw.reference,
        clientTitle: raw.clientTitle,
        clientName: raw.clientName,
        teamSizeLine: raw.teamSizeLine,
        items: raw.items.map((i: any) => ({
          code: i.code,
          description: i.description,
          quantity: Number(i.quantity) || 0,
          details: i.details,
          amount: Number(i.amount) || 0
        }))
      });
    } finally {
      this.isGenerating = false;
    }
  }
}
