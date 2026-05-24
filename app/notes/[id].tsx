import { useTheme } from '@/libs/hooks/useTheme'
import { NotesStorage } from '@/libs/notes-storage'
import { Note } from '@/types/notes'
import { Ionicons } from '@expo/vector-icons'
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router'
import { useCallback, useMemo, useState } from 'react'
import {
    ActivityIndicator,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
    useWindowDimensions,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import RenderHtml from 'react-native-render-html'
import AnimatedBackground from '@/components/AnimatedBackground'

export default function NoteDetails() {
    const { theme, mode } = useTheme()
    const styles = useMemo(() => createStyles(theme), [theme])

    const { id } = useLocalSearchParams()
    const [note, setNote] = useState<Note | null>(null)
    const [loading, setLoading] = useState(true)
    const { width } = useWindowDimensions()

    useFocusEffect(
        useCallback(() => {
            let cancelled = false
            ;(async () => {
                try {
                    const notes = await NotesStorage.getNotes()
                    const foundNote = notes.find((n) => n.id === id)
                    if (!cancelled && foundNote) setNote(foundNote)
                } catch (error) {
                    console.error(error)
                } finally {
                    if (!cancelled) setLoading(false)
                }
            })()
            return () => { cancelled = true }
        }, [id])
    )

    if (loading) {
        return (
            <SafeAreaView style={styles.loaderContainer}>
                <ActivityIndicator size="large" color={theme.primary} />
            </SafeAreaView>
        )
    }

    if (!note) {
        return (
            <SafeAreaView style={styles.loaderContainer}>
                <Text style={styles.emptyText}>Scroll not found</Text>
            </SafeAreaView>
        )
    }

    return (
        <View style={styles.background}>
            <AnimatedBackground
                primaryColor={theme.primary}
                secondaryColor={theme.secondary}
                mode={mode}
                overlayOpacity={mode === 'light' ? 0.88 : 0.7}
            />
            <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <Pressable style={styles.iconButton} onPress={() => router.back()}>
                    <Ionicons
                        name="arrow-back"
                        size={20}
                        color={theme.warning}
                    />
                </Pressable>

                <Pressable
                    style={styles.iconButton}
                    onPress={() =>
                        router.push({
                            pathname: '/editor',
                            params: { id: note.id },
                        })
                    }
                >
                    <Ionicons
                        name="create-outline"
                        size={20}
                        color={theme.success}
                    />
                </Pressable>
            </View>

            <View style={styles.headerAccentLine} />

            <ScrollView
                style={styles.content}
                showsVerticalScrollIndicator={false}
            >
                <Text style={styles.title}>{note.title}</Text>

                <View style={styles.metaRow}>
                    <View style={styles.metaDivider} />
                    <Text style={styles.date}>
                        {new Date(note.createdAt).toLocaleDateString()}
                    </Text>
                </View>

                <View style={styles.htmlContainer}>
                    <RenderHtml
                        contentWidth={width - 40}
                        source={{ html: note.content }}
                        systemFonts={['JetBrains-Regular', 'JetBrains-Bold']}
                        baseStyle={{
                            color: theme.textBright,
                            fontSize: 15,
                            lineHeight: 28,
                            fontFamily: 'JetBrains-Regular',
                        }}
                        tagsStyles={{
                            body: {
                                color: theme.textBright,
                                fontFamily: 'JetBrains-Regular',
                            },
                            p: {
                                color: theme.textBright,
                                fontSize: 15,
                                lineHeight: 28,
                                marginBottom: 12,
                                fontFamily: 'JetBrains-Regular',
                            },
                            h1: {
                                color: theme.primary,
                                fontSize: 24,
                                textTransform: 'capitalize',
                                marginBottom: 14,
                                fontFamily: 'JetBrains-Bold',
                                letterSpacing: 0.5,
                            },
                            h2: {
                                color: theme.secondary,
                                fontSize: 20,
                                marginBottom: 12,
                                fontFamily: 'JetBrains-Bold',
                            },
                            strong: {
                                color: theme.textBright,
                                fontFamily: 'JetBrains-Bold',
                            },
                            em: {
                                fontStyle: 'italic',
                            },
                            ul: { marginVertical: 12 },
                            ol: { marginVertical: 12 },
                            li: {
                                color: theme.textBright,
                                marginBottom: 8,
                                fontFamily: 'JetBrains-Regular',
                            },
                            blockquote: {
                                borderLeftWidth: 3,
                                borderLeftColor: theme.primary,
                                paddingLeft: 14,
                                opacity: 0.85,
                                marginVertical: 14,
                            },
                            code: {
                                backgroundColor: theme.surface,
                                color: theme.warning,
                                paddingHorizontal: 6,
                                paddingVertical: 3,
                                borderRadius: 3,
                                fontFamily: 'JetBrains-Regular',
                            },
                            a: {
                                color: theme.primary,
                                textDecorationLine: 'none',
                            },
                        }}
                    />
                </View>
            </ScrollView>
            </SafeAreaView>
        </View>
    )
}

const createStyles = (theme: any) =>
    StyleSheet.create({
        background: {
            flex: 1,
            backgroundColor: theme.background,
        },

        container: {
            flex: 1,
            backgroundColor: 'transparent',
        },

        loaderContainer: {
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center',
            backgroundColor: theme.background,
        },

        emptyText: {
            color: theme.textBright,
            fontSize: 14,
            fontFamily: 'JetBrains-Regular',
            letterSpacing: 0.5,
        },

        header: {
            paddingHorizontal: 18,
            paddingVertical: 14,
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
        },

        headerAccentLine: {
            height: 1,
            marginHorizontal: 18,
            backgroundColor: theme.primary,
            opacity: 0.2,
            marginBottom: 4,
        },

        iconButton: {
            width: 40,
            height: 40,
            borderRadius: 4,
            backgroundColor: theme.surface,
            justifyContent: 'center',
            alignItems: 'center',
            borderWidth: 1,
            borderColor: theme.border,
        },

        content: {
            flex: 1,
            paddingHorizontal: 20,
        },

        title: {
            color: theme.textBright,
            fontSize: 28,
            lineHeight: 38,
            fontFamily: 'JetBrains-Bold',
            marginTop: 16,
            letterSpacing: 0.3,
        },

        metaRow: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: 10,
            marginTop: 10,
            marginBottom: 24,
        },

        metaDivider: {
            width: 24,
            height: 2,
            backgroundColor: theme.primary,
            opacity: 0.6,
        },

        date: {
            color: theme.textBright,
            fontSize: 11,
            fontFamily: 'JetBrains-Regular',
            letterSpacing: 0.5,
        },

        htmlContainer: {
            borderTopWidth: 1,
            borderTopColor: theme.border,
            paddingTop: 20,
        },
    })
