// Common UI and utility types

// Generic API response wrapper
export interface ApiResponse<T = any> {
  message?: string;
  statusCode?: string | number;
  data?: T;
}

// Data table column configuration
export interface DataTableColumn<T> {
  key: keyof T;
  label: string;
  render?: (value: any) => React.ReactNode;
}

// Modal props pattern
export interface BaseModalProps<T> {
  item: T | null;
  onClose: () => void;
  onSuccess: () => void;
}

// Toast/notification types
export interface ToastProps {
  title: string;
  description?: string;
  variant?: "default" | "destructive";
}

// Loading and error states
export interface AsyncState<T = any> {
  data: T;
  loading: boolean;
  error: string | null;
}
