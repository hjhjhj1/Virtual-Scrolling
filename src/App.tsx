import React, { useState, useCallback } from 'react';
import VirtualSelect from './components/VirtualSelect';
import { generateTestData, simulateAsyncSearch } from './utils';
import { Option } from './types';

const App: React.FC = () => {
  // 生成10000条测试数据
  const [options] = useState<Option[]>(() => generateTestData(10000));
  const [selectedValues, setSelectedValues] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  // 模拟异步搜索
  const handleSearch = useCallback(async (keyword: string): Promise<Option[]> => {
    setLoading(true);
    try {
      const results = await simulateAsyncSearch(keyword, options);
      return results;
    } finally {
      setLoading(false);
    }
  }, [options]);

  const handleChange = useCallback((values: string[]) => {
    setSelectedValues(values);
    console.log('选中的值:', values);
  }, []);

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <h1 className="text-2xl font-bold text-center mb-8 text-gray-800">虚拟滚动多选下拉组件</h1>
        <p className="text-center text-gray-600 mb-6">
          当前加载了 <span className="font-bold text-blue-600">10000</span> 条选项，测试虚拟滚动性能
        </p>
        <VirtualSelect
          options={options}
          value={selectedValues}
          onChange={handleChange}
          placeholder="请选择选项..."
          searchPlaceholder="搜索选项（支持异步搜索）..."
          maxHeight={400}
          loading={loading}
          onSearch={handleSearch}
          debounceTime={300}
        />
        <div className="mt-6 p-4 bg-white rounded-lg shadow">
          <h2 className="text-lg font-semibold mb-2">已选数量：{selectedValues.length}</h2>
          {selectedValues.length > 0 && (
            <div className="text-sm text-gray-600">
              已选中 {selectedValues.length} 个选项
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default App;
