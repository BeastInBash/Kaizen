import { useTheme } from '@/libs/hooks/useTheme'
import { NotesStorage } from '@/libs/notes-storage'
import { Note } from '@/types/notes'
import { Ionicons } from '@expo/vector-icons'
import { router, useLocalSearchParams } from 'expo-router'
import { useEffect, useMemo, useRef, useState } from 'react'
import Toast from 'react-native-toast-message'
import {
    ActivityIndicator,
    KeyboardAvoidingView,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { actions, RichEditor, RichToolbar } from 'react-native-pell-rich-editor'
import * as Crypto from 'expo-crypto'
import AnimatedBackground from '@/components/AnimatedBackground'

export default function Editor() {
    const { theme, mode } = useTheme()
    const styles = useMemo(() => createStyles(theme), [theme])

    const { id } = useLocalSearchParams<{ id?: string }>()
    const isEditing = !!id

    const richText = useRef<RichEditor>(null)
    const [title, setTitle] = useState('')
    const [content, setContent] = useState('')
    const [originalNote, setOriginalNote] = useState<Note | null>(null)
    const [loading, setLoading] = useState(isEditing)

    useEffect(() => {
        if (!isEditing) return
        let cancelled = false
        ;(async () => {
            try {
                const notes = await NotesStorage.getNotes()
                const found = notes.find((n) => n.id === id)
                if (!cancelled && found) {
                    setOriginalNote(found)
                    setTitle(found.title)
                    setContent(found.content)
                }
            } catch (error) {
                console.error(error)
            } finally {
                if (!cancelled) setLoading(false)
            }
        })()
        return () => { cancelled = true }
    }, [id, isEditing])

    const handleSave = async () => {
        try {
            if (!title.trim()) {
                Toast.show({
                    type: 'error',
                    text1: 'Validation Error',
                    text2: 'Title missing',
                })
                return
            }

            if (!content.trim()) {
                Toast.show({
                    type: 'error',
                    text1: 'Validation Error',
                    text2: 'Please write some content',
                })
                return
            }

            if (isEditing && originalNote) {
                const updated: Note = {
                    ...originalNote,
                    title,
                    content,
                    updatedAt: new Date().toISOString(),
                }
                await NotesStorage.updateNote(updated)
                Toast.show({
                    type: 'success',
                    text1: 'Updated',
                    text2: 'Scroll rewritten successfully',
                })
            } else {
                const note: Note = {
                    id: Crypto.randomUUID(),
                    title,
                    content,
                    createdAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString(),
                }
                await NotesStorage.addNote(note)
                Toast.show({
                    type: 'success',
                    text1: 'Saved',
                    text2: 'Scroll sealed successfully',
                })
            }

            router.back()
        } catch (error) {
            console.error(error)
            Toast.show({
                type: 'error',
                text1: 'Error',
                text2: 'Failed to save scroll',
            })
        }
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
                <KeyboardAvoidingView
                    style={{ flex: 1 }}
                    behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                >
                    <View style={styles.header}>
                        <Pressable
                            style={styles.iconButton}
                            onPress={() => router.back()}
                        >
                            <Ionicons
                                name="arrow-back"
                                size={18}
                                color={theme.textBright}
                            />
                        </Pressable>

                        <View style={styles.headerCenter}>
                            <View style={styles.logoDiamond} />
                            <Text style={styles.heading}>
                                {isEditing ? 'Edit Scroll' : 'New Scroll'}
                            </Text>
                        </View>

                        <Pressable style={styles.saveButton} onPress={handleSave}>
                            <Ionicons
                                name="checkmark"
                                size={18}
                                color="#ffffff"
                            />
                        </Pressable>
                    </View>

                    <View style={styles.headerAccentLine} />

                    {loading ? (
                        <View style={styles.loaderContainer}>
                            <ActivityIndicator
                                size="large"
                                color={theme.primary}
                            />
                        </View>
                    ) : (
                        <>
                            <RichToolbar
                                editor={richText}
                                selectedIconTint={theme.primary}
                                iconTint={theme.text}
                                actions={[
                                    actions.undo,
                                    actions.redo,
                                    actions.setBold,
                                    actions.setItalic,
                                    actions.insertBulletsList,
                                    actions.insertOrderedList,
                                    actions.heading1,
                                    actions.heading2,
                                    actions.insertLink,
                                    actions.keyboard,
                                ]}
                                style={styles.toolbar}
                            />

                            <ScrollView
                                style={styles.content}
                                keyboardShouldPersistTaps="handled"
                                showsVerticalScrollIndicator={false}
                            >
                                <TextInput
                                    style={styles.titleInput}
                                    placeholder="Scroll title..."
                                    placeholderTextColor={theme.text}
                                    value={title}
                                    onChangeText={setTitle}
                                />

                                <View style={styles.editorContainer}>
                                    <RichEditor
                                        ref={richText}
                                        placeholder="Begin your chronicle..."
                                        onChange={setContent}
                                        initialContentHTML={content}
                                        style={styles.editor}
                                        initialHeight={400}
                                        editorStyle={{
                                            backgroundColor: theme.surface,
                                            color: theme.textBright,
                                            caretColor: theme.primary,
                                            placeholderColor: theme.text,
                                            contentCSSText: `
                                                font-size: 14px;
                                                color: ${theme.textBright};
                                                padding: 16px;
                                                line-height: 26px;
                                                background-color: ${theme.surface};
                                                font-family: monospace;
                                            `,
                                        }}
                                    />
                                </View>
                            </ScrollView>
                        </>
                    )}
                </KeyboardAvoidingView>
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

        header: {
            paddingHorizontal: 18,
            paddingVertical: 14,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
        },

        headerCenter: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: 8,
        },

        logoDiamond: {
            width: 7,
            height: 7,
            backgroundColor: theme.primary,
            transform: [{ rotate: '45deg' }],
        },

        headerAccentLine: {
            height: 1,
            marginHorizontal: 18,
            backgroundColor: theme.primary,
            opacity: 0.2,
            marginBottom: 4,
        },

        heading: {
            color: theme.textBright,
            fontSize: 14,
            fontFamily: 'JetBrains-Bold',
            letterSpacing: 0.5,
        },

        iconButton: {
            width: 40,
            height: 40,
            borderRadius: 4,
            backgroundColor: theme.surface,
            alignItems: 'center',
            justifyContent: 'center',
            borderWidth: 1,
            borderColor: theme.border,
        },

        saveButton: {
            width: 40,
            height: 40,
            borderRadius: 4,
            backgroundColor: theme.primary,
            alignItems: 'center',
            justifyContent: 'center',
            shadowColor: theme.primary,
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.4,
            shadowRadius: 10,
            elevation: 6,
        },

        content: {
            flex: 1,
            paddingHorizontal: 18,
            paddingTop: 4,
        },

        loaderContainer: {
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center',
        },

        titleInput: {
            color: theme.textBright,
            fontSize: 20,
            fontFamily: 'JetBrains-Bold',
            marginBottom: 12,
            marginTop: 12,
            letterSpacing: 0.3,
        },

        editorContainer: {
            minHeight: 500,
            borderRadius: 4,
            overflow: 'hidden',
            borderWidth: 1,
            borderColor: theme.border,
            backgroundColor: theme.surface,
        },

        editor: {
            backgroundColor: theme.surface,
        },

        toolbar: {
            backgroundColor: theme.surface,
            borderBottomWidth: 1,
            borderBottomColor: theme.border,
            paddingVertical: 6,
            marginHorizontal: 18,
            marginTop: 6,
            borderRadius: 4,
            borderTopWidth: 1,
            borderLeftWidth: 1,
            borderRightWidth: 1,
            borderTopColor: theme.border,
            borderLeftColor: theme.border,
            borderRightColor: theme.border,
        },
    })
