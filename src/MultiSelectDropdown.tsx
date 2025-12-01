import React, { useState, useEffect, useRef, useCallback } from 'react';
import { List } from 'react-window';

// 选项类型定义
export interface Option {
  id: string;
  label: string;
}

// 组件属性类型定义
interface MultiSelectDropdownProps {
  options: Option[];
  value: string[];
  onChange: (selectedIds: string[]) => void;
  placeholder?: string;
  searchPlaceholder?: string;
  maxHeight?: number;
  loading?: boolean;
}

const MultiSelectDropdown: React.FC<MultiSelectDropdownProps> = ({
  options = [],
  value = [],
  onChange,
  placeholder = '请选择...',
  searchPlaceholder = '搜索选项...',
  maxHeight = 300,
  loading = false,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredOptions, setFilteredOptions] = useState<Option[]>(options);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // 过滤选项
  useEffect(() => {
    const safeOptions = Array.isArray(options) ? options : [];
    if (searchQuery.trim() === '') {
      setFilteredOptions(safeOptions);
    } else {
      const filtered = safeOptions.filter(option =>
        option?.label?.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setFilteredOptions(filtered);
    }
    setHighlightedIndex(-1);
  }, [searchQuery, options]);

  // 点击外部关闭下拉框
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // 切换选项选择状态
  const toggleOption = useCallback(
    (optionId: string) => {
      const safeValue = Array.isArray(value) ? value : [];
      let newSelectedIds;
      if (safeValue.includes(optionId)) {
        newSelectedIds = safeValue.filter(id => id !== optionId);
      } else {
        newSelectedIds = [...safeValue, optionId];
      }
      onChange(newSelectedIds);
    },
    [value, onChange]
  );

  // 全选
  const selectAll = useCallback(() => {
    const safeFilteredOptions = Array.isArray(filteredOptions) ? filteredOptions : [];
    const allIds = safeFilteredOptions.map(option => option?.id || '');
    onChange(allIds);
  }, [filteredOptions, onChange]);

  // 反选
  const selectInverse = useCallback(() => {
    const safeFilteredOptions = Array.isArray(filteredOptions) ? filteredOptions : [];
    const safeValue = Array.isArray(value) ? value : [];
    const allIds = safeFilteredOptions.map(option => option?.id || '');
    const inverseIds = allIds.filter(id => !safeValue.includes(id));
    onChange(inverseIds);
  }, [filteredOptions, value, onChange]);

  // 清除所有选择
  const clearAll = useCallback(() => {
    onChange([]);
  }, [onChange]);

  // 处理键盘事件
  const handleKeyDown = useCallback(
    (event: React.KeyboardEvent) => {
      if (!isOpen) {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          setIsOpen(true);
          setTimeout(() => searchInputRef.current?.focus(), 0);
        }
        return;
      }

      switch (event.key) {
        case 'ArrowDown':
          event.preventDefault();
          setHighlightedIndex(prev =>
            prev < filteredOptions.length - 1 ? prev + 1 : prev
          );
          break;
        case 'ArrowUp':
          event.preventDefault();
          setHighlightedIndex(prev => (prev > 0 ? prev - 1 : prev));
          break;
        case 'Enter':
        case ' ':
          event.preventDefault();
          if (highlightedIndex >= 0 && highlightedIndex < filteredOptions.length) {
            toggleOption(filteredOptions[highlightedIndex].id);
          }
          break;
        case 'Escape':
          event.preventDefault();
          setIsOpen(false);
          break;
      }
    },
    [isOpen, filteredOptions, highlightedIndex, toggleOption]
  );

  // 获取已选择的选项标签
  const selectedLabels = (Array.isArray(options) ? options : [])
    .filter(option => (Array.isArray(value) ? value : []).includes(option?.id || ''))
    .map(option => option?.label || '');

  // 渲染列表项
  const renderOption = ({ index, style }: { index: number; style: React.CSSProperties }) => {
    const safeFilteredOptions = Array.isArray(filteredOptions) ? filteredOptions : [];
    const safeValue = Array.isArray(value) ? value : [];
    const option = safeFilteredOptions[index] || { id: '', label: '' };
    const isSelected = safeValue.includes(option.id);
    const isHighlighted = index === highlightedIndex;

    return (
      <div
        style={{
          ...style,
          display: 'flex',
          alignItems: 'center',
          padding: '8px 12px',
          cursor: 'pointer',
          backgroundColor: isHighlighted ? '#e3f2fd' : 'transparent',
          border: 'none',
          outline: 'none',
        }}
        onClick={() => toggleOption(option.id)}
        onMouseEnter={() => setHighlightedIndex(index)}
      >
        <input
          type="checkbox"
          checked={isSelected}
          onChange={() => toggleOption(option.id)}
          style={{ marginRight: '8px' }}
        />
        <span>{option.label}</span>
      </div>
    );
  };

  return (
    <div ref={dropdownRef} style={{ position: 'relative', width: '100%' }}>
      {/* 选择框 */}
      <div
        style={{
          minHeight: '40px',
          padding: '8px 12px',
          border: '1px solid #ccc',
          borderRadius: '4px',
          cursor: 'pointer',
          backgroundColor: '#fff',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          gap: '4px',
        }}
        onClick={() => {
          setIsOpen(!isOpen);
          setTimeout(() => searchInputRef.current?.focus(), 0);
        }}
        onKeyDown={handleKeyDown}
        tabIndex={0}
      >
        {selectedLabels.length > 0 ? (
          <>
            {selectedLabels.slice(0, 3).map((label, index) => (
              <span
                key={index}
                style={{
                  backgroundColor: '#e3f2fd',
                  color: '#1976d2',
                  padding: '2px 6px',
                  borderRadius: '4px',
                  fontSize: '12px',
                }}
              >
                {label}
              </span>
            ))}
            {selectedLabels.length > 3 && (
              <span
                style={{
                  backgroundColor: '#f5f5f5',
                  color: '#666',
                  padding: '2px 6px',
                  borderRadius: '4px',
                  fontSize: '12px',
                }}
              >
                +{selectedLabels.length - 3}
              </span>
            )}
          </>
        ) : (
          <span style={{ color: '#999' }}>{placeholder}</span>
        )}
        <span style={{ marginLeft: 'auto', fontSize: '12px' }}>
          {isOpen ? '▲' : '▼'}
        </span>
      </div>

      {/* 下拉框 */}
      {isOpen && (
        <div
          style={{
            position: 'absolute',
            top: '100%',
            left: 0,
            right: 0,
            border: '1px solid #ccc',
            borderRadius: '4px',
            backgroundColor: '#fff',
            boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
            zIndex: 1000,
            marginTop: '4px',
          }}
        >
          {/* 搜索框 */}
          <div style={{ padding: '8px', borderBottom: '1px solid #eee' }}>
            <input
              ref={searchInputRef}
              type="text"
              placeholder={searchPlaceholder}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={handleKeyDown}
              style={{
                width: '100%',
                padding: '6px 8px',
                border: '1px solid #ddd',
                borderRadius: '4px',
                outline: 'none',
              }}
            />
          </div>

          {/* 操作按钮 */}
          <div style={{ padding: '4px 8px', borderBottom: '1px solid #eee', display: 'flex', gap: '8px', fontSize: '12px' }}>
            <button
              onClick={selectAll}
              style={{ border: 'none', background: 'none', color: '#1976d2', cursor: 'pointer', padding: '2px 4px' }}
            >
              全选
            </button>
            <button
              onClick={selectInverse}
              style={{ border: 'none', background: 'none', color: '#1976d2', cursor: 'pointer', padding: '2px 4px' }}
            >
              反选
            </button>
            <button
              onClick={clearAll}
              style={{ border: 'none', background: 'none', color: '#d32f2f', cursor: 'pointer', padding: '2px 4px' }}
            >
              清除
            </button>
          </div>

          {/* 虚拟滚动列表 */}
          {loading ? (
            <div style={{ padding: '20px', textAlign: 'center', color: '#999' }}>
              加载中...
            </div>
          ) : filteredOptions.length > 0 ? (
            <List
              height={Math.min(filteredOptions.length * 36, maxHeight)}
              itemCount={filteredOptions.length}
              itemSize={36}
              width="100%"
            >
              {renderOption}
            </List>
          ) : (
            <div style={{ padding: '20px', textAlign: 'center', color: '#999' }}>
              暂无选项
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default MultiSelectDropdown;