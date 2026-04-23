import { CanDeactivateFn } from '@angular/router';

// Interface that components implement to support CanDeactivate
export interface CanComponentDeactivate {
    hasUnsavedChanges(): boolean;
}

export const unsavedChangesGuard: CanDeactivateFn<CanComponentDeactivate> = (component) => {
    if (component.hasUnsavedChanges()) {
        return window.confirm(
            'You have unsaved notes. Are you sure you want to leave?'
        );
    }
    return true;
};