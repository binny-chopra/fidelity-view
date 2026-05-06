import { Pipe, PipeTransform } from '@angular/core';

// Pure pipe — only re-runs when input value changes memo
// Used in template as: value | changeColor
@Pipe({ name: 'changeColor', standalone: true, pure: true }) //##22
export class ChangeColorPipe implements PipeTransform {
    transform(value: number | string | null | undefined): string {
        const num = parseFloat(String(value ?? 0));
        if (num > 0) return 'positive';
        if (num < 0) return 'negative';
        return 'neutral';
    }
}