import { useState } from 'react'
import './App.css'
import VirtualScrollMultiSelect from './components/VirtualScrollMultiSelect'
import { generateTestData } from './utils/dataGenerator'

// 生成10000条测试数据
const testData = generateTestData(10000)

function App() {
  const [selectedValues, setSelectedValues] = useState<string[]>([])

  const handleSelectionChange = (values: string[]) => {
    setSelectedValues(values)
    console.log('Selected values:', values)
  }

  return (
    <div className="app">
      <h1>虚拟滚动多选下拉组件</h1>
      <div className="demo-container">
        <h2>示例：10,000 个选项</h2>
        <VirtualScrollMultiSelect
          options={testData}
          selectedValues={selectedValues}
          onChange={handleSelectionChange}
          placeholder="请选择选项..."
          maxHeight={400}
        />
        <div className="selected-info">
          <h3>已选择 {selectedValues.length} 项</h3>
          {selectedValues.length > 0 && (
            <div className="selected-tags">
              {selectedValues.slice(0, 10).map(value => (
                <span key={value} className="tag">{value}</span>
              ))}
              {selectedValues.length > 10 && (
                <span className="tag">+{selectedValues.length - 10}</span>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default App