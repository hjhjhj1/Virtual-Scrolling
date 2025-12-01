import { Option } from './types';

export const debounce = <T extends (...args: any[]) => any>(
  func: T,
  wait: number
): ((...args: Parameters<T>) => void) => {
  let timeout: NodeJS.Timeout;
  return (...args: Parameters<T>) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func.apply(null, args), wait);
  };
};

export const generateTestData = (count: number): Option[] => {
  const data: Option[] = [];
  for (let i = 1; i <= count; i++) {
    data.push({
      value: `option-${i}`,
      label: `选项 ${i} - 这是一个测试选项，用于测试虚拟滚动性能`,
    });
  }
  return data;
};

export const simulateAsyncSearch = (keyword: string, allOptions: Option[]): Promise<Option[]> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const filtered = allOptions.filter((option) =>
        option.label.toLowerCase().includes(keyword.toLowerCase())
      );
      resolve(filtered);
    }, 300);
  });
};
