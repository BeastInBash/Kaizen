import { Animated, Appearance, Image, StyleSheet, Text, View } from 'react-native'
import { useEffect, useState } from 'react'

const DARK_ICON = require('../assets/images/darkicon.png')
const LIGHT_ICON = require('../assets/images/lighticon.png')

export default function CustomSplash() {
    const colorScheme = Appearance.getColorScheme() ?? 'dark'
    const isDark = colorScheme === 'dark'

    const [fadeAnim] = useState(() => new Animated.Value(0))
    const [scaleAnim] = useState(() => new Animated.Value(0.82))
    const [pulseAnim] = useState(() => new Animated.Value(0))

    useEffect(() => {
        Animated.parallel([
            Animated.timing(fadeAnim, {
                toValue: 1,
                duration: 700,
                useNativeDriver: true,
            }),
            Animated.spring(scaleAnim, {
                toValue: 1,
                tension: 55,
                friction: 9,
                useNativeDriver: true,
            }),
        ]).start()

        Animated.loop(
            Animated.sequence([
                Animated.timing(pulseAnim, {
                    toValue: 1,
                    duration: 1100,
                    useNativeDriver: true,
                }),
                Animated.timing(pulseAnim, {
                    toValue: 0,
                    duration: 1100,
                    useNativeDriver: true,
                }),
            ])
        ).start()
    }, []) // eslint-disable-line react-hooks/exhaustive-deps

    const subtitleOpacity = pulseAnim.interpolate({
        inputRange: [0, 1],
        outputRange: [0.2, 0.7],
    })

    const palette = isDark
        ? {
            bg: '#06080F',
            orbA: '#E84545',
            orbB: '#7B91E8',
            title: '#C8D0F0',
            divider: '#E84545',
            subtitle: '#4A5680',
        }
        : {
            bg: '#F3EDE3',
            orbA: '#A8281C',
            orbB: '#5A4A8A',
            title: '#14100C',
            divider: '#A8281C',
            subtitle: '#5C4F42',
        }

    return (
        <View style={[styles.container, { backgroundColor: palette.bg }]}>
            <View style={[styles.orbTopLeft, { backgroundColor: palette.orbA }]} />
            <View style={[styles.orbBottomRight, { backgroundColor: palette.orbB }]} />

            <Animated.View
                style={[
                    styles.content,
                    { opacity: fadeAnim, transform: [{ scale: scaleAnim }] },
                ]}
            >
                <Image
                    source={isDark ? DARK_ICON : LIGHT_ICON}
                    style={styles.icon}
                    resizeMode="cover"
                />

                <Text style={[styles.title, { color: palette.title }]}>
                    Your thoughts,{'\n'}organised.
                </Text>

                <View style={[styles.divider, { backgroundColor: palette.divider }]} />

                <Animated.Text
                    style={[
                        styles.subtitle,
                        { opacity: subtitleOpacity, color: palette.subtitle },
                    ]}
                >
                    — LOADING MODULES —
                </Animated.Text>
            </Animated.View>
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 32,
    },

    orbTopLeft: {
        position: 'absolute',
        top: -120,
        left: -100,
        width: 380,
        height: 380,
        borderRadius: 190,
        opacity: 0.05,
    },

    orbBottomRight: {
        position: 'absolute',
        bottom: -80,
        right: -80,
        width: 280,
        height: 280,
        borderRadius: 140,
        opacity: 0.04,
    },

    content: {
        alignItems: 'center',
    },

    icon: {
        width: 128,
        height: 128,
        borderRadius: 28,
        marginBottom: 36,
    },

    title: {
        fontSize: 28,
        fontWeight: '700',
        textAlign: 'center',
        lineHeight: 40,
        letterSpacing: 0.5,
        marginBottom: 24,
    },

    divider: {
        width: 40,
        height: 2,
        marginBottom: 20,
        opacity: 0.6,
    },

    subtitle: {
        fontSize: 10,
        fontWeight: '400',
        letterSpacing: 3,
    },
})
