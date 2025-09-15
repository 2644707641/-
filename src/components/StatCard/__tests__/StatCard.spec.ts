import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import StatCard from '../index.vue'

describe('StatCard', () => {
  it('应该正确渲染基本信息', () => {
    const wrapper = mount(StatCard, {
      props: {
        title: '测试标题',
        value: 100,
        unit: '个'
      },
      global: {
        stubs: {
          ElIcon: true,
          ElButton: true
        }
      }
    })

    expect(wrapper.find('.stat-card').exists()).toBe(true)
    expect(wrapper.find('.stat-title').text()).toBe('测试标题')
    expect(wrapper.find('.value-number').text()).toBe('100')
    expect(wrapper.find('.value-unit').text()).toBe('个')
  })

  it('应该正确格式化数字值', () => {
    const wrapper = mount(StatCard, {
      props: {
        title: '收入',
        value: 1234567.89,
        precision: 2
      },
      global: {
        stubs: {
          ElIcon: true,
          ElButton: true
        }
      }
    })

    expect(wrapper.find('.value-number').text()).toBe('1,234,567.89')
  })

  it('应该正确处理字符串值', () => {
    const wrapper = mount(StatCard, {
      props: {
        title: '状态',
        value: '正常运行'
      },
      global: {
        stubs: {
          ElIcon: true,
          ElButton: true
        }
      }
    })

    expect(wrapper.find('.value-number').text()).toBe('正常运行')
  })

  it('应该显示趋势信息', () => {
    const wrapper = mount(StatCard, {
      props: {
        title: '增长率',
        value: 100,
        showTrend: true,
        trend: 5.2,
        trendText: '较上月'
      },
      global: {
        stubs: {
          ElIcon: true,
          ElButton: true,
          CaretTop: true,
          CaretBottom: true,
          Minus: true
        }
      }
    })

    expect(wrapper.find('.stat-trend').exists()).toBe(true)
    expect(wrapper.find('.trend-value').text()).toContain('5.2%')
    expect(wrapper.find('.trend-text').text()).toBe('较上月')
  })

  it('应该根据趋势显示正确的样式类', () => {
    // 测试上升趋势
    const wrapperUp = mount(StatCard, {
      props: {
        title: '测试',
        value: 100,
        showTrend: true,
        trend: 5.2
      },
      global: {
        stubs: {
          ElIcon: true,
          ElButton: true,
          CaretTop: true,
          CaretBottom: true,
          Minus: true
        }
      }
    })

    expect(wrapperUp.find('.trend-up').exists()).toBe(true)

    // 测试下降趋势
    const wrapperDown = mount(StatCard, {
      props: {
        title: '测试',
        value: 100,
        showTrend: true,
        trend: -3.1
      },
      global: {
        stubs: {
          ElIcon: true,
          ElButton: true,
          CaretTop: true,
          CaretBottom: true,
          Minus: true
        }
      }
    })

    expect(wrapperDown.find('.trend-down').exists()).toBe(true)

    // 测试平稳趋势
    const wrapperFlat = mount(StatCard, {
      props: {
        title: '测试',
        value: 100,
        showTrend: true,
        trend: 0
      },
      global: {
        stubs: {
          ElIcon: true,
          ElButton: true,
          CaretTop: true,
          CaretBottom: true,
          Minus: true
        }
      }
    })

    expect(wrapperFlat.find('.trend-flat').exists()).toBe(true)
  })

  it('应该根据类型显示正确的样式', () => {
    const types = ['primary', 'success', 'warning', 'danger', 'info'] as const
    
    types.forEach(type => {
      const wrapper = mount(StatCard, {
        props: {
          title: '测试',
          value: 100,
          type
        },
        global: {
          stubs: {
            ElIcon: true,
            ElButton: true
          }
        }
      })

      expect(wrapper.find(`.stat-card--${type}`).exists()).toBe(true)
      expect(wrapper.find(`.stat-icon--${type}`).exists()).toBe(true)
    })
  })

  it('应该根据尺寸显示正确的样式', () => {
    const sizes = ['small', 'default', 'large'] as const
    
    sizes.forEach(size => {
      const wrapper = mount(StatCard, {
        props: {
          title: '测试',
          value: 100,
          size
        },
        global: {
          stubs: {
            ElIcon: true,
            ElButton: true
          }
        }
      })

      if (size !== 'default') {
        expect(wrapper.find(`.stat-card--${size}`).exists()).toBe(true)
      }
    })
  })

  it('加载状态应该显示正确的样式', () => {
    const wrapper = mount(StatCard, {
      props: {
        title: '测试',
        value: 100,
        loading: true
      },
      global: {
        stubs: {
          ElIcon: true,
          ElButton: true
        }
      }
    })

    expect(wrapper.find('.stat-card--loading').exists()).toBe(true)
  })

  it('应该发出点击事件', async () => {
    const wrapper = mount(StatCard, {
      props: {
        title: '测试',
        value: 100,
        showExtra: true
      },
      global: {
        stubs: {
          ElIcon: true,
          ElButton: true
        }
      }
    })

    await wrapper.find('.el-button').trigger('click')
    expect(wrapper.emitted().click).toBeTruthy()
  })

  it('应该支持自定义插槽', () => {
    const wrapper = mount(StatCard, {
      props: {
        title: '测试',
        value: 100
      },
      slots: {
        icon: '<div class=\"custom-icon\">自定义图标</div>',
        title: '<div class=\"custom-title\">自定义标题</div>',
        extra: '<div class=\"custom-extra\">自定义额外内容</div>'
      },
      global: {
        stubs: {
          ElIcon: true,
          ElButton: true
        }
      }
    })

    expect(wrapper.find('.custom-icon').exists()).toBe(true)
    expect(wrapper.find('.custom-title').exists()).toBe(true)
    expect(wrapper.find('.custom-extra').exists()).toBe(true)
  })
})