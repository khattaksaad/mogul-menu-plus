import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Dimensions, TouchableOpacity } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';

const { width, height } = Dimensions.get('window');

// Keep gallery size substantial for tablet viewing
const galleryHeight = height * 0.5;

export default function DishDetailScreen({ route, navigation }) {
    const { dish } = route.params;
    const [activeIndex, setActiveIndex] = useState(0);

    const images = dish.images && Array.isArray(dish.images) ? dish.images : [];

    const handleScroll = (event) => {
        const slideSize = event.nativeEvent.layoutMeasurement.width;
        const index = event.nativeEvent.contentOffset.x / slideSize;
        setActiveIndex(Math.round(index));
    };

    return (
        <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
            <View style={styles.galleryContainer}>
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
                            <Image
                                key={idx}
                                source={{ uri: imgUri }}
                                style={styles.galleryImage}
                                contentFit="cover"
                                transition={500}
                            />
                        ))}
                    </ScrollView>
                ) : (
                    <View style={styles.noImageContainer}>
                        <Ionicons name="image-outline" size={80} color="#444" />
                        <Text style={styles.noImageText}>No images available</Text>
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
                        <Text style={styles.sectionTitle}>What's inside</Text>
                        <Text style={styles.sectionContent}>{dish.ingredients}</Text>
                    </View>
                ) : null}

                {dish.description ? (
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Description</Text>
                        <Text style={styles.sectionContent}>{dish.description}</Text>
                    </View>
                ) : null}
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#0A0A0A',
    },
    contentContainer: {
        paddingBottom: 40,
    },
    galleryContainer: {
        width: '100%',
        height: galleryHeight,
        backgroundColor: '#1C1C1E',
        position: 'relative',
    },
    galleryScroll: {
        flex: 1,
    },
    galleryImage: {
        width: width,
        height: galleryHeight,
    },
    noImageContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    noImageText: {
        color: '#666',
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
        backgroundColor: 'rgba(255,255,255,0.4)',
        marginHorizontal: 6,
    },
    activeIndicator: {
        backgroundColor: '#D4AF37', // Gold for active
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
        color: '#D4AF37',
        marginBottom: 24,
    },
    section: {
        marginBottom: 32,
    },
    sectionTitle: {
        fontSize: 22,
        fontWeight: '600',
        color: '#fff',
        marginBottom: 12,
        textTransform: 'uppercase',
        letterSpacing: 2,
    },
    sectionContent: {
        fontSize: 18,
        color: '#ccc',
        lineHeight: 28,
    }
});
