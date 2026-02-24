import React, { useState, useLayoutEffect, useCallback, useContext } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity, TextInput, ScrollView, useWindowDimensions } from 'react-native';
import { useSQLiteContext } from 'expo-sqlite';
import { useFocusEffect } from '@react-navigation/native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AuthContext } from '../context/AuthContext';
import { LanguageContext } from '../context/LanguageContext';
import { getLocalizedText, getLocalizedCategory } from '../utils/localization';

export default function HomeScreen({ navigation }) {
    const db = useSQLiteContext();
    const insets = useSafeAreaInsets();
    const [dishes, setDishes] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [categories, setCategories] = useState(['All']);
    const [selectedCategory, setSelectedCategory] = useState('All');
    const { language } = useContext(LanguageContext);
    const { isAdmin } = useContext(AuthContext);

    // Dynamically calculate grid to support orientation/resizing
    const { width } = useWindowDimensions();
    // Aim for cards roughly 220px wide
    const numColumns = Math.max(1, Math.floor((width - 32) / 220));
    // Provide exact width spacing accounting for the grid gap
    const cardWidth = (width - 32 - (numColumns - 1) * 16) / numColumns;

    useLayoutEffect(() => {
        navigation.setOptions({
            headerLeft: () => (
                <TouchableOpacity style={styles.iconButton} onPress={() => navigation.navigate('Settings')}>
                    <Ionicons name="settings-outline" size={24} color="#a855f7" />
                </TouchableOpacity>
            ),
            headerRight: () => isAdmin ? (
                <TouchableOpacity style={styles.addButton} onPress={() => navigation.navigate('AddDish')}>
                    <Ionicons name="add" size={24} color="#fff" />
                    <Text style={styles.addButtonText}>{language === 'de' ? 'Hinzufügen' : 'Add Item'}</Text>
                </TouchableOpacity>
            ) : null,
        });
    }, [navigation, language, isAdmin]);

    const loadDishes = useCallback(() => {
        try {
            const allDishes = db.getAllSync('SELECT * FROM dishes ORDER BY id DESC');
            let uniqueCategories = new Set();

            // Parse images back from JSON and extract category
            const formatted = allDishes.map(d => {
                let category = 'Uncategorized';
                if (d.description && d.description.startsWith('Category:')) {
                    const firstLine = d.description.split('\n')[0];
                    category = firstLine.replace('Category:', '').trim();
                }
                uniqueCategories.add(category);

                return {
                    ...d,
                    category,
                    images: d.images ? JSON.parse(d.images) : []
                };
            });

            const sortedCats = Array.from(uniqueCategories).filter(c => c !== 'Uncategorized').sort();
            if (uniqueCategories.has('Uncategorized')) sortedCats.push('Uncategorized');
            setCategories(['All', ...sortedCats]);
            setDishes(formatted);
        } catch (e) {
            console.log('Error loading dishes:', e);
        }
    }, [db]);

    useFocusEffect(
        useCallback(() => {
            loadDishes();
        }, [loadDishes])
    );

    const renderItem = ({ item }) => {
        const primaryImage = item.images.length > 0 ? item.images[0] : null;
        const locDesc = getLocalizedText(item.description, language);

        return (
            <TouchableOpacity
                style={[styles.card, { width: cardWidth }]}
                onPress={() => navigation.navigate('DishDetail', { dish: item })}
                activeOpacity={0.9}
            >
                {primaryImage ? (
                    <Image source={{ uri: primaryImage }} style={[styles.cardImage, { height: cardWidth * 0.75 }]} contentFit="cover" transition={300} />
                ) : (
                    <View style={[styles.cardImage, styles.noImage, { height: cardWidth * 0.75 }]}>
                        <Ionicons name="restaurant-outline" size={40} color="#666" />
                    </View>
                )}
                <View style={styles.cardContent}>
                    <Text style={styles.cardTitle} numberOfLines={1}>{item.name}</Text>
                    {locDesc ? (
                        <Text style={styles.cardDescription} numberOfLines={2}>{locDesc}</Text>
                    ) : null}
                </View>
            </TouchableOpacity>
        );
    };

    const filteredDishes = dishes.filter(d => {
        const matchesSearch = d.name.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesCategory = selectedCategory === 'All' || d.category === selectedCategory;
        return matchesSearch && matchesCategory;
    });

    return (
        <View style={[styles.container, { paddingLeft: insets.left, paddingRight: insets.right }]}>
            <View style={[styles.searchContainer, { marginTop: Math.max(16, insets.top) }]}>
                <Ionicons name="search" size={20} color="#666" style={styles.searchIcon} />
                <TextInput
                    style={styles.searchInput}
                    placeholder={language === 'de' ? "Suchen..." : "Search menu items..."}
                    placeholderTextColor="#666"
                    value={searchQuery}
                    onChangeText={setSearchQuery}
                />
            </View>
            <View>
                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    style={styles.categoriesScroll}
                    contentContainerStyle={styles.categoriesContent}
                >
                    {categories.map((cat, idx) => (
                        <TouchableOpacity
                            key={idx}
                            style={[styles.categoryChip, selectedCategory === cat && styles.activeCategoryChip]}
                            onPress={() => setSelectedCategory(cat)}
                        >
                            <Text style={[styles.categoryChipText, selectedCategory === cat && styles.activeCategoryChipText]}>{getLocalizedCategory(cat, language)}</Text>
                        </TouchableOpacity>
                    ))}
                </ScrollView>
            </View>
            {filteredDishes.length === 0 ? (
                <View style={[styles.emptyContainer, { paddingBottom: insets.bottom + 32 }]}>
                    <Ionicons name="fast-food-outline" size={60} color="#444" />
                    <Text style={styles.emptyText}>{language === 'de' ? 'Das Menü ist leer.' : 'Menu is empty or no match.'}</Text>
                    <Text style={styles.emptySubText}>{language === 'de' ? 'Fügen Sie Artikel über die Schaltfläche oben hinzu.' : 'Add items using the button above to begin filling out the restaurant\'s menu.'}</Text>
                </View>
            ) : (
                <FlatList
                    data={filteredDishes}
                    extraData={language}
                    key={`list-cols-${numColumns}`}
                    keyExtractor={(item) => item.id.toString()}
                    renderItem={renderItem}
                    numColumns={numColumns}
                    contentContainerStyle={[styles.listContainer, { paddingBottom: insets.bottom + 16 }]}
                    {...(numColumns > 1 ? { columnWrapperStyle: styles.columnWrapper } : {})}
                />
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F9FAFB', // Light elegant background
    },
    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFFFFF',
        marginHorizontal: 16,
        marginBottom: 8,
        paddingHorizontal: 12,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#E5E7EB',
    },
    searchIcon: {
        marginRight: 8,
    },
    searchInput: {
        flex: 1,
        color: '#111111',
        paddingVertical: 12,
        fontSize: 16,
    },
    categoriesScroll: {
        maxHeight: 50,
        marginBottom: 12,
    },
    categoriesContent: {
        paddingHorizontal: 16,
        gap: 8,
        alignItems: 'center',
    },
    categoryChip: {
        paddingVertical: 8,
        paddingHorizontal: 16,
        backgroundColor: '#FFFFFF',
        borderRadius: 20,
        borderWidth: 1,
        borderColor: '#E5E7EB',
    },
    activeCategoryChip: {
        backgroundColor: '#a855f7',
        borderColor: '#a855f7',
    },
    categoryChipText: {
        color: '#6B7280',
        fontSize: 14,
        fontWeight: '600',
    },
    activeCategoryChipText: {
        color: '#ffffff',
    },
    listContainer: {
        padding: 16,
    },
    columnWrapper: {
        justifyContent: 'flex-start',
        gap: 16,
        marginBottom: 16,
    },
    card: {
        backgroundColor: '#FFFFFF', // Light surface
        borderRadius: 12,
        overflow: 'hidden',
        shadowColor: '#000',
        shadowOpacity: 0.3,
        shadowOffset: { width: 0, height: 4 },
        shadowRadius: 6,
        elevation: 5,
    },
    cardImage: {
        width: '100%',
        backgroundColor: '#F3F4F6',
    },
    noImage: {
        justifyContent: 'center',
        alignItems: 'center',
    },
    cardContent: {
        padding: 16,
    },
    cardTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#a855f7', // Purple
        marginBottom: 6,
    },
    cardDescription: {
        fontSize: 15,
        color: '#6B7280',
        lineHeight: 20,
    },
    addButton: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#a855f7',
        paddingVertical: 6,
        paddingHorizontal: 12,
        borderRadius: 8,
        marginRight: 8,
    },
    addButtonText: {
        color: '#fff',
        fontWeight: 'bold',
        marginLeft: 4,
        fontSize: 16,
    },
    iconButton: {
        padding: 4,
        marginLeft: 8,
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 32,
    },
    emptyText: {
        fontSize: 24,
        color: '#a855f7',
        fontWeight: 'bold',
        marginTop: 16,
    },
    emptySubText: {
        fontSize: 16,
        color: '#6B7280',
        textAlign: 'center',
        marginTop: 8,
        maxWidth: 400,
    }
});
