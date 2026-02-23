import React, { useState, useLayoutEffect, useCallback } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import { useSQLiteContext } from 'expo-sqlite';
import { useFocusEffect } from '@react-navigation/native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';

const { width } = Dimensions.get('window');
// Calculate width for 3 columns on tablet
const cardWidth = (width - 64) / 3;

export default function HomeScreen({ navigation }) {
    const db = useSQLiteContext();
    const [dishes, setDishes] = useState([]);

    useLayoutEffect(() => {
        navigation.setOptions({
            headerRight: () => (
                <TouchableOpacity style={styles.addButton} onPress={() => navigation.navigate('AddDish')}>
                    <Ionicons name="add" size={24} color="#111" />
                    <Text style={styles.addButtonText}>Add Item</Text>
                </TouchableOpacity>
            ),
        });
    }, [navigation]);

    const loadDishes = useCallback(() => {
        try {
            const allDishes = db.getAllSync('SELECT * FROM dishes ORDER BY id DESC');
            // Parse images back from JSON
            const formatted = allDishes.map(d => ({
                ...d,
                images: d.images ? JSON.parse(d.images) : []
            }));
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

        return (
            <TouchableOpacity
                style={styles.card}
                onPress={() => navigation.navigate('DishDetail', { dish: item })}
                activeOpacity={0.9}
            >
                {primaryImage ? (
                    <Image source={{ uri: primaryImage }} style={styles.cardImage} contentFit="cover" transition={300} />
                ) : (
                    <View style={[styles.cardImage, styles.noImage]}>
                        <Ionicons name="restaurant-outline" size={40} color="#666" />
                    </View>
                )}
                <View style={styles.cardContent}>
                    <Text style={styles.cardTitle} numberOfLines={1}>{item.name}</Text>
                    {item.description ? (
                        <Text style={styles.cardDescription} numberOfLines={2}>{item.description}</Text>
                    ) : null}
                </View>
            </TouchableOpacity>
        );
    };

    return (
        <View style={styles.container}>
            {dishes.length === 0 ? (
                <View style={styles.emptyContainer}>
                    <Ionicons name="fast-food-outline" size={60} color="#444" />
                    <Text style={styles.emptyText}>Menu is empty.</Text>
                    <Text style={styles.emptySubText}>Add items using the button above to begin filling out the restaurant's menu.</Text>
                </View>
            ) : (
                <FlatList
                    data={dishes}
                    keyExtractor={(item) => item.id.toString()}
                    renderItem={renderItem}
                    numColumns={3}
                    contentContainerStyle={styles.listContainer}
                    columnWrapperStyle={styles.columnWrapper}
                />
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#0A0A0A', // Deep elegant dark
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
        width: cardWidth,
        backgroundColor: '#1C1C1E', // Slightly lighter dark for surface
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
        height: cardWidth * 0.75, // 4:3 aspect ratio roughly
        backgroundColor: '#2A2A2A',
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
        color: '#D4AF37', // Gold
        marginBottom: 6,
    },
    cardDescription: {
        fontSize: 15,
        color: '#999',
        lineHeight: 20,
    },
    addButton: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#D4AF37',
        paddingVertical: 6,
        paddingHorizontal: 12,
        borderRadius: 8,
        marginRight: 8,
    },
    addButtonText: {
        color: '#111',
        fontWeight: 'bold',
        marginLeft: 4,
        fontSize: 16,
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 32,
    },
    emptyText: {
        fontSize: 24,
        color: '#D4AF37',
        fontWeight: 'bold',
        marginTop: 16,
    },
    emptySubText: {
        fontSize: 16,
        color: '#888',
        textAlign: 'center',
        marginTop: 8,
        maxWidth: 400,
    }
});
