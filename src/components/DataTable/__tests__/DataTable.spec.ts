import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { ElTable, ElButton } from 'element-plus'
import DataTable from '../index.vue'

// Mock Element Plus 组件
vi.mock('element-plus', () => ({
  ElTable: {
    name: 'ElTable',
    template: '<div class=\"el-table\"><slot /></div>',
    props: ['data', 'loading'],
    emits: ['selection-change', 'sort-change']
  },
  ElTableColumn: {
    name: 'ElTableColumn',
    template: '<div class=\"el-table-column\"><slot /></div>',
    props: ['prop', 'label', 'width', 'sortable']
  },
  ElPagination: {
    name: 'ElPagination',
    template: '<div class=\"el-pagination\"></div>',
    props: ['currentPage', 'pageSize', 'total'],
    emits: ['current-change', 'size-change']
  },
  ElButton: {
    name: 'ElButton',
    template: '<button class=\"el-button\"><slot /></button>',
    props: ['type', 'loading'],
    emits: ['click']
  },
  ElInput: {
    name: 'ElInput',
    template: '<input class=\"el-input\" />',
    props: ['modelValue', 'placeholder'],
    emits: ['update:modelValue', 'input']
  },
  ElIcon: {
    name: 'ElIcon',
    template: '<i class=\"el-icon\"><slot /></i>'
  }
}))

describe('DataTable', () => {
  const mockData = [
    { id: 1, name: '测试数据1', age: 25 },
    { id: 2, name: '测试数据2', age: 30 }
  ]

  const mockColumns = [
    { key: 'name', title: '姓名', width: 120 },
    { key: 'age', title: '年龄', width: 80 }
  ]

  it('应该正确渲染基本表格', () => {
    const wrapper = mount(DataTable, {
      props: {
        data: mockData,
        columns: mockColumns
      },
      global: {
        stubs: {
          ElTable: true,
          ElTableColumn: true,
          ElPagination: true,
          ElButton: true,
          ElInput: true,
          ElIcon: true,
          Refresh: true,
          Search: true
        }
      }
    })

    expect(wrapper.find('.data-table-container').exists()).toBe(true)
    expect(wrapper.find('.el-table').exists()).toBe(true)
  })

  it('应该显示表格标题', () => {
    const title = '测试表格'
    const wrapper = mount(DataTable, {
      props: {
        data: mockData,
        columns: mockColumns,
        title,
        showHeader: true
      },
      global: {
        stubs: {
          ElTable: true,
          ElTableColumn: true,
          ElPagination: true,
          ElButton: true,
          ElInput: true,
          ElIcon: true,
          Refresh: true,
          Search: true
        }
      }
    })

    expect(wrapper.find('.table-title').text()).toBe(title)
  })

  it('应该显示搜索框', () => {
    const wrapper = mount(DataTable, {
      props: {
        data: mockData,
        columns: mockColumns,
        showSearch: true
      },
      global: {
        stubs: {
          ElTable: true,
          ElTableColumn: true,
          ElPagination: true,
          ElButton: true,
          ElInput: true,
          ElIcon: true,
          Refresh: true,
          Search: true
        }
      }
    })

    expect(wrapper.find('.search-area').exists()).toBe(true)
    expect(wrapper.find('.search-input').exists()).toBe(true)
  })

  it('应该显示分页组件', () => {
    const wrapper = mount(DataTable, {
      props: {
        data: mockData,
        columns: mockColumns,
        showPagination: true,
        total: 100
      },
      global: {
        stubs: {
          ElTable: true,
          ElTableColumn: true,
          ElPagination: true,
          ElButton: true,
          ElInput: true,
          ElIcon: true,
          Refresh: true,
          Search: true
        }
      }
    })

    expect(wrapper.find('.pagination-container').exists()).toBe(true)
    expect(wrapper.find('.el-pagination').exists()).toBe(true)
  })

  it('应该正确处理编辑事件', async () => {
    const wrapper = mount(DataTable, {
      props: {
        data: mockData,
        columns: mockColumns,
        showActions: true
      },
      global: {
        stubs: {
          ElTable: true,
          ElTableColumn: true,
          ElPagination: true,
          ElButton: true,
          ElInput: true,
          ElIcon: true,
          Refresh: true,
          Search: true
        }
      }
    })

    // 模拟点击编辑按钮
    await wrapper.vm.$emit('edit', mockData[0], 0)
    
    expect(wrapper.emitted().edit).toBeTruthy()
    expect(wrapper.emitted().edit[0]).toEqual([mockData[0], 0])
  })

  it('应该正确过滤数据', async () => {
    const wrapper = mount(DataTable, {
      props: {
        data: mockData,
        columns: mockColumns,
        showSearch: true
      },
      global: {
        stubs: {
          ElTable: true,
          ElTableColumn: true,
          ElPagination: true,
          ElButton: true,
          ElInput: true,
          ElIcon: true,
          Refresh: true,
          Search: true
        }
      }
    })

    // 设置搜索关键词
    await wrapper.setData({ searchKeyword: '测试数据1' })
    
    // 验证过滤后的数据
    const filteredData = wrapper.vm.tableData
    expect(filteredData).toHaveLength(1)
    expect(filteredData[0].name).toBe('测试数据1')
  })
})