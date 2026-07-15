export type ColumnType = 'text' | 'badge' | 'date' | 'custom';

export interface BadgeConfig {
    [valor: string]: { color: string; bg: string };
}

export interface TableColumn {
    key: string;
    label: string;
    type?: ColumnType;
    sortable?: boolean;
    badgeConfig?: BadgeConfig;
    prioridad?: 1 | 2 | 3; // 1 = siempre visible, 3 = primera en ocultarse
}
export interface TableAction {
    id: string;
    label: string;
    icon?: string;
    color?: string;
    visibleIf?: (row: any) => boolean;
}

export interface TableActionEvent {
    actionId: string;
    row: any;
}