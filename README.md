# 虚拟滚动多选下拉组件

一个基于 React 18 + TypeScript 开发的高性能多选下拉组件，支持上万条数据的流畅滚动和交互。

## 功能特性

- ✅ **虚拟滚动**：使用 `react-window` 实现虚拟滚动，只渲染可见区域的选项，优化性能
- ✅ **搜索过滤**：支持实时搜索过滤选项
- ✅ **异步搜索**：支持模拟接口返回的异步搜索
- ✅ **全选/反选**：支持一键全选和反选功能
- ✅ **键盘导航**：支持键盘上下箭头导航和 Enter/空格选择
- ✅ **多选功能**：支持同时选择多个选项
- ✅ **选择结果展示**：直观展示已选择的选项
- ✅ **性能测试**：支持生成不同数量的测试数据，测试组件性能

## 技术栈

- **React 18**：UI 框架
- **TypeScript**：类型安全
- **react-window**：虚拟滚动库
- **Vite**：构建工具

## 安装

```bash
npm install
```

## 运行

### 开发模式

```bash
npm run dev
```

然后在浏览器中打开 `http://localhost:5173`

### 生产构建

```bash
npm run build
```

### 预览生产构建

```bash
npm run preview
```

## 使用组件

### 基本用法

```tsx
import React, { useState } from 'react';
import MultiSelectDropdown, { Option } from './MultiSelectDropdown';

const options: Option[] = [
  { id: '1', label: '选项 1' },
  { id: '2', label: '选项 2' },
  // 更多选项...
];

const App: React.FC = () => {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  return (
    <div>
      <MultiSelectDropdown
        options={options}
        value={selectedIds}
        onChange={setSelectedIds}
        placeholder="请选择选项..."
        searchPlaceholder="搜索选项..."
        maxHeight={400}
        loading={false}
      />
    </div>
  );
};

export default App;
```

### 组件属性

| 属性名              | 类型          | 描述                                  | 默认值                  |
|---------------------|---------------|---------------------------------------|-------------------------|
| `options`           | `Option[]`    | 选项列表                              | -                       |
| `value`             | `string[]`    | 已选择的选项 ID 数组                 | -                       |
| `onChange`          | `(selectedIds: string[]) => void` | 选择变化时的回调函数 | -                       |
| `placeholder`       | `string`      | 未选择时的占位符                      | `请选择...`             |
| `searchPlaceholder` | `string`      | 搜索框的占位符                        | `搜索选项...`           |
| `maxHeight`         | `number`      | 下拉框的最大高度                      | `300`                   |
| `loading`           | `boolean`     | 是否显示加载状态                      | `false`                 |

## 性能测试

组件支持生成不同数量的测试数据，包括：
- 1,000 条
- 5,000 条
- 10,000 条
- 20,000 条
- 50,000 条

可以通过页面上的「测试数据量」选择器切换不同的数据量，测试组件在不同数据规模下的性能表现。

## 性能优化点

1. **虚拟滚动**：只渲染可见区域的选项，减少 DOM 节点数量
2. **搜索过滤**：在前端进行搜索过滤，减少网络请求
3. **异步搜索**：模拟真实接口场景，支持延迟加载
4. **键盘导航**：支持键盘操作，提高交互效率
5. **选择结果展示**：限制显示数量，避免大量 DOM 节点渲染

## 项目结构

```
Virtual-Scrolling/
├─ src/
│  ├─ MultiSelectDropdown.tsx  # 多选下拉组件
│  ├─ App.tsx                    # 测试页面
│  └─ main.tsx                   # 入口文件
├─ index.html                     # HTML 模板
├─ vite.config.ts                 # Vite 配置
├─ tsconfig.json                  # TypeScript 配置
├─ package.json                   # 项目配置
└─ README.md                      # 项目说明
```

## 许可证

ISC