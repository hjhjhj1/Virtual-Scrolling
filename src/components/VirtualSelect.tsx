import React, { useState, useEffect, useRef, useCallback } from 'react';
import { FixedSizeList as List } from 'react-window';
import { VirtualSelectProps, Option } from '../types';
import { debounce } from '../utils';

const VirtualSelect: React.FC<VirtualSelectProps> = ({
  options,
  value,
  onChange,
  placeholder = '请选择...',
  searchPlaceholder = '搜索选项...',
  maxHeight = 300,
  loading = false,
  onSearch,
  debounceTime = 300,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [filteredOptions, setFilteredOptions] = useState<Option[]>(options);
  const [isSearching, setIsSearching] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const selectRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // 处理点击外部关闭下拉框
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (selectRef.current && !selectRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        setHighlightedIndex(-1);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // 处理键盘导航
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (!isOpen) {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          setIsOpen(true);
          inputRef.current?.focus();
        }
        return;
      }

      switch (event.key) {
        case 'ArrowDown':
          event.preventDefault();
          setHighlightedIndex((prev) =>
            prev < filteredOptions.length - 1 ? prev + 1 : prev
          );
          break;
        case 'ArrowUp':
          event.preventDefault();
          setHighlightedIndex((prev) => (prev > 0 ? prev - 1 : prev));
          break;
        case 'Enter':
          event.preventDefault();
          if (highlightedIndex >= 0 && highlightedIndex < filteredOptions.length) {
            const option = filteredOptions[highlightedIndex];
            toggleOption(option.value);
          }
          break;
        case 'Escape':
          setIsOpen(false);
          setHighlightedIndex(-1);
          break;
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, highlightedIndex, filteredOptions]);

  // 过滤选项
  useEffect(() => {
    if (!onSearch) {
      // 本地过滤
      const filtered = options.filter((option) =>
        option.label.toLowerCase().includes(searchKeyword.toLowerCase())
      );
      setFilteredOptions(filtered);
    }
  }, [options, searchKeyword, onSearch]);

  // 异步搜索
  const handleSearch = useCallback(
    debounce(async (keyword: string) => {
      if (!onSearch || !keyword.trim()) {
        setFilteredOptions(options);
        setIsSearching(false);
        return;
      }

      setIsSearching(true);
      try {
        const results = await onSearch(keyword);
        setFilteredOptions(results);
      } catch (error) {
        console.error('搜索失败:', error);
        setFilteredOptions([]);
      } finally {
        setIsSearching(false);
      }
    }, debounceTime),
    [onSearch, options, debounceTime]
  );

  useEffect(() => {
    handleSearch(searchKeyword);
  }, [searchKeyword, handleSearch]);

  // 切换选项选择状态
  const toggleOption = (optionValue: string) => {
    let newValue: string[];
    if (value.includes(optionValue)) {
      newValue = value.filter((v) => v !== optionValue);
    } else {
      newValue = [...value, optionValue];
    }
    onChange(newValue);
  };

  // 全选
  const selectAll = () => {
    const allValues = filteredOptions.map((option) => option.value);
    onChange(allValues);
  };

  // 反选
  const selectInverse = () => {
    const allValues = filteredOptions.map((option) => option.value);
    const inverseValues = allValues.filter((v) => !value.includes(v));
    onChange(inverseValues);
  };

  // 获取已选选项的标签
  const selectedLabels = filteredOptions
    .filter((option) => value.includes(option.value))
    .map((option) => option.label);

  // 渲染选项项
  const Row = ({ index, style }: { index: number; style: React.CSSProperties }) => {
    const option = filteredOptions[index];
    const isSelected = value.includes(option.value);
    const isHighlighted = index === highlightedIndex;

    return (
      <div
        style={style}
        className={`flex items-center px-4 py-2 cursor-pointer hover:bg-gray-100 transition-colors ${
          isHighlighted ? 'bg-blue-50' : ''
        } ${
          isSelected ? 'bg-blue-100 text-blue-800' : 'text-gray-900'
        }`}
        onClick={() => toggleOption(option.value)}
        onMouseEnter={() => setHighlightedIndex(index)}
      >
        <input
          type="checkbox"
          checked={isSelected}
          onChange={(e) => e.preventDefault()}
          className="mr-3 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
        />
        <span className="flex-1">{option.label}</span>
      </div>
    );
  };

  return (
    <div ref={selectRef} className="w-full max-w-md">
      {/* 选择框 */}
      <div
        className="relative w-full border border-gray-300 rounded-lg shadow-sm p-2 cursor-pointer hover:border-blue-500 transition-colors"
        onClick={() => {
          setIsOpen(!isOpen);
          if (!isOpen) {
            setTimeout(() => inputRef.current?.focus(), 100);
          }
        }}
      >
        {selectedLabels.length > 0 ? (
          <div className="flex flex-wrap gap-1">
            {selectedLabels.slice(0, 3).map((label, idx) => (
              <span
                key={idx}
                className="inline-flex items-center px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-sm"
              >
                {label}
              </span>
            ))}
            {selectedLabels.length > 3 && (
              <span className="inline-flex items-center px-2 py-1 bg-gray-100 text-gray-800 rounded-full text-sm">
                +{selectedLabels.length - 3}
              </span>
            )}
          </div>
        ) : (
          <span className="text-gray-500">{placeholder}</span>
        )}
        <svg
          className={`absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 transition-transform ${
            isOpen ? 'rotate-180' : ''
          }`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </div>

      {/* 下拉框 */}
      {isOpen && (
        <div className="absolute z-50 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg">
          {/* 搜索框 */}
          <div className="p-2 border-b border-gray-200">
            <input
              ref={inputRef}
              type="text"
              placeholder={searchPlaceholder}
              value={searchKeyword}
              onChange={(e) => setSearchKeyword(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          {/* 操作按钮 */}
          <div className="flex gap-2 p-2 border-b border-gray-200">
            <button
              onClick={(e) => {
                e.stopPropagation();
                selectAll();
              }}
              className="flex-1 px-3 py-1 bg-blue-500 text-white text-sm rounded hover:bg-blue-600 transition-colors"
            >
              全选
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                selectInverse();
              }}
              className="flex-1 px-3 py-1 bg-gray-500 text-white text-sm rounded hover:bg-gray-600 transition-colors"
            >
              反选
            </button>
          </div>

          {/* 虚拟滚动列表 */}
          {loading || isSearching ? (
            <div className="flex justify-center items-center py-8 text-gray-500">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-500 mr-2"></div>
              加载中...
            </div>
          ) : filteredOptions.length === 0 ? (
            <div className="p-4 text-center text-gray-500">无匹配选项</div>
          ) : (
            <List
              height={Math.min(filteredOptions.length * 40, maxHeight)}
              itemCount={filteredOptions.length}
              itemSize={40}
              width="100%"
            >
              {Row}
            </List>
          )}
        </div>
      )}
    </div>
  );
};

export default VirtualSelect;
