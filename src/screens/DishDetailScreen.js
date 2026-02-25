import React, { useState, useLayoutEffect, useContext } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Modal, Alert, useWindowDimensions } from 'react-native';
import { useSQLiteContext } from 'expo-sqlite';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AuthContext } from '../context/AuthContext';
import { LanguageContext } from '../context/LanguageContext';
import { getLocalizedText, getLocalizedCategory } from '../utils/localization';

export default function DishDetailScreen({ route, navigation }) {
    const { dish } = route.params;
    const db = useSQLiteContext();
    const [activeIndex, setActiveIndex] = useState(0);
    const [fullscreenIndex, setFullscreenIndex] = useState(null);
    const insets = useSafeAreaInsets();
    const { language } = useContext(LanguageContext);
    const { isAdmin } = useContext(AuthContext);

    const { width, height } = useWindowDimensions();
    const galleryHeight = height * 0.5;

    useLayoutEffect(() => {
        navigation.setOptions({
            headerRight: () => isAdmin ? (
                <View style={{ flexDirection: 'row', gap: 16 }}>
                    <TouchableOpacity onPress={() => navigation.navigate('AddDish', { dishToEdit: dish })}>
                        <Ionicons name="pencil" size={24} color="#a855f7" />
                    </TouchableOpacity>
                    <TouchableOpacity onPress={handleDelete}>
                        <Ionicons name="trash" size={24} color="#FF3B30" />
                    </TouchableOpacity>
                </View>
            ) : null,
        });
    }, [navigation, dish, isAdmin]);

    const handleDelete = () => {
        Alert.alert(
            "Delete Item",
            `Are you sure you want to delete "${dish.name}"?`,
            [
                { text: "Cancel", style: "cancel" },
                {
                    text: "Delete",
                    style: "destructive",
                    onPress: () => {
                        db.runSync('DELETE FROM dishes WHERE id = ?', [dish.id]);
                        navigation.navigate('Home');
                    }
                }
            ]
        );
    };

    const images = dish.images && Array.isArray(dish.images) ? dish.images : [];

    const handleScroll = (event) => {
        const slideSize = event.nativeEvent.layoutMeasurement.width;
        const index = event.nativeEvent.contentOffset.x / slideSize;
        setActiveIndex(Math.round(index));
    };

    return (
        <ScrollView style={styles.container} contentContainerStyle={[styles.contentContainer, { paddingBottom: insets.bottom + 40, paddingLeft: insets.left, paddingRight: insets.right }]}>
            <View style={[styles.galleryContainer, { height: galleryHeight }]}>
                {images.length > 0 ? (
                    <ScrollView
                        horizontal
                        pagingEnabled
                        showsHorizontalScrollIndicator={false}
                        onScroll={handleScroll}
                        scrollEventThrottle={16}
                        style={styles.galleryScroll}
                    >
                        {images.map((imgUri, idx) => (
                            <TouchableOpacity key={idx} activeOpacity={0.9} onPress={() => setFullscreenIndex(idx)}>
                                <Image
                                    source={{ uri: imgUri }}
                                    style={[styles.galleryImage, { width, height: galleryHeight }]}
                                    contentFit="cover"
                                    transition={500}
                                />
                            </TouchableOpacity>
                        ))}
                    </ScrollView>
                ) : isAdmin ? (
                    <TouchableOpacity
                        style={styles.noImageContainer}
                        activeOpacity={0.7}
                        onPress={() => navigation.navigate('AddDish', { dishToEdit: dish })}
                    >
                        <Ionicons name="add-circle-outline" size={80} color="#a855f7" />
                        <Text style={[styles.noImageText, { color: '#a855f7' }]}>
                            {language === 'de' ? 'Bild hinzufügen' : 'Add Image'}
                        </Text>
                    </TouchableOpacity>
                ) : (
                    <View style={styles.noImageContainer}>
                        <Ionicons name="image-outline" size={80} color="#444" />
                        <Text style={styles.noImageText}>{language === 'de' ? 'Keine Bilder verfügbar' : 'No images available'}</Text>
                    </View>
                )}

                {/* Indicators */}
                {images.length > 1 && (
                    <View style={styles.indicatorContainer}>
                        {images.map((_, i) => (
                            <View
                                key={i}
                                style={[styles.indicator, activeIndex === i ? styles.activeIndicator : null]}
                            />
                        ))}
                    </View>
                )}
            </View>

            <View style={styles.detailsContainer}>
                <Text style={styles.title}>{dish.name}</Text>

                {dish.ingredients ? (
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>{language === 'de' ? 'Zutaten & Preis' : "Ingredients & Price"}</Text>
                        <Text style={styles.sectionContent}>{dish.ingredients}</Text>
                    </View>
                ) : null}

                {getLocalizedText(dish.description, language) ? (
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>{language === 'de' ? 'Beschreibung' : 'Description'}</Text>
                        <Text style={styles.sectionContent}>{getLocalizedText(dish.description, language)}</Text>
                    </View>
                ) : null}
            </View>

            {/* Fullscreen Image Modal */}
            <Modal
                visible={fullscreenIndex !== null}
                transparent={true}
                onRequestClose={() => setFullscreenIndex(null)}
                animationType="fade"
            >
                <View style={styles.modalContainer}>
                    <TouchableOpacity
                        style={[styles.closeModalButton, { top: Math.max(insets.top + 20, 40) }]}
                        onPress={() => setFullscreenIndex(null)}
                    >
                        <Ionicons name="close-circle" size={40} color="#fff" />
                    </TouchableOpacity>
                    {fullscreenIndex !== null && (
                        <ScrollView
                            horizontal
                            pagingEnabled
                            showsHorizontalScrollIndicator={false}
                            contentOffset={{ x: fullscreenIndex * width, y: 0 }}
                            style={styles.fullscreenScroll}
                        >
                            {images.map((imgUri, idx) => (
                                <View key={idx} style={{ width, height, justifyContent: 'center', alignItems: 'center' }}>
                                    <Image
                                        source={{ uri: imgUri }}
                                        style={styles.fullscreenImage}
                                        contentFit="contain"
                                    />
                                </View>
                            ))}
                        </ScrollView>
                    )}
                </View>
            </Modal>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F9FAFB',
    },
    contentContainer: {
        paddingBottom: 40,
    },
    galleryContainer: {
        width: '100%',
        backgroundColor: '#FFFFFF',
        position: 'relative',
    },
    galleryScroll: {
        flex: 1,
    },
    galleryImage: {
    },
    noImageContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    noImageText: {
        color: '#9CA3AF',
        marginTop: 12,
        fontSize: 18,
    },
    indicatorContainer: {
        position: 'absolute',
        bottom: 20,
        width: '100%',
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
    },
    indicator: {
        width: 10,
        height: 10,
        borderRadius: 5,
        backgroundColor: 'rgba(0,0,0,0.2)',
        marginHorizontal: 6,
    },
    activeIndicator: {
        backgroundColor: '#a855f7', // Purple for active
        width: 12,
        height: 12,
    },
    detailsContainer: {
        padding: 32,
        maxWidth: 800, // Limit width on very large tablets to maintain readability
        alignSelf: 'center',
        width: '100%',
    },
    title: {
        fontSize: 42,
        fontWeight: 'bold',
        color: '#a855f7',
        marginBottom: 24,
    },
    section: {
        marginBottom: 32,
    },
    sectionTitle: {
        fontSize: 22,
        fontWeight: '600',
        color: '#111111',
        marginBottom: 12,
        textTransform: 'uppercase',
        letterSpacing: 2,
    },
    sectionContent: {
        fontSize: 18,
        color: '#4B5563',
        lineHeight: 28,
    },
    modalContainer: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.9)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    fullscreenScroll: {
        flex: 1,
    },
    fullscreenImage: {
        width: '100%',
        height: '100%',
    },
    closeModalButton: {
        position: 'absolute',
        right: 20,
        zIndex: 10,
    }
});
