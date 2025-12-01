# 虚拟滚动多选下拉组件

一个高性能的 React 多选下拉组件，支持上万条选项的虚拟滚动显示。

## 功能特性

- ✅ **虚拟滚动**：使用 react-window 实现，支持上万条数据的高性能渲染
- ✅ **搜索过滤**：支持本地过滤和异步搜索（模拟接口返回）
- ✅ **全选/反选**：快速选择或取消所有选项
- ✅ **键盘导航**：支持方向键上下导航，Enter 键选择，Escape 键关闭
- ✅ **标签显示**：已选选项以标签形式展示，支持最多显示3个标签，超出部分显示数量
- ✅ **异步搜索**：支持防抖搜索，模拟接口请求延迟
- ✅ **TypeScript**：完整的类型定义
- ✅ **响应式设计**：适配不同屏幕尺寸

## 技术栈

- React 18
- TypeScript
- Vite
- Tailwind CSS
- react-window

## 安装依赖

```bash
npm install
```

## 启动开发服务器

```bash
npm run dev
```

服务器将在 http://localhost:3000 启动

## 构建生产版本

```bash
npm run build
```

## 使用示例

```tsx
import React, { useState, useCallback } from 'react';
import VirtualSelect from './components/VirtualSelect';
import { generateTestData, simulateAsyncSearch } from './utils';
import { Option } from './types';

const App: React.FC = () => {
  const [options] = useState<Option[]>(() => generateTestData(10000));
  const [selectedValues, setSelectedValues] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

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
  }, []);

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <VirtualSelect
        options={options}
        value={selectedValues}
        onChange={handleChange}
        placeholder="请选择选项..."
        searchPlaceholder="搜索选项..."
        maxHeight={400}
        loading={loading}
        onSearch={handleSearch}
        debounceTime={300}
      />
    </div>
  );
};

export default App;
```

## 组件 Props

| 属性名 | 类型 | 描述 | 默认值 |
|--------|------|------|--------|
| options | Option[] | 选项列表 | - |
| value | string[] | 已选值 | - |
| onChange | (value: string[]) => void | 值变化回调 | - |
| placeholder | string | 选择框占位符 | "请选择..." |
| searchPlaceholder | string | 搜索框占位符 | "搜索选项..." |
| maxHeight | number | 下拉框最大高度 | 300 |
| loading | boolean | 加载状态 | false |
| onSearch | (keyword: string) => Promise<Option[]> | 异步搜索函数 | undefined |
| debounceTime | number | 搜索防抖时间（毫秒） | 300 |

## 性能测试

项目中包含了一个生成测试数据的工具函数 `generateTestData`，可以生成指定数量的测试数据。当前默认生成 10000 条数据，用于测试虚拟滚动的性能。

## 开发说明

- 组件使用函数组件 + Hooks 实现
- 虚拟滚动使用 react-window 的 FixedSizeList 组件
- 搜索防抖使用自定义的 debounce 函数
- 样式使用 Tailwind CSS 实现
