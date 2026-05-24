import { useTheme } from '@/libs/hooks/useTheme'
import { NotesStorage } from '@/libs/notes-storage'
import { UserStorage, User } from '@/libs/user-storage'
import { Note } from '@/types/notes'
import { Ionicons } from '@expo/vector-icons'
import { router, useFocusEffect } from 'expo-router'
import { useState, useEffect, useCallback, useMemo, memo } from 'react'
import Modal from 'react-native-modal'
import {
    View,
    StyleSheet,
    Text,
    Image,
    TextInput,
    FlatList,
    Pressable,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import Animated, {
    useAnimatedStyle,
    useSharedValue,
    withSpring,
} from 'react-native-reanimated'
import AnimatedBackground from '@/components/AnimatedBackground'

type NoteCardProps = {
    item: Note
    theme: any
    onPress: (id: string) => void
    onDeletePress: (item: Note) => void
}

const NoteCard = memo(function NoteCard({ item, theme, onPress, onDeletePress }: NoteCardProps) {
    const scale = useSharedValue(1)
    const cardStyle = useAnimatedStyle(() => ({
        transform: [{ scale: scale.value }],
    }))
    const styles = useMemo(() => createCardStyles(theme), [theme])

    return (
        <Animated.View style={cardStyle}>
            <Pressable
                style={styles.card}
                onPress={() => onPress(item.id)}
                // eslint-disable-next-line react-hooks/immutability
                onPressIn={() => { scale.value = withSpring(0.97, { damping: 20, stiffness: 400 }) }}
                // eslint-disable-next-line react-hooks/immutability
                onPressOut={() => { scale.value = withSpring(1, { damping: 15, stiffness: 200 }) }}
            >
                <View style={styles.accentBar} />
                <View style={styles.inner}>
                    <View style={styles.cardHeader}>
                        <View style={styles.iconBox}>
                            <Ionicons
                                name="document-text-outline"
                                size={14}
                                color={theme.secondary}
                            />
                        </View>
                        <Pressable
                            onPress={() => onDeletePress(item)}
                            style={styles.menuButton}
                            hitSlop={8}
                        >
                            <Ionicons
                                name="ellipsis-horizontal"
                                size={14}
                                color={theme.text}
                            />
                        </Pressable>
                    </View>

                    <Text style={styles.noteTitle} numberOfLines={1}>
                        {item.title}
                    </Text>

                    <Text style={styles.noteDescription} numberOfLines={2}>
                        {item.content?.replace(/<[^>]*>/g, '').slice(0, 120)}
                    </Text>

                    <View style={styles.noteFooter}>
                        <Text style={styles.noteDate}>
                            {new Date(item.createdAt).toLocaleDateString()}
                        </Text>
                        <View style={styles.tag}>
                            <Text style={styles.tagText}>scroll</Text>
                        </View>
                    </View>
                </View>
            </Pressable>
        </Animated.View>
    )
})

const EmptyState = memo(function EmptyState({ theme }: { theme: any }) { return (
    <View style={{ marginTop: 80, alignItems: 'center', gap: 12 }}>
        <Text style={{ color: theme.border, fontSize: 52 }}>巻</Text>
        <Text
            style={{
                color: theme.textBright,
                fontSize: 14,
                fontFamily: 'JetBrains-Bold',
                letterSpacing: 1,
            }}
        >
            No Scrolls Found
        </Text>
        <Text
            style={{
                color: theme.text,
                fontSize: 11,
                fontFamily: 'JetBrains-Regular',
                letterSpacing: 0.5,
            }}
        >
            Tap + to begin your chronicles
        </Text>
    </View>
)})

export default function Home() {
    const { theme, mode, toggleTheme } = useTheme()
    const styles = useMemo(() => createStyles(theme, mode), [theme, mode])

    const [search, setSearch] = useState('')
    const [deleteModal, setDeleteModal] = useState(false)
    const [profileModal, setProfileModal] = useState(false)
    const [selectedNote, setSelectedNote] = useState<any>(null)
    const [notes, setNotes] = useState<Note[]>([])
    const [user, setUser] = useState<User | null>(null)

    useEffect(() => {
        UserStorage.getUser().then(setUser)
    }, [])

    useFocusEffect(
        useCallback(() => {
            NotesStorage.getNotes()
                .then(setNotes)
                .catch(console.error)
        }, [])
    )

    const filteredNotes = useMemo(() => {
        if (!search.trim()) return notes
        const query = search.toLowerCase()
        return notes.filter((note) => {
            const plainContent =
                note.content?.replace(/<[^>]*>/g, '').toLowerCase() ?? ''
            return (
                note.title?.toLowerCase().includes(query) ||
                plainContent.includes(query)
            )
        })
    }, [notes, search])

    const handleDelete = async () => {
        try {
            if (!selectedNote) return
            await NotesStorage.deleteNote(selectedNote.id)
            setNotes((prev) => prev.filter((n) => n.id !== selectedNote.id))
            setDeleteModal(false)
        } catch (error) {
            console.error(error)
        }
    }

    const handleLogout = async () => {
        await UserStorage.removeUser()
        setProfileModal(false)
        router.replace('/sign-in')
    }

    const handleNotePress = useCallback((id: string) => {
        router.push(`/notes/${id}`)
    }, [])

    const handleNoteDeletePress = useCallback((item: Note) => {
        setSelectedNote(item)
        setDeleteModal(true)
    }, [])

    const renderItem = useCallback(
        ({ item }: { item: Note }) => (
            <NoteCard
                item={item}
                theme={theme}
                onPress={handleNotePress}
                onDeletePress={handleNoteDeletePress}
            />
        ),
        [theme, handleNotePress, handleNoteDeletePress]
    )

    return (
        <View style={styles.background}>
            <AnimatedBackground
                primaryColor={theme.primary}
                secondaryColor={theme.secondary}
                mode={mode}
            />
            <SafeAreaView style={styles.safeArea}>
                <View style={styles.header}>
                    <View style={styles.headerLeft}>
                        <View style={styles.logoDiamond} />
                        <Text style={styles.heading}>
                            Welcome{' '}
                            <Text style={{ color: theme.primary }}>
                                {user?.username}
                            </Text>
                        </Text>
                    </View>

                    <View style={styles.headerRight}>
                        <Pressable style={styles.iconButton} onPress={toggleTheme}>
                            <Ionicons
                                name={mode === 'dark' ? 'sunny' : 'moon'}
                                size={18}
                                color={theme.textBright}
                            />
                        </Pressable>

                        <Pressable
                            style={styles.avatarWrapper}
                            onPress={() => setProfileModal(true)}
                        >
                            <Image
                                source={require('../../assets/images/pfp.png')}
                                style={styles.avatar}
                            />
                        </Pressable>
                    </View>
                </View>

                <View style={styles.headerAccentLine} />

                <View style={styles.searchContainer}>
                    <Ionicons name="search" size={16} color={theme.text} />
                    <TextInput
                        style={styles.searchInput}
                        placeholder="Search scrolls..."
                        placeholderTextColor={theme.text}
                        onChangeText={setSearch}
                        value={search}
                    />
                </View>

                <FlatList
                    data={filteredNotes}
                    renderItem={renderItem}
                    keyExtractor={(item) => item.id}
                    contentContainerStyle={styles.listContent}
                    showsVerticalScrollIndicator={false}
                    initialNumToRender={8}
                    maxToRenderPerBatch={5}
                    windowSize={10}
                    removeClippedSubviews
                    ListEmptyComponent={<EmptyState theme={theme} />}
                />

                <Pressable
                    style={styles.fab}
                    onPress={() => router.push('/editor')}
                >
                    <Ionicons name="add" size={26} color="#ffffff" />
                </Pressable>

                <Modal
                    isVisible={deleteModal}
                    onBackdropPress={() => setDeleteModal(false)}
                >
                    <View style={styles.modalContainer}>
                        <View style={styles.modalAccentLine} />
                        <Text style={styles.modalTitle}>Delete Scroll</Text>
                        <Text style={styles.modalText}>
                            This scroll will be lost to the void. Proceed?
                        </Text>
                        <View style={styles.modalActions}>
                            <Pressable
                                style={styles.cancelButton}
                                onPress={() => setDeleteModal(false)}
                            >
                                <Text style={styles.cancelText}>Cancel</Text>
                            </Pressable>

                            <Pressable
                                style={styles.deleteButton}
                                onPress={handleDelete}
                            >
                                <Text style={styles.deleteText}>Delete</Text>
                            </Pressable>
                        </View>
                    </View>
                </Modal>

                <Modal
                    isVisible={profileModal}
                    onBackdropPress={() => setProfileModal(false)}
                >
                    <View style={styles.profileModal}>
                        <View style={styles.modalAccentLine} />
                        <Image
                            source={require('../../assets/images/pfp.png')}
                            style={styles.profileImage}
                        />

                        <Text style={styles.profileName}>{user?.username}</Text>

                        <Pressable
                            style={styles.logoutButton}
                            onPress={handleLogout}
                        >
                            <Ionicons
                                name="log-out-outline"
                                size={16}
                                color="#fff"
                            />
                            <Text style={styles.logoutText}>Logout</Text>
                        </Pressable>
                    </View>
                </Modal>
            </SafeAreaView>
        </View>
    )
}

function createCardStyles(theme: any) {
    return StyleSheet.create({
        card: {
            backgroundColor: theme.surface,
            borderRadius: 4,
            borderWidth: 1,
            borderColor: theme.border,
            overflow: 'hidden',
        },
        accentBar: {
            position: 'absolute',
            left: 0,
            top: 0,
            bottom: 0,
            width: 3,
            backgroundColor: theme.primary,
        },
        inner: {
            padding: 16,
            paddingLeft: 18,
            backgroundColor: 'transparent',
        },
        cardHeader: {
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
        },
        iconBox: {
            width: 30,
            height: 30,
            borderRadius: 3,
            backgroundColor: theme.background,
            justifyContent: 'center',
            alignItems: 'center',
            borderWidth: 1,
            borderColor: theme.border,
        },
        menuButton: {
            width: 30,
            height: 30,
            borderRadius: 3,
            backgroundColor: theme.background,
            justifyContent: 'center',
            alignItems: 'center',
            borderWidth: 1,
            borderColor: theme.border,
        },
        noteTitle: {
            color: theme.textBright,
            fontSize: 14,
            marginTop: 11,
            fontFamily: 'JetBrains-Bold',
            letterSpacing: 0.3,
        },
        noteDescription: {
            color: theme.text,
            marginTop: 5,
            lineHeight: 19,
            fontSize: 12,
            fontFamily: 'JetBrains-Regular',
        },
        noteFooter: {
            marginTop: 12,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
        },
        noteDate: {
            color: theme.text,
            fontSize: 10,
            fontFamily: 'JetBrains-Regular',
            letterSpacing: 0.3,
        },
        tag: {
            paddingHorizontal: 7,
            paddingVertical: 3,
            borderRadius: 2,
            borderWidth: 1,
            borderColor: theme.primary,
        },
        tagText: {
            color: theme.primary,
            fontSize: 9,
            fontFamily: 'JetBrains-Medium',
            letterSpacing: 1.5,
            textTransform: 'uppercase',
        },
    })
}

const createStyles = (theme: any, mode: string) =>
    StyleSheet.create({
        background: {
            flex: 1,
            backgroundColor: theme.background,
        },

        safeArea: {
            flex: 1,
            paddingHorizontal: 18,
        },

        header: {
            marginTop: 12,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingBottom: 14,
        },

        headerAccentLine: {
            height: 1,
            backgroundColor: theme.primary,
            opacity: 0.2,
            marginBottom: 18,
        },

        headerLeft: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: 10,
        },

        logoDiamond: {
            width: 8,
            height: 8,
            backgroundColor: theme.primary,
            transform: [{ rotate: '45deg' }],
        },

        heading: {
            color: theme.textBright,
            fontSize: 15,
            fontFamily: 'JetBrains-Bold',
            letterSpacing: 0.3,
        },

        headerRight: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: 10,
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

        avatarWrapper: {
            width: 40,
            height: 40,
            borderRadius: 4,
            overflow: 'hidden',
            borderWidth: 1,
            borderColor: theme.primary,
        },

        avatar: {
            width: '100%',
            height: '100%',
        },

        searchContainer: {
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: theme.surface,
            borderRadius: 4,
            paddingHorizontal: 14,
            borderWidth: 1,
            borderColor: theme.border,
            height: 48,
            gap: 10,
            marginBottom: 4,
        },

        searchInput: {
            flex: 1,
            color: theme.textBright,
            fontSize: 13,
            fontFamily: 'JetBrains-Regular',
        },

        listContent: {
            paddingTop: 16,
            paddingBottom: 110,
            gap: 10,
        },

        fab: {
            position: 'absolute',
            bottom: 28,
            right: 18,
            width: 54,
            height: 54,
            borderRadius: 4,
            backgroundColor: theme.primary,
            justifyContent: 'center',
            alignItems: 'center',
            shadowColor: theme.primary,
            shadowOffset: { width: 0, height: 0 },
            shadowOpacity: 0.55,
            shadowRadius: 16,
            elevation: 10,
        },

        modalContainer: {
            backgroundColor: theme.surface,
            borderRadius: 4,
            padding: 24,
            borderWidth: 1,
            borderColor: theme.border,
            overflow: 'hidden',
        },

        modalAccentLine: {
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: 2,
            backgroundColor: theme.primary,
            opacity: 0.7,
        },

        modalTitle: {
            color: theme.textBright,
            fontSize: 18,
            fontFamily: 'JetBrains-Bold',
            marginTop: 6,
            letterSpacing: 0.5,
        },

        modalText: {
            color: theme.text,
            marginTop: 10,
            lineHeight: 22,
            fontSize: 12,
            fontFamily: 'JetBrains-Regular',
        },

        modalActions: {
            flexDirection: 'row',
            justifyContent: 'flex-end',
            gap: 10,
            marginTop: 22,
        },

        cancelButton: {
            paddingHorizontal: 16,
            paddingVertical: 10,
            borderRadius: 4,
            backgroundColor: theme.background,
            borderWidth: 1,
            borderColor: theme.border,
        },

        deleteButton: {
            paddingHorizontal: 16,
            paddingVertical: 10,
            borderRadius: 4,
            backgroundColor: theme.error,
        },

        cancelText: {
            color: theme.textBright,
            fontSize: 12,
            fontFamily: 'JetBrains-Medium',
            letterSpacing: 0.5,
        },

        deleteText: {
            color: '#fff',
            fontSize: 12,
            fontFamily: 'JetBrains-Medium',
            letterSpacing: 0.5,
        },

        profileModal: {
            backgroundColor: theme.surface,
            borderRadius: 4,
            padding: 28,
            alignItems: 'center',
            borderWidth: 1,
            borderColor: theme.border,
            overflow: 'hidden',
        },

        profileImage: {
            width: 76,
            height: 76,
            borderRadius: 4,
            borderWidth: 2,
            borderColor: theme.primary,
            marginTop: 10,
        },

        profileName: {
            color: theme.textBright,
            fontSize: 16,
            marginTop: 14,
            fontFamily: 'JetBrains-Bold',
            letterSpacing: 0.5,
        },

        logoutButton: {
            marginTop: 22,
            backgroundColor: theme.error,
            paddingHorizontal: 18,
            paddingVertical: 11,
            borderRadius: 4,
            flexDirection: 'row',
            alignItems: 'center',
            gap: 8,
        },

        logoutText: {
            color: '#fff',
            fontSize: 12,
            fontFamily: 'JetBrains-Bold',
            letterSpacing: 0.5,
        },
    })
