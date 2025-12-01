export interface Option {
  value: string;
  label: string;
}

export interface VirtualSelectProps {
  options: Option[];
  value: string[];
  onChange: (value: string[]) => void;
  placeholder?: string;
  searchPlaceholder?: string;
  maxHeight?: number;
  loading?: boolean;
  onSearch?: (keyword: string) => Promise<Option[]>;
  debounceTime?: number;
}
