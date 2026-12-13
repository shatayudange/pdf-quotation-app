import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { QuotationService } from '../quotation.service';
import { parseQuickText } from './quick-text-parser';
import { createSectionsGroup } from '../quotation-sections';
import { TemplateOptionsComponent } from '../template-options/template-options.component';

export const DEFAULT_QUICK_TEMPLATE = `Traditional Photography 1
Candid Photography 1
Cinematic Video 1
Traditional Video 1
Cinematic Reel 1
Teaser 1
Reel 1
Album 1
Total 40000`;

// Same default as the Standard form, so both modes print the same team line unless edited.
const DEFAULT_TEAM_SIZE_LINE =
  'Team Size 7: Traditional Photographer 1, Traditional Videographer 1, Candid Photographer 2, Cinematographer 1, Editor 1, Assistant 1';

@Component({
  selector: 'app-quick-quotation',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, TemplateOptionsComponent],
  templateUrl: './quick-quotation.component.html',
  styleUrl: './quick-quotation.component.css'
})
export class QuickQuotationComponent {
  form: FormGroup;
  errors: string[] = [];
  isGenerating = false;

  constructor(private fb: FormBuilder, private quotationService: QuotationService) {
    // Local date (not UTC) so the default is correct early in the morning in India.
    const now = new Date();
    const today = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().substring(0, 10);

    this.form = this.fb.group({
      serialNo: [''],
      quotationDate: [today],
      reference: ['Wedding Photography'],
      clientTitle: ['Mr.'],
      clientName: [''],
      teamSizeLine: [DEFAULT_TEAM_SIZE_LINE],
      quickText: [DEFAULT_QUICK_TEMPLATE],
      sections: createSectionsGroup(this.fb)
    });
  }

  get sectionsGroup(): FormGroup {
    return this.form.get('sections') as FormGroup;
  }

  resetTemplate(): void {
    this.form.patchValue({ quickText: DEFAULT_QUICK_TEMPLATE });
    this.errors = [];
  }

  async generate(): Promise<void> {
    const raw = this.form.value;
    const parsed = parseQuickText(raw.quickText ?? '');

    this.errors = parsed.errors;
    if (parsed.errors.length > 0 || parsed.total === null) {
      return;
    }

    this.isGenerating = true;
    try {
      // Same data structure the Standard form sends to the PDF generator.
      await this.quotationService.generateQuotation({
        serialNo: raw.serialNo ?? '',
        quotationDate: raw.quotationDate ?? '',
        reference: raw.reference ?? '',
        clientTitle: raw.clientTitle ?? '',
        clientName: raw.clientName ?? '',
        teamSizeLine: raw.teamSizeLine ?? '',
        sections: raw.sections,
        items: parsed.items,
        totalOverride: parsed.total
      });
    } catch (err) {
      console.error(err);
      this.errors = ['Something went wrong while creating the PDF. Please try again.'];
    } finally {
      this.isGenerating = false;
    }
  }
}
