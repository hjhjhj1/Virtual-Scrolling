# Virtual-Scrolling
虚拟滚动的多选下拉组件

开发一个多选下拉组件，该组件需要支持上万条选项列表，因此必须使用虚拟滚动技术来优化性能。
组件需要具备搜索过滤、全选、反选、键盘导航等功能，并且可以被多个页面复用。
使用 React 18 + TypeScript
使用 react-window 或 react-virtualized 实现虚拟滚动
所有逻辑必须是函数组件 + Hooks
支持异步搜索（模拟接口返回）
# 虚拟滚动多选下拉组件

一个高性能的 React 多选下拉组件，支持上万条数据的虚拟滚动展示。

## 功能特性

- ✅ 虚拟滚动技术，支持上万条选项列表
- ✅ 实时搜索过滤功能（带防抖优化）
- ✅ 全选、反选功能
- ✅ 键盘导航支持（上下箭头、Enter、空格、ESC）
- ✅ 异步搜索模拟
- ✅ 响应式设计
- ✅ TypeScript 类型支持

## 技术栈

- React 18
- TypeScript
- react-window（虚拟滚动）
- Vite

## 使用方法

```tsx
import VirtualScrollMultiSelect from './components/VirtualScrollMultiSelect';
import { generateTestData } from './utils/dataGenerator';

// 生成测试数据
const testData = generateTestData(10000);

function App() {
  const [selectedValues, setSelectedValues] = useState<string[]>([]);

  const handleSelectionChange = (values: string[]) => {
    setSelectedValues(values);
  };

  return (
    <VirtualScrollMultiSelect
      options={testData}
      selectedValues={selectedValues}
      onChange={handleSelectionChange}
      placeholder="请选择选项..."
      maxHeight={400}
    />
  );
}
```

## 安装依赖

```bash
npm install
```

## 开发模式

```bash
npm run dev
```

## 构建项目

```bash
npm run build
```

## 性能优化

1. 使用 react-window 实现虚拟滚动，只渲染可见区域的选项
2. 搜索功能使用防抖处理，减少不必要的搜索操作
3. 异步搜索模拟，模拟真实的 API 调用场景
4. 使用 useMemo 缓存计算结果，避免不必要的重渲染

## 组件参数

| 参数 | 类型 | 描述 | 默认值 |
|------|------|------|--------|
| options | Option[] | 选项数据 | [] |
| selectedValues | string[] | 已选中的值 | [] |
| onChange | (values: string[]) => void | 选择变更回调 | 必填 |
| placeholder | string | 占位文本 | '请选择' |
| maxHeight | number | 下拉框最大高度 | 300 |
| loading | boolean | 外部控制的加载状态 | false |

## 测试数据

组件内置了测试数据生成器，可以生成任意数量的测试数据来测试性能：

```tsx
// 生成 10000 条测试数据
const testData = generateTestData(10000);
```