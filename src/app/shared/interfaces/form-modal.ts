export interface SelectFieldOption {
    value: string;
    label: string;
}

export interface FormField {
    key: string;
    label: string;
    type: 'text' | 'textarea' | 'select';
    required?: boolean;
    disabled?: boolean;
    placeholder?: string;
    options?: SelectFieldOption[];
}