import { Tabs } from 'expo-router'
import React from 'react'
import { Ionicons } from '@expo/vector-icons'
import { BlurView } from 'expo-blur'
import { useTheme } from '@/libs/hooks/useTheme'

export default function TabLayout() {
    const { theme, mode } = useTheme()

    return (
        <Tabs
            screenOptions={{
                sceneStyle: {
                    backgroundColor: theme.background,
                },
                tabBarStyle: {
                    position: 'absolute',
                    bottom: 20,
                    left: 20,
                    right: 20,
                    height: 68,
                    borderRadius: 20,
                    borderTopWidth: 0,
                    backgroundColor: 'transparent',
                    elevation: 0,
                    overflow: 'hidden',
                    borderWidth: 1,
                    borderColor: theme.border,
                },
                headerShown: false,
                tabBarBackground: () => (
                    <BlurView
                        tint={mode === 'dark' ? 'dark' : 'light'}
                        intensity={mode === 'dark' ? 30 : 60}
                        style={{ flex: 1 }}
                    />
                ),
                tabBarActiveTintColor: theme.primary,
                tabBarInactiveTintColor: theme.text,
                tabBarHideOnKeyboard: true,
                tabBarLabelStyle: {
                    fontFamily: 'JetBrains-Medium',
                    fontSize: 11,
                    letterSpacing: 1,
                },
            }}
        >
            <Tabs.Screen
                name="Home"
                options={{
                    title: 'home',
                    tabBarIcon: ({ color }) => (
                        <Ionicons size={18} name="home-outline" color={color} />
                    ),
                }}
            />

            <Tabs.Screen
                name="Notes"
                options={{
                    title: 'notes',
                    tabBarIcon: ({ color }) => (
                        <Ionicons size={18} name="document-text-outline" color={color} />
                    ),
                }}
            />
        </Tabs>
    )
}
