import { BlurView } from 'expo-blur'
import { useState, useEffect, useMemo } from 'react'
import {
    KeyboardAvoidingView,
    Platform,
    Pressable,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Link } from 'expo-router'
import Animated, {
    Easing,
    useAnimatedStyle,
    useSharedValue,
    withDelay,
    withSpring,
    withTiming,
} from 'react-native-reanimated'

import { useTheme } from '@/libs/hooks/useTheme'
import AnimatedBackground from '@/components/AnimatedBackground'

interface IUSER {
    username: string
    email: string
    password: string
}

export default function SignUp() {
    const { theme, mode, toggleTheme } = useTheme()
    const styles = useMemo(() => createStyles(theme, mode), [theme, mode])

    const [form, setForm] = useState<IUSER>({ username: '', email: '', password: '' })

    const logoOpacity = useSharedValue(0)
    const logoScale = useSharedValue(0.8)
    const cardOpacity = useSharedValue(0)
    const cardTranslateY = useSharedValue(40)

    useEffect(() => {
        logoOpacity.value = withTiming(1, { duration: 550 })
        logoScale.value = withSpring(1, { damping: 12, stiffness: 140 })
        cardOpacity.value = withDelay(180, withTiming(1, { duration: 500 }))
        cardTranslateY.value = withDelay(
            180,
            withTiming(0, { duration: 480, easing: Easing.out(Easing.quad) })
        )
    }, []) // eslint-disable-line react-hooks/exhaustive-deps

    const logoStyle = useAnimatedStyle(() => ({
        opacity: logoOpacity.value,
        transform: [{ scale: logoScale.value }],
    }))

    const cardStyle = useAnimatedStyle(() => ({
        opacity: cardOpacity.value,
        transform: [{ translateY: cardTranslateY.value }],
    }))

    return (
        <View style={styles.background}>
            <AnimatedBackground
                primaryColor={theme.primary}
                secondaryColor={theme.secondary}
                mode={mode}
            />
            <SafeAreaView style={{ flex: 1 }}>
                <KeyboardAvoidingView
                    style={styles.keyboardView}
                    behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                >
                    <View style={styles.container}>
                        <Pressable style={styles.themeButton} onPress={toggleTheme}>
                            <Text style={styles.themeIcon}>
                                {mode === 'dark' ? '☀️' : '🌙'}
                            </Text>
                        </Pressable>

                        <Animated.View style={[styles.logoRow, logoStyle]}>
                            <View style={styles.logoDiamond} />
                            <Text style={styles.logoText}>notely</Text>
                        </Animated.View>

                        <Animated.View style={[styles.cardWrapper, cardStyle]}>
                            <BlurView
                                intensity={mode === 'dark' ? 30 : 55}
                                tint={mode === 'dark' ? 'dark' : 'light'}
                                style={styles.card}
                            >
                                <View style={styles.cardAccentLine} />

                                <View style={styles.headingContainer}>
                                    <Text style={styles.heading}>Sign Up</Text>
                                    <Text style={styles.subheading}>
                                        Create your account
                                    </Text>
                                </View>

                                <View style={styles.fieldGroup}>
                                    <View style={styles.field}>
                                        <Text style={styles.label}>Username</Text>
                                        <TextInput
                                            placeholder="Enter your username"
                                            placeholderTextColor={theme.text}
                                            value={form.username}
                                            onChangeText={(text) =>
                                                setForm((prev) => ({
                                                    ...prev,
                                                    username: text,
                                                }))
                                            }
                                            style={styles.input}
                                            autoCapitalize="none"
                                        />
                                    </View>

                                    <View style={styles.field}>
                                        <Text style={styles.label}>Email</Text>
                                        <TextInput
                                            placeholder="Enter your email"
                                            placeholderTextColor={theme.text}
                                            value={form.email}
                                            onChangeText={(text) =>
                                                setForm((prev) => ({
                                                    ...prev,
                                                    email: text,
                                                }))
                                            }
                                            style={styles.input}
                                            autoCapitalize="none"
                                            keyboardType="email-address"
                                        />
                                    </View>

                                    <View style={styles.field}>
                                        <Text style={styles.label}>Password</Text>
                                        <TextInput
                                            placeholder="Enter your password"
                                            placeholderTextColor={theme.text}
                                            value={form.password}
                                            onChangeText={(text) =>
                                                setForm((prev) => ({
                                                    ...prev,
                                                    password: text,
                                                }))
                                            }
                                            secureTextEntry
                                            textContentType="password"
                                            style={styles.input}
                                            autoCapitalize="none"
                                        />
                                    </View>
                                </View>

                                <Pressable
                                    style={({ pressed }) => [
                                        styles.submitButton,
                                        pressed && styles.submitPressed,
                                    ]}
                                    onPress={() =>
                                        alert(
                                            `Username: ${form.username} · Email: ${form.email}`
                                        )
                                    }
                                >
                                    <Text style={styles.submitText}>
                                        Create Account
                                    </Text>
                                </Pressable>

                                <Link href="/sign-in" asChild>
                                    <Pressable style={styles.linkRow}>
                                        <Text style={styles.linkText}>
                                            Already have an account?{' '}
                                            <Text style={styles.linkAccent}>
                                                Sign In
                                            </Text>
                                        </Text>
                                    </Pressable>
                                </Link>
                            </BlurView>
                        </Animated.View>
                    </View>
                </KeyboardAvoidingView>
            </SafeAreaView>
        </View>
    )
}

const createStyles = (theme: any, mode: string) =>
    StyleSheet.create({
        background: {
            flex: 1,
            backgroundColor: theme.background,
        },

        keyboardView: {
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center',
        },

        container: {
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center',
            paddingHorizontal: 22,
            width: '100%',
        },

        themeButton: {
            position: 'absolute',
            top: 16,
            right: 16,
            width: 42,
            height: 42,
            borderRadius: 4,
            backgroundColor: theme.surface,
            justifyContent: 'center',
            alignItems: 'center',
            borderWidth: 1,
            borderColor: theme.border,
        },

        themeIcon: {
            fontSize: 15,
        },

        logoRow: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: 10,
            marginBottom: 30,
        },

        logoDiamond: {
            width: 9,
            height: 9,
            backgroundColor: theme.primary,
            transform: [{ rotate: '45deg' }],
        },

        logoText: {
            color: theme.textBright,
            fontSize: 15,
            fontFamily: 'JetBrains-Bold',
            letterSpacing: 3,
        },

        cardWrapper: {
            width: '100%',
        },

        card: {
            width: '100%',
            padding: 28,
            borderRadius: 4,
            overflow: 'hidden',
            backgroundColor:
                mode === 'dark'
                    ? 'rgba(12,17,40,0.88)'
                    : 'rgba(254,250,244,0.88)',
            borderWidth: 1,
            borderColor: theme.border,
        },

        cardAccentLine: {
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: 2,
            backgroundColor: theme.primary,
            opacity: 0.7,
        },

        headingContainer: {
            marginBottom: 28,
            marginTop: 8,
        },

        heading: {
            color: theme.textBright,
            fontSize: 24,
            fontFamily: 'JetBrains-Bold',
            marginBottom: 6,
            letterSpacing: 0.5,
        },

        subheading: {
            color: theme.text,
            fontSize: 12,
            fontFamily: 'JetBrains-Regular',
            letterSpacing: 0.5,
        },

        fieldGroup: {
            gap: 16,
            marginBottom: 22,
        },

        field: {},

        label: {
            color: theme.secondary,
            fontSize: 10,
            fontFamily: 'JetBrains-Medium',
            letterSpacing: 1.5,
            textTransform: 'uppercase',
            marginBottom: 8,
        },

        input: {
            color: theme.textBright,
            fontSize: 13,
            fontFamily: 'JetBrains-Regular',
            paddingHorizontal: 14,
            paddingVertical: 13,
            borderRadius: 4,
            borderWidth: 1,
            borderColor: theme.border,
            backgroundColor: theme.background,
        },

        submitButton: {
            backgroundColor: theme.primary,
            paddingVertical: 14,
            borderRadius: 4,
            alignItems: 'center',
            marginBottom: 18,
            shadowColor: theme.primary,
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.35,
            shadowRadius: 12,
            elevation: 6,
        },

        submitPressed: {
            opacity: 0.8,
        },

        submitText: {
            color: '#ffffff',
            fontSize: 12,
            fontFamily: 'JetBrains-Bold',
            letterSpacing: 1.5,
            textTransform: 'uppercase',
        },

        linkRow: {
            paddingTop: 18,
            borderTopWidth: 1,
            borderTopColor: theme.border,
            alignItems: 'center',
        },

        linkText: {
            color: theme.text,
            fontSize: 12,
            fontFamily: 'JetBrains-Regular',
        },

        linkAccent: {
            color: theme.primary,
            fontFamily: 'JetBrains-Bold',
        },
    })
