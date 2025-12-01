export interface Option {
  value: string;
  label: string;
}

/**
 * 生成测试数据
 * @param count 数据数量
 * @returns 选项数组
 */
export function generateTestData(count: number): Option[] {
  const data: Option[] = [];
  
  for (let i = 1; i <= count; i++) {
    data.push({
      value: `option-${i}`,
      label: `选项 ${i}: 这是一个测试选项，用于虚拟滚动多选组件性能测试`
    });
  }
  
  return data;
}

/**
 * 模拟异步搜索函数
 * @param searchTerm 搜索关键词
 * @param options 原始选项列表
 * @param delay 延迟时间（毫秒）
 * @returns Promise<Option[]>
 */
export function mockAsyncSearch(searchTerm: string, options: Option[], delay: number = 300): Promise<Option[]> {
  return new Promise((resolve) => {
    setTimeout(() => {
      if (!searchTerm.trim()) {
        resolve(options);
        return;
      }
      
      const lowerSearchTerm = searchTerm.toLowerCase();
      const filtered = options.filter(option => 
        option.label.toLowerCase().includes(lowerSearchTerm) ||
        option.value.toLowerCase().includes(lowerSearchTerm)
      );
      
      resolve(filtered);
    }, delay);
  });
}