import React, { useCallback, useEffect, useRef, useState } from 'react'
import { Pressable, ScrollView, Text, useWindowDimensions, View } from 'react-native'
import type { AtIndexesProps } from '../../../types/indexes'

export default function AtIndexes({
  list = [], topKey = 'Top', children, animation = false, isShowToast = true,
  onClick, onScrollIntoView, customStyle
}: AtIndexesProps) {
  const { height } = useWindowDimensions()
  const scroll = useRef<ScrollView>(null)
  const offsets = useRef(new Map<string, number>())
  const [tip, setTip] = useState('')
  const timer = useRef<ReturnType<typeof setTimeout>>()
  const jump = useCallback((key: string) => {
    const y = key === topKey || key === 'top' ? 0 : offsets.current.get(key)
    if (y === undefined) return
    scroll.current?.scrollTo({ y, animated: animation })
    if (isShowToast) {
      setTip(key)
      clearTimeout(timer.current)
      timer.current = setTimeout(() => setTip(''), 650)
    }
  }, [topKey, animation, isShowToast])
  useEffect(() => { onScrollIntoView?.(jump) }, [onScrollIntoView, jump])
  useEffect(() => () => clearTimeout(timer.current), [])

  return (
    <View style={[{ height: height * 0.82, backgroundColor: '#fff' }, typeof customStyle === 'object' && customStyle as any]}>
      <ScrollView ref={scroll} nestedScrollEnabled keyboardShouldPersistTaps='handled' contentContainerStyle={{ paddingRight: 36 }}>
        {children}
        {list.map(group => (
          <View key={group.key} onLayout={e => offsets.current.set(group.key, e.nativeEvent.layout.y)}>
            <Text style={{ padding: 10, color: '#545f71', backgroundColor: '#f4f6f9' }}>{group.title}</Text>
            {group.items.map((item, index) => (
              <Pressable key={index} onPress={() => onClick?.(item)} accessibilityRole='button'>
                <Text style={{ padding: 13, fontSize: 15, color: '#333', borderBottomWidth: 0.5, borderColor: '#eee' }}>
                  {item.name}
                </Text>
              </Pressable>
            ))}
          </View>
        ))}
      </ScrollView>
      <View style={{ position: 'absolute', right: 0, top: 8, bottom: 8, width: 36, justifyContent: 'center' }}>
        {[topKey, ...list.map(section => section.key)].map(key => (
          <Pressable key={key} onPress={() => jump(key)} accessibilityRole='button'
            style={{ flex: 1, maxHeight: 28, justifyContent: 'center' }}>
            <Text style={{ textAlign: 'center', fontSize: 13, color: '#6190e8' }}>{key}</Text>
          </Pressable>
        ))}
      </View>
      {tip ? <View pointerEvents='none' style={{ position: 'absolute', top: '42%', alignSelf: 'center' }}>
        <Text style={{ backgroundColor: '#0009', color: '#fff', padding: 16, fontSize: 22, borderRadius: 8 }}>{tip}</Text>
      </View> : null}
    </View>
  )
}
