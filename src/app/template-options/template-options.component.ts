import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { SECTION_OPTIONS } from '../quotation-sections';

// Reusable "Include in PDF" checklist, used by both the Standard form and Quick Text mode.
@Component({
  selector: 'app-template-options',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './template-options.component.html',
  styleUrl: './template-options.component.css'
})
export class TemplateOptionsComponent {
  @Input({ required: true }) group!: FormGroup;

  options = SECTION_OPTIONS;
}
