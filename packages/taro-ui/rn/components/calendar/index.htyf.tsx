import dayjs, { Dayjs } from 'dayjs'
import React, { useEffect, useState } from 'react'
import { PanResponder, Pressable, Text, View } from 'react-native'
import type { AtCalendarProps, Calendar } from '../../../types/calendar'

const dayKey = (value: Calendar.DateArg) => dayjs(value).format('YYYY-MM-DD')
const blue = '#6190e8'

function initialMonth(date: Dayjs, props: AtCalendarProps) {
  const { minDate, maxDate, validDates } = props
  let month = date
  if (validDates?.length && !validDates.some(item => month.isSame(item.value, 'month'))) {
    month = dayjs(validDates[0].value)
  }
  if (minDate != null && month.isBefore(minDate, 'month')) month = dayjs(minDate)
  if (maxDate != null && month.isAfter(maxDate, 'month')) month = dayjs(maxDate)
  return month.startOf('month')
}

export default function AtCalendar(props: AtCalendarProps) {
  const {
    currentDate, format = 'YYYY-MM-DD', monthFormat = 'YYYY年MM月',
    isMultiSelect, minDate, maxDate, disabledDate, hideArrow, isVertical,
    isSwiper = true, validDates = [], marks = []
  } = props
  const start = typeof currentDate === 'object' ? currentDate.start : currentDate
  const end = typeof currentDate === 'object' ? currentDate.end : undefined
  const from = dayjs(start).startOf('day').valueOf()
  const to = end == null ? from : dayjs(end).startOf('day').valueOf()
  const [month, setMonth] = useState(() => initialMonth(dayjs(from), props))
  const [selection, select] = useState({ from, to })
  useEffect(() => {
    select({ from, to })
    setMonth(initialMonth(dayjs(from), props))
  }, [from, to, isMultiSelect])
  useEffect(() => {
    setMonth(current => initialMonth(current, props))
  }, [minDate, maxDate, props.validDates])

  const marked = new Set(marks.map(item => dayKey(item.value)))
  const valid = new Set(validDates.map(item => dayKey(item.value)))
  const first = month.subtract(month.day(), 'day')
  const canMove = (step: number) => step < 0
    ? minDate == null || month.isAfter(minDate, 'month')
    : maxDate == null || month.isBefore(maxDate, 'month')
  const changeMonth = (next: Dayjs) => {
    setMonth(next)
    props.onMonthChange?.(next.format(format))
  }
  const move = (step: number) => {
    if (!canMove(step)) return
    changeMonth(month.add(step, 'month'))
    if (step === 1) props.onClickNextMonth?.()
    else props.onClickPreMonth?.()
  }
  const choose = (date: Dayjs) => {
    const value = date.valueOf()
    const next = isMultiSelect && Number.isNaN(selection.to)
      ? { from: Math.min(selection.from, value), to: Math.max(selection.from, value) }
      : { from: value, to: isMultiSelect ? NaN : value }
    select(next)
    if (!date.isSame(month, 'month')) changeMonth(date.startOf('month'))
    props.onDayClick?.({ value: date.format(format) })
    props.onSelectDate?.({
      value: {
        start: dayjs(next.from).format(format),
        ...(Number.isNaN(next.to) ? {} : { end: dayjs(next.to).format(format) })
      }
    })
  }
  const swipe = PanResponder.create({
    onMoveShouldSetPanResponderCapture: (_, { dx, dy }) =>
      isSwiper && (isVertical ? Math.abs(dy) > Math.max(10, Math.abs(dx)) : Math.abs(dx) > Math.max(10, Math.abs(dy))),
    onPanResponderRelease: (_, { dx, dy }) => {
      const delta = isVertical ? dy : dx
      if (Math.abs(delta) > 40) move(delta > 0 ? -1 : 1)
    }
  })
  const arrow = (step: number) => hideArrow ? null : (
    <Pressable accessibilityRole='button' accessibilityLabel={step < 0 ? '上个月' : '下个月'}
      disabled={!canMove(step)} onPress={() => move(step)} style={{ paddingHorizontal: 20, paddingVertical: 6 }}>
      <Text style={{ fontSize: 26, color: canMove(step) ? blue : '#ddd' }}>{step < 0 ? '‹' : '›'}</Text>
    </Pressable>
  )
  return (
    <View style={{ backgroundColor: '#fff', paddingBottom: 10 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
        {arrow(-1)}
        <Text style={{ fontSize: 17, color: '#333' }}>{month.format(monthFormat)}</Text>
        {arrow(1)}
      </View>
      <View style={{ flexDirection: 'row', paddingVertical: 8 }}>
        {'日一二三四五六'.split('').map(label =>
          <Text key={label} style={{ flex: 1, textAlign: 'center', color: '#687582' }}>{label}</Text>
        )}
      </View>
      <View {...swipe.panHandlers}>
        {Array.from({ length: 6 }, (_, week) => (
          <View key={week} style={{ flexDirection: 'row' }}>
            {Array.from({ length: 7 }, (_, offset) => {
              const date = first.add(week * 7 + offset, 'day')
              const key = date.format('YYYY-MM-DD')
              const time = date.valueOf()
              const disabled = (minDate != null && date.isBefore(minDate, 'day')) ||
                (maxDate != null && date.isAfter(maxDate, 'day')) ||
                (valid.size > 0 && !valid.has(key)) || !!disabledDate?.(date)
              const active = !disabled && (time === selection.from || time === selection.to)
              const between = time > selection.from && time < selection.to
              const color = active ? '#fff' : disabled ? '#d9d9d9' : date.isSame(dayjs(), 'day') ? blue :
                date.isSame(month, 'month') ? '#333' : '#aeb6c0'
              return (
                <Pressable key={key} accessibilityLabel={key} accessibilityRole='button'
                  accessibilityState={{ disabled, selected: active || between }} disabled={disabled}
                  onPress={() => choose(date)} onLongPress={() => props.onDayLongClick?.({ value: date.format(format) })}
                  style={{ flex: 1, height: 38, alignItems: 'center', justifyContent: 'center', backgroundColor: between ? '#ebf2ff' : '#fff' }}>
                  <Text style={{
                    width: 32, lineHeight: 32, textAlign: 'center', color, borderRadius: 16,
                    overflow: 'hidden', backgroundColor: active ? blue : 'transparent'
                  }}>{date.date()}</Text>
                  {marked.has(key) ? <View style={{
                    position: 'absolute', bottom: 0, height: 4, width: 4, backgroundColor: blue, borderRadius: 2
                  }} /> : null}
                </Pressable>
              )
            })}
          </View>
        ))}
      </View>
    </View>
  )
}
