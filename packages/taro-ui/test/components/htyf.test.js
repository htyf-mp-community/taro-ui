import fs from 'fs'
import path from 'path'
import ts from 'typescript'
import React from 'react'
import { fireEvent, render, screen } from '@testing-library/react'

// Load the platform-specific sources. Simulate only the native primitives in jsdom.
const View = ({ children, onClick }) => <div onClick={onClick}>{children}</div>
const scrollTo = jest.fn()
const ScrollView = React.forwardRef(({ children }, ref) => {
  React.useImperativeHandle(ref, () => ({ scrollTo }))
  return <div>{children}</div>
})
const native = {
  View, Text: View, ScrollView,
  Pressable: ({ accessibilityLabel, disabled, onPress, children }) =>
    <button aria-label={accessibilityLabel} disabled={disabled} onClick={onPress}>{children}</button>,
  useWindowDimensions: () => ({ height: 760 }),
  PanResponder: { create: () => ({ panHandlers: {} }) },
  Animated: {
    Text: View, View,
    Value: class { interpolate() {} stopAnimation() {} },
    timing: () => ({ start() {}, stop() {} })
  }
}
function loadComponent(name) {
  const file = path.resolve(__dirname, '../../rn/components', name, 'index.htyf.tsx')
  const code = ts.transpileModule(fs.readFileSync(file, 'utf8'), {
    fileName: file, compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.React, esModuleInterop: true }
  }).outputText
  const imports = { react: React, 'react-native': native, '@tarojs/components': { View }, '../icon': View, dayjs: require('dayjs') }
  const exports = {}
  new Function('require', 'exports', code)(id => imports[id], exports)
  return exports.default
}

test('HTYF accordion renders the controlled selection', () => {
  const Accordion = loadComponent('accordion')
  const toggle = jest.fn()
  const { rerender } = render(<Accordion title='header' onClick={toggle}>inside</Accordion>)
  expect(screen.queryByText('inside')).toBeNull()
  fireEvent.click(screen.getByText('header'))
  expect(toggle).toHaveBeenCalledWith(true, expect.anything())
  rerender(<Accordion title='header' open>inside</Accordion>)
  expect(screen.getByText('inside')).toBeInTheDocument()
})

test('HTYF calendar clamps months, blocks invalid days and sorts multi-selection', () => {
  const Calendar = loadComponent('calendar')
  const onSelect = jest.fn()
  render(<Calendar isMultiSelect currentDate={{ start: '2024-02-01' }} minDate='2024-02-01'
    maxDate='2024-02-29' disabledDate={day => day.date() === 3} onSelectDate={onSelect} />)
  expect(screen.getByLabelText('上个月')).toBeDisabled()
  expect(screen.getByLabelText('下个月')).toBeDisabled()
  expect(screen.getByLabelText('2024-02-03')).toBeDisabled()
  fireEvent.click(screen.getByLabelText('2024-02-29'))
  fireEvent.click(screen.getByLabelText('2024-02-02'))
  expect(onSelect).toHaveBeenLastCalledWith({ value: { start: '2024-02-02', end: '2024-02-29' } })
})

test('HTYF indexes dispatch items and allow scrolling back to Top', () => {
  const Indexes = loadComponent('indexes')
  const item = { name: '成都' }
  const click = jest.fn()
  render(<Indexes list={[{ title: '城市', key: 'C', items: [item] }]} onClick={click} />)
  fireEvent.click(screen.getByText(item.name))
  expect(click).toHaveBeenCalledWith(item)
  fireEvent.click(screen.getByText('Top'))
  expect(scrollTo).toHaveBeenCalledWith({ y: 0, animated: false })
})

test('HTYF swipe actions pass the selected item and close after a tap', () => {
  const Swipe = loadComponent('swipe-action')
  const item = { text: '确认' }
  const click = jest.fn(), close = jest.fn()
  render(<Swipe isOpened autoClose options={[item]} onClosed={close} onClick={click}>row</Swipe>)
  fireEvent.click(screen.getByText(item.text))
  expect(click).toHaveBeenCalledWith(item, 0, expect.anything())
  expect(close).toHaveBeenCalledTimes(1)
  expect(screen.getByRole('button', { name: item.text })).toBeDisabled()
})
