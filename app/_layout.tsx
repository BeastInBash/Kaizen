import { Stack } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import * as SplashScreen from 'expo-splash-screen'
import 'react-native-reanimated'
import { useEffect, useState } from 'react'
import CustomSplash from './splash'
import Toast from 'react-native-toast-message'
import 'react-native-get-random-values'
import { useFonts } from 'expo-font'
import { ThemeProvider } from '@/libs/context/theme-context'
import { useTheme } from '@/libs/hooks/useTheme'

void SplashScreen.preventAutoHideAsync()

function AppStatusBar() {
    const { mode } = useTheme()
    return <StatusBar style={mode === 'dark' ? 'light' : 'dark'} />
}

export default function RootLayout() {
    const [loaded] = useFonts({
        'JetBrains-Regular': require('../assets/fonts/JetBrainsMono-Regular.ttf'),
        'JetBrains-Medium': require('../assets/fonts/JetBrainsMono-Medium.ttf'),
        'JetBrains-Bold': require('../assets/fonts/JetBrainsMono-Bold.ttf'),
    })

    const [isReady, setIsReady] = useState(false)

    useEffect(() => {
        async function prepare() {
            await new Promise((resolve) => setTimeout(resolve, 2500))
            setIsReady(true)
            await SplashScreen.hideAsync()
        }
        prepare()
    }, [])

    if (!isReady || !loaded) {
        return <CustomSplash />
    }

    return (
        <ThemeProvider>
            <AppStatusBar />
            <Stack screenOptions={{ headerShown: false }} />
            <Toast />
        </ThemeProvider>
    )
}
