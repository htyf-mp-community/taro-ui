import React, { useEffect, useRef, useState } from 'react'
import { Animated, PanResponder, Pressable, Text, View } from 'react-native'
import type { GestureResponderEvent } from 'react-native'
import type { CommonEvent } from '@tarojs/components/types/common'
import type { AtSwipeActionProps } from '../../../types/swipe-action'

export default function AtSwipeAction({
  isOpened, disabled, autoClose, options = [], maxDistance, areaWidth, children,
  onOpened, onClosed, onClick, customStyle
}: AtSwipeActionProps) {
  const width = maxDistance || areaWidth || options.length * 72
  const [open, setOpen] = useState(!!isOpened)
  const translateX = useRef(new Animated.Value(open ? -width : 0)).current
  const animate = (next: boolean) => Animated.timing(translateX, {
    toValue: next ? -width : 0, duration: 180, useNativeDriver: true
  }).start()
  useEffect(() => {
    if (isOpened !== undefined) setOpen(isOpened)
  }, [isOpened])
  useEffect(() => {
    animate(open)
    return () => translateX.stopAnimation()
  }, [open, width])

  const settle = (next: boolean, event: GestureResponderEvent) => {
    if (open === next) return animate(next)
    setOpen(next)
    const notify = next ? onOpened : onClosed
    notify?.(event as unknown as CommonEvent)
  }
  const capture = (_: GestureResponderEvent, { dx, dy }: { dx: number, dy: number }) =>
    !disabled && options.length > 0 && Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy) && (open || dx < 0)
  const pan = PanResponder.create({
    onMoveShouldSetPanResponderCapture: capture,
    onPanResponderGrant: () => translateX.stopAnimation(),
    onPanResponderMove: (_, { dx }) => translateX.setValue(Math.max(-width, Math.min(0, dx - (open ? width : 0)))),
    onPanResponderRelease: (event, { dx, vx }) => {
      const next = Math.abs(vx) > 0.5 ? vx < 0 : dx < (open ? width / 2 : -width / 2)
      settle(next, event)
    },
    onPanResponderTerminate: () => animate(open)
  })
  return (
    <View style={[{ overflow: 'hidden' }, typeof customStyle === 'object' && customStyle as any]} {...pan.panHandlers}>
      <View style={{ position: 'absolute', right: 0, top: 0, bottom: 0, width, flexDirection: 'row' }}>
        {options.map((item, index) => {
          const { color = '#fff', ...style } = (typeof item.style === 'object' ? item.style : {}) as React.CSSProperties
          return (
            <Pressable key={index} disabled={!open || disabled}
              style={[{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#6190e8' }, style as any]}
              onPress={event => {
                onClick?.(item, index, event as unknown as CommonEvent)
                if (autoClose) settle(false, event)
              }}>
              <Text style={{ color }}>{item.text}</Text>
            </Pressable>
          )
        })}
      </View>
      <Animated.View style={{ backgroundColor: '#fff', transform: [{ translateX }] }}>
        {children}
        {open && !disabled ? <Pressable accessibilityLabel='关闭操作' onPress={event => settle(false, event)}
          style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }} /> : null}
      </Animated.View>
    </View>
  )
}
