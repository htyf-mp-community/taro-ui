import React from 'react'
import { PickerView, PickerViewColumn, View } from '@tarojs/components'
import { CommonEvent } from '@tarojs/components/types/common'
import Taro from '@tarojs/taro'
import DocsHeader from '../../components/doc-header'
import './index.scss'

interface IndexState {
  years: number[]
  year: number
  months: number[]
  month: number
  days: number[]
  day: number
  value: number[]
}

function daysOfMonth(year: number, month: number): number[] {
  return Array.from({ length: new Date(year, month, 0).getDate() }, (_, i) => i + 1)
}

export default class Index extends React.Component<{}, IndexState> {
  public config: Taro.PageConfig = {
    navigationBarTitleText: 'Taro UI'
  }

  public constructor(props: any) {
    super(props)
    const date = new Date()
    const years: number[] = []
    const months: number[] = []
    const year = date.getFullYear()
    const month = date.getMonth() + 1
    const day = date.getDate()

    for (let i = 1990; i <= date.getFullYear(); i++) {
      years.push(i)
    }
    for (let i = 1; i <= 12; i++) {
      months.push(i)
    }

    this.state = {
      years,
      year,
      months,
      month,
      days: daysOfMonth(year, month),
      day,
      value: [years.length - 1, month - 1, day - 1]
    }
  }

  private handleChange = (e: CommonEvent): void => {
    const [y, m, d] = e.detail.value
    const year = this.state.years[y]
    const month = this.state.months[m]
    if (!year || !month || !Number.isInteger(d) || d < 0) return
    // 切换到天数更少的月份时，同时修正日期和滚轮选中项。
    const days = daysOfMonth(year, month)
    const day = Math.min(d + 1, days.length)
    this.setState({ year, month, days, day, value: [y, m, day - 1] })
  }

  public render(): JSX.Element {
    const { years, months, days, value, year, month, day } = this.state

    return (
      <View className='page'>
        {/* S Header */}
        <DocsHeader title='Picker View 滚动选择器'></DocsHeader>
        {/* E Header */}

        {/* S Body */}
        <View className='doc-body'>
          {/* 基础用法 */}
          <View className='doc-body--panel'>
            <View className='panel__title'>基础用法</View>
            <View className='panel__content'>
              <View className='panel__content--example-item'>
                <View className='example-item__desc'>嵌入页面的滑动选择器</View>
                <View className='title-date'>
                  {year}年{month}月{day}日
                </View>
              </View>
            </View>
          </View>
          <PickerView value={value} onChange={this.handleChange}>
            <PickerViewColumn>
              {years.map(item => {
                return <View key={item}>{item}年</View>
              })}
            </PickerViewColumn>
            <PickerViewColumn>
              {months.map(item => {
                return <View key={item}>{item}月</View>
              })}
            </PickerViewColumn>
            <PickerViewColumn>
              {days.map(item => {
                return <View key={item}>{item}日</View>
              })}
            </PickerViewColumn>
          </PickerView>
        </View>
        {/* E Body */}
      </View>
    )
  }
}
