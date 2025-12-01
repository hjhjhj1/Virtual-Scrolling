import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { FixedSizeList } from 'react-window';
import { Option, mockAsyncSearch } from '../utils/dataGenerator';
import './VirtualScrollMultiSelect.css';

interface VirtualScrollMultiSelectProps {
  options: Option[];
  selectedValues: string[];
  onChange: (values: string[]) => void;
  placeholder?: string;
  maxHeight?: number;
  loading?: boolean;
}

const VirtualScrollMultiSelect: React.FC<VirtualScrollMultiSelectProps> = ({
  options,
  selectedValues,
  onChange,
  placeholder = '请选择',
  maxHeight = 300,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredOptions, setFilteredOptions] = useState<Option[]>(options);
  const [isLoading, setIsLoading] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const debounceTimerRef = useRef<number>();
  const itemHeight = 40;

  // 异步搜索
  const handleSearch = useCallback((term: string) => {
    setSearchTerm(term);
    setHighlightedIndex(-1);

    // 清除之前的定时器
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    // 设置新的定时器，实现防抖
    debounceTimerRef.current = setTimeout(async () => {
      setIsLoading(true);
      try {
        const results = await mockAsyncSearch(term, options);
        setFilteredOptions(results);
      } catch (error) {
        console.error('搜索失败:', error);
        setFilteredOptions(options);
      } finally {
        setIsLoading(false);
      }
    }, 300);
  }, [options]);

  // 当原始选项改变时，重新过滤
  useEffect(() => {
    if (!searchTerm) {
      setFilteredOptions(options);
    } else {
      handleSearch(searchTerm);
    }
  }, [options]);

  // 清理定时器
  useEffect(() => {
    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, []);

  // 点击外部关闭下拉
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        setIsSearchFocused(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // 处理选项选择
  const handleOptionSelect = (value: string) => {
    const isSelected = selectedValues.includes(value);
    let newSelectedValues: string[];

    if (isSelected) {
      newSelectedValues = selectedValues.filter(v => v !== value);
    } else {
      newSelectedValues = [...selectedValues, value];
    }

    onChange(newSelectedValues);
  };

  // 全选
  const handleSelectAll = () => {
    const allValues = filteredOptions.map(option => option.value);
    onChange(allValues);
  };

  // 反选
  const handleSelectInverse = () => {
    const allValues = filteredOptions.map(option => option.value);
    const selectedSet = new Set(selectedValues);
    const inverseValues = allValues.filter(value => !selectedSet.has(value));
    onChange(inverseValues);
  };

  // 键盘导航
  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (!isOpen) return;

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        setHighlightedIndex(prev => {
          if (prev === -1) return 0;
          return Math.min(prev + 1, filteredOptions.length - 1);
        });
        break;
      case 'ArrowUp':
        event.preventDefault();
        setHighlightedIndex(prev => {
          if (prev <= 0) return -1;
          return prev - 1;
        });
        break;
      case 'Enter':
      case ' ':
        event.preventDefault();
        if (highlightedIndex >= 0 && highlightedIndex < filteredOptions.length) {
          handleOptionSelect(filteredOptions[highlightedIndex].value);
        }
        break;
      case 'Escape':
        setIsOpen(false);
        setIsSearchFocused(false);
        setHighlightedIndex(-1);
        break;
    }
  };

  // 渲染列表项
  const Row = ({ index, style }: { index: number; style: React.CSSProperties }) => {
    const option = filteredOptions[index];
    const isSelected = selectedValues.includes(option.value);
    const isHighlighted = index === highlightedIndex;

    return (
      <div
        style={style}
        className={`option-item ${isSelected ? 'selected' : ''} ${isHighlighted ? 'highlighted' : ''}`}
        onClick={() => handleOptionSelect(option.value)}
        onMouseEnter={() => setHighlightedIndex(index)}
      >
        <input
          type="checkbox"
          checked={isSelected}
          onChange={(e) => {
            e.stopPropagation();
            handleOptionSelect(option.value);
          }}
          className="option-checkbox"
        />
        <span className="option-label">{option.label}</span>
      </div>
    );
  };

  // 判断是否全选
  const isAllSelected = useMemo(() => {
    if (filteredOptions.length === 0) return false;
    return filteredOptions.every(option => selectedValues.includes(option.value));
  }, [filteredOptions, selectedValues]);

  return (
    <div className="virtual-select" ref={dropdownRef}>
      <div
        className={`select-trigger ${isOpen ? 'open' : ''}`}
        onClick={() => {
          setIsOpen(!isOpen);
          if (!isOpen) {
            setTimeout(() => {
              searchInputRef.current?.focus();
              setIsSearchFocused(true);
            }, 0);
          }
        }}
      >
        {selectedValues.length > 0 ? (
          <div className="selected-tags">
            <span className="tags-count">已选择 {selectedValues.length} 项</span>
          </div>
        ) : (
          <span className="placeholder">{placeholder}</span>
        )}
        <span className={`arrow ${isOpen ? 'up' : 'down'}`}>
          ▼
        </span>
      </div>

      {isOpen && (
        <div className="select-dropdown" style={{ maxHeight }}>
          <div className="search-container">
            <input
              ref={searchInputRef}
              type="text"
              placeholder="搜索选项..."
              value={searchTerm}
              onChange={(e) => handleSearch(e.target.value)}
              onFocus={() => setIsSearchFocused(true)}
              onBlur={() => {
                // 延迟设置，让点击选项的事件先触发
                setTimeout(() => setIsSearchFocused(false), 200);
              }}
              onKeyDown={handleKeyDown}
              className={`search-input ${isSearchFocused ? 'focused' : ''}`}
            />
            {isLoading && <span className="loading-indicator">加载中...</span>}
          </div>

          {filteredOptions.length > 0 && (
            <div className="select-actions">
              <button onClick={handleSelectAll} className="action-btn">
                {isAllSelected ? '取消全选' : '全选'}
              </button>
              <button onClick={handleSelectInverse} className="action-btn">
                反选
              </button>
            </div>
          )}

          {filteredOptions.length > 0 ? (
            <FixedSizeList
              height={maxHeight - 120}
              itemCount={filteredOptions.length}
              itemSize={itemHeight}
              width="100%"
              overscanCount={5}
            >
              {Row}
            </FixedSizeList>
          ) : (
            <div className="no-results">
              {isLoading ? '搜索中...' : '没有找到匹配的选项'}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default VirtualScrollMultiSelect;