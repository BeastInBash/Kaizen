import Animated, {
    cancelAnimation,
    Easing,
    useAnimatedStyle,
    useSharedValue,
    withDelay,
    withRepeat,
    withSequence,
    withTiming,
} from 'react-native-reanimated'
import { Dimensions, StyleSheet, View } from 'react-native'
import { Image } from 'expo-image'
import { memo, useEffect } from 'react'

const DARK_BG = require('../assets/images/background.png')
const LIGHT_BG = require('../assets/images/lighBackground.png')

const { width: W, height: H } = Dimensions.get('window')

type ParticleProps = {
    x: number
    delay: number
    size: number
    duration: number
    color: string
}

const Particle = memo(function Particle({ x, delay, size, duration, color }: ParticleProps) {
    const translateY = useSharedValue(H + size)
    const opacity = useSharedValue(0)

    useEffect(() => {
        translateY.value = withDelay(
            delay,
            withRepeat(
                withTiming(-(size * 2), { duration, easing: Easing.linear }),
                -1,
                false
            )
        )
        opacity.value = withDelay(
            delay,
            withRepeat(
                withSequence(
                    withTiming(0.8, { duration: duration * 0.2 }),
                    withTiming(0.5, { duration: duration * 0.6 }),
                    withTiming(0, { duration: duration * 0.2 })
                ),
                -1,
                false
            )
        )
        return () => {
            cancelAnimation(translateY)
            cancelAnimation(opacity)
        }
    }, []) // eslint-disable-line react-hooks/exhaustive-deps

    const style = useAnimatedStyle(() => ({
        transform: [{ translateY: translateY.value }],
        opacity: opacity.value,
    }))

    return (
        <Animated.View
            style={[
                {
                    position: 'absolute',
                    left: x,
                    bottom: 0,
                    width: size,
                    height: size,
                    borderRadius: size / 2,
                    backgroundColor: color,
                },
                style,
            ]}
        />
    )
})

type OrbProps = {
    size: number
    color: string
    top?: number
    bottom?: number
    left?: number
    right?: number
    initialOpacity?: number
    maxOpacity?: number
}

const GlowOrb = memo(function GlowOrb({
    size,
    color,
    top,
    bottom,
    left,
    right,
    initialOpacity = 0.04,
    maxOpacity = 0.1,
}: OrbProps) {
    const scale = useSharedValue(1)
    const opacity = useSharedValue(initialOpacity)

    useEffect(() => {
            scale.value = withRepeat(
                withTiming(1.25, {
                    duration: 5000,
                    easing: Easing.inOut(Easing.ease),
                }),
                -1,
                true
            )
            opacity.value = withRepeat(
                withTiming(maxOpacity, {
                    duration: 5000,
                    easing: Easing.inOut(Easing.ease),
                }),
                -1,
                true
            )
            return () => {
                cancelAnimation(scale)
                cancelAnimation(opacity)
            }
        }, []) // eslint-disable-line react-hooks/exhaustive-deps

        const animStyle = useAnimatedStyle(() => ({
            transform: [{ scale: scale.value }],
            opacity: opacity.value,
        }))

        return (
            <Animated.View
                style={[
                    {
                        position: 'absolute',
                        width: size,
                        height: size,
                        borderRadius: size / 2,
                        backgroundColor: color,
                        top,
                        bottom,
                        left,
                        right,
                    },
                    animStyle,
                ]}
            />
        )
    }
)

const PARTICLES: Omit<ParticleProps, 'color'>[] = [
    { x: W * 0.06, delay: 0,    size: 3, duration: 6000 },
    { x: W * 0.18, delay: 900,  size: 2, duration: 7500 },
    { x: W * 0.32, delay: 1800, size: 4, duration: 6500 },
    { x: W * 0.47, delay: 500,  size: 2, duration: 8000 },
    { x: W * 0.61, delay: 1300, size: 3, duration: 6800 },
    { x: W * 0.74, delay: 2100, size: 2, duration: 7200 },
    { x: W * 0.85, delay: 700,  size: 3, duration: 6400 },
    { x: W * 0.12, delay: 2600, size: 2, duration: 7900 },
    { x: W * 0.53, delay: 1100, size: 3, duration: 6600 },
    { x: W * 0.92, delay: 400,  size: 2, duration: 7400 },
]

type Props = {
    primaryColor?: string
    secondaryColor?: string
    mode?: 'dark' | 'light'
    overlayOpacity?: number
}

export default function AnimatedBackground({
    primaryColor = '#E84545',
    secondaryColor = '#7B91E8',
    mode = 'dark',
    overlayOpacity,
}: Props) {
    const isDark = mode === 'dark'
    const overlay = overlayOpacity ?? (isDark ? 0.8 : 0.6)
    const overlayColor = isDark
        ? `rgba(6, 8, 15, ${overlay})`
        : `rgba(243, 237, 227, ${overlay})`

    return (
        <View style={StyleSheet.absoluteFill} pointerEvents="none">
            <Image
                source={isDark ? DARK_BG : LIGHT_BG}
                style={StyleSheet.absoluteFill}
                contentFit="cover"
                cachePolicy="memory-disk"
                priority="high"
            />
            <View
                style={[StyleSheet.absoluteFill, { backgroundColor: overlayColor }]}
            />
            <GlowOrb
                size={420}
                color={primaryColor}
                top={-150}
                left={-110}
                initialOpacity={0.05}
                maxOpacity={0.12}
            />
            <GlowOrb
                size={320}
                color={secondaryColor}
                bottom={-90}
                right={-90}
                initialOpacity={0.04}
                maxOpacity={0.1}
            />
            {PARTICLES.map((p, i) => (
                <Particle
                    key={i}
                    {...p}
                    color={i % 3 === 0 ? secondaryColor : primaryColor}
                />
            ))}
        </View>
    )
}
