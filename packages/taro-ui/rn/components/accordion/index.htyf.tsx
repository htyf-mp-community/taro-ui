import React, { useEffect, useRef } from 'react'
import { Animated, Text, View } from 'react-native'
import { View as TaroView } from '@tarojs/components'
import type { AtAccordionProps } from '../../../types/accordion'
import AtIcon from '../icon'

export default function AtAccordion({
  open = false, isAnimation = true, hasBorder = true, icon, title, note,
  customStyle, className, onClick, children
}: AtAccordionProps) {
  const progress = useRef(new Animated.Value(open ? 1 : 0)).current
  useEffect(() => {
    const animation = Animated.timing(progress, {
      toValue: open ? 1 : 0, duration: isAnimation ? 180 : 0, useNativeDriver: true
    })
    animation.start()
    return () => animation.stop()
  }, [open, isAnimation, progress])

  return (
    <TaroView className={className} style={customStyle}>
      <TaroView onClick={event => onClick?.(!open, event)}>
        <View style={{
          flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 14,
          backgroundColor: '#fff', borderBottomWidth: hasBorder ? 0.5 : 0, borderColor: '#e7e9ee'
        }}>
          {icon?.value ? <AtIcon {...icon} /> : null}
          <View style={{ flex: 1, marginLeft: icon?.value ? 10 : 0 }}>
            <Text style={{ fontSize: 16, color: '#333' }}>{title}</Text>
            {note ? <Text style={{ color: '#777', marginTop: 4, fontSize: 13 }}>{note}</Text> : null}
          </View>
          <Animated.Text style={{
            fontSize: 22, color: '#798497',
            transform: [{ rotate: progress.interpolate({ inputRange: [0, 1], outputRange: ['90deg', '-90deg'] }) }]
          }}>›</Animated.Text>
        </View>
      </TaroView>
      {open ? <Animated.View style={{ opacity: progress }}>{children}</Animated.View> : null}
    </TaroView>
  )
}
