import React, { useState, useEffect, useCallback } from 'react';
import MultiSelectDropdown, { Option } from './MultiSelectDropdown';

// 生成测试数据
const generateTestData = (count: number): Option[] => {
  const data: Option[] = [];
  for (let i = 1; i <= count; i++) {
    data.push({
      id: i.toString(),
      label: `选项 ${i} - 这是一个测试选项，用于测试虚拟滚动性能`,
    });
  }
  return data;
};

// 模拟异步搜索
const mockAsyncSearch = (query: string, allOptions: Option[]): Promise<Option[]> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      if (query.trim() === '') {
        resolve(allOptions);
      } else {
        const filtered = allOptions.filter(option =>
          option.label.toLowerCase().includes(query.toLowerCase())
        );
        resolve(filtered);
      }
    }, 300); // 模拟300ms的网络延迟
  });
};

const App: React.FC = () => {
  const [allOptions, setAllOptions] = useState<Option[]>([]);
  const [filteredOptions, setFilteredOptions] = useState<Option[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [dataSize, setDataSize] = useState(10000); // 默认1万条数据

  // 初始化测试数据
  useEffect(() => {
    console.log(`生成 ${dataSize} 条测试数据...`);
    const startTime = performance.now();
    const data = generateTestData(dataSize);
    const endTime = performance.now();
    console.log(`数据生成完成，耗时 ${(endTime - startTime).toFixed(2)}ms`);
    
    setAllOptions(data);
    setFilteredOptions(data);
  }, [dataSize]);

  // 处理搜索
  const handleSearch = useCallback(
    async (query: string) => {
      setSearchQuery(query);
      setLoading(true);
      
      const results = await mockAsyncSearch(query, allOptions);
      setFilteredOptions(results);
      setLoading(false);
    },
    [allOptions]
  );

  // 处理选择变化
  const handleChange = useCallback(
    (newSelectedIds: string[]) => {
      setSelectedIds(newSelectedIds);
      console.log('已选择的选项ID:', newSelectedIds);
    },
    []
  );

  // 切换数据量
  const handleDataSizeChange = (size: number) => {
    setDataSize(size);
    setSelectedIds([]);
  };

  return (
    <div style={{ maxWidth: '600px', margin: '50px auto', padding: '0 20px' }}>
      <h1 style={{ textAlign: 'center', color: '#333', marginBottom: '30px' }}>
        虚拟滚动多选下拉组件
      </h1>

      {/* 数据量选择器 */}
      <div style={{ marginBottom: '20px', padding: '15px', border: '1px solid #eee', borderRadius: '4px' }}>
        <h3 style={{ margin: '0 0 10px 0', color: '#666' }}>测试数据量</h3>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          {[1000, 5000, 10000, 20000, 50000].map((size) => (
            <button
              key={size}
              onClick={() => handleDataSizeChange(size)}
              style={{
                padding: '6px 12px',
                border: dataSize === size ? '2px solid #1976d2' : '1px solid #ccc',
                borderRadius: '4px',
                backgroundColor: dataSize === size ? '#1976d2' : '#fff',
                color: dataSize === size ? '#fff' : '#333',
                cursor: 'pointer',
              }}
            >
              {size.toLocaleString()} 条
            </button>
          ))}
        </div>
        <p style={{ margin: '10px 0 0 0', fontSize: '12px', color: '#999' }}>
          当前数据量: {dataSize.toLocaleString()} 条
        </p>
      </div>

      {/* 多选下拉组件 */}
      <div style={{ marginBottom: '30px' }}>
        <h3 style={{ margin: '0 0 10px 0', color: '#666' }}>多选下拉框</h3>
        <MultiSelectDropdown
          options={filteredOptions}
          value={selectedIds}
          onChange={handleChange}
          placeholder="请选择选项..."
          searchPlaceholder="搜索选项..."
          maxHeight={400}
          loading={loading}
        />
      </div>

      {/* 选择结果展示 */}
      <div style={{ padding: '15px', border: '1px solid #eee', borderRadius: '4px' }}>
        <h3 style={{ margin: '0 0 10px 0', color: '#666' }}>选择结果</h3>
        {selectedIds.length > 0 ? (
          <>
            <p style={{ margin: '0 0 10px 0', fontSize: '14px', color: '#333' }}>
              已选择 {selectedIds.length} 个选项:
            </p>
            <div style={{ maxHeight: '200px', overflowY: 'auto', padding: '10px', backgroundColor: '#f5f5f5', borderRadius: '4px' }}>
              {selectedIds.slice(0, 50).map((id) => {
                const option = allOptions.find(opt => opt.id === id);
                return (
                  <div key={id} style={{ fontSize: '12px', color: '#666', marginBottom: '2px' }}>
                    • {option?.label || `选项 ${id}`}
                  </div>
                );
              })}
              {selectedIds.length > 50 && (
                <div style={{ fontSize: '12px', color: '#999', fontStyle: 'italic' }}>
                  ... 还有 {selectedIds.length - 50} 个选项未显示
                </div>
              )}
            </div>
          </>
        ) : (
          <p style={{ margin: '0', fontSize: '14px', color: '#999' }}>
            暂未选择任何选项
          </p>
        )}
      </div>

      {/* 性能提示 */}
      <div style={{ marginTop: '30px', padding: '15px', backgroundColor: '#e3f2fd', border: '1px solid #bbdefb', borderRadius: '4px' }}>
        <h3 style={{ margin: '0 0 10px 0', color: '#1976d2' }}>性能说明</h3>
        <ul style={{ margin: '0', paddingLeft: '20px', fontSize: '14px', color: '#1976d2' }}>
          <li>使用 react-window 实现虚拟滚动，只渲染可见区域的选项</li>
          <li>支持上万条数据的流畅滚动和交互</li>
          <li>搜索功能支持异步加载，模拟真实接口场景</li>
          <li>支持键盘导航、全选、反选、清除等功能</li>
        </ul>
      </div>
    </div>
  );
};

export default App;