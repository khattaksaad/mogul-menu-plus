import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, ScrollView, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { useSQLiteContext } from 'expo-sqlite';
import * as ImagePicker from 'expo-image-picker';
import * as FileSystem from 'expo-file-system';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';

export default function AddDishScreen({ navigation }) {
    const db = useSQLiteContext();

    const [name, setName] = useState('');
    const [ingredients, setIngredients] = useState('');
    const [description, setDescription] = useState('');
    const [images, setImages] = useState([]);
    const [saving, setSaving] = useState(false);

    // Request permissions if needed
    const pickImages = async () => {
        // Request permission first
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== 'granted') {
            Alert.alert('Permission Denied', 'Sorry, we need camera roll permissions to make this work!');
            return;
        }

        let result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsMultipleSelection: true,
            quality: 1, // High quality 
        });

        if (!result.canceled && result.assets) {
            setImages((prev) => [...prev, ...result.assets.map(a => a.uri)]);
        }
    };

    const removeImage = (index) => {
        setImages(prev => prev.filter((_, i) => i !== index));
    };

    const handleSave = async () => {
        if (!name.trim()) {
            Alert.alert('Missing Info', 'Please provide at least a name for the dish.');
            return;
        }

        setSaving(true);

        try {
            // Copy images to local filesystem permanently
            const permanentUris = [];
            for (const uri of images) {
                if (!uri.startsWith('file://')) {
                    permanentUris.push(uri);
                    continue;
                }

                const filename = uri.split('/').pop();
                const newPath = FileSystem.documentDirectory + filename;
                await FileSystem.copyAsync({ from: uri, to: newPath });
                permanentUris.push(newPath);
            }

            const imagesStr = JSON.stringify(permanentUris);

            db.runSync(
                'INSERT INTO dishes (name, description, ingredients, images) VALUES (?, ?, ?, ?)',
                [name, description, ingredients, imagesStr]
            );

            // Cleanup and exit
            Alert.alert('Success', 'Menu item added!');
            navigation.goBack();

        } catch (e) {
            console.log('Error saving:', e);
            Alert.alert('Error', 'Could not save the item. Please try again.');
        } finally {
            setSaving(false);
        }
    };

    return (
        <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
            <Text style={styles.headerTitle}>Add New Menu Item</Text>

            <View style={styles.formGroup}>
                <Text style={styles.label}>Dish Name</Text>
                <TextInput
                    style={styles.input}
                    placeholder="e.g. Chicken Butter Masala"
                    placeholderTextColor="#666"
                    value={name}
                    onChangeText={setName}
                />
            </View>

            <View style={styles.formGroup}>
                <Text style={styles.label}>Ingredients (What's inside)</Text>
                <TextInput
                    style={[styles.input, styles.multiline]}
                    placeholder="e.g. Chicken breasts, Tomatoes, Garam Masala..."
                    placeholderTextColor="#666"
                    multiline
                    textAlignVertical="top"
                    value={ingredients}
                    onChangeText={setIngredients}
                />
            </View>

            <View style={styles.formGroup}>
                <Text style={styles.label}>Description</Text>
                <TextInput
                    style={[styles.input, styles.multiline]}
                    placeholder="e.g. Rich, creamy, and mildly sweet..."
                    placeholderTextColor="#666"
                    multiline
                    textAlignVertical="top"
                    value={description}
                    onChangeText={setDescription}
                />
            </View>

            {/* Image Gallery */}
            <View style={styles.formGroup}>
                <Text style={styles.label}>Images Gallery</Text>
                <View style={styles.imageGrid}>
                    {images.map((uri, idx) => (
                        <View key={idx} style={styles.imageContainer}>
                            <Image source={{ uri }} style={styles.thumbnail} contentFit="cover" />
                            <TouchableOpacity style={styles.deleteBadge} onPress={() => removeImage(idx)}>
                                <Ionicons name="close-circle" size={24} color="#FF3B30" />
                            </TouchableOpacity>
                        </View>
                    ))}

                    <TouchableOpacity style={styles.addImageButton} onPress={pickImages}>
                        <Ionicons name="images-outline" size={40} color="#D4AF37" />
                        <Text style={styles.buttonTextGold}>Add Photos</Text>
                    </TouchableOpacity>
                </View>
            </View>

            {/* Save Button */}
            <TouchableOpacity style={styles.saveButton} onPress={handleSave} disabled={saving}>
                {saving ? (
                    <ActivityIndicator color="#111" />
                ) : (
                    <Text style={styles.saveButtonText}>Save Item to Menu</Text>
                )}
            </TouchableOpacity>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#0A0A0A',
    },
    contentContainer: {
        padding: 32,
        maxWidth: 800,
        alignSelf: 'center',
        width: '100%',
    },
    headerTitle: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#D4AF37',
        marginBottom: 32,
    },
    formGroup: {
        marginBottom: 24,
    },
    label: {
        fontSize: 18,
        color: '#ccc',
        marginBottom: 10,
        fontWeight: '600',
    },
    input: {
        backgroundColor: '#1C1C1E',
        color: '#fff',
        fontSize: 18,
        padding: 18,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#333',
    },
    multiline: {
        height: 120,
    },
    imageGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 16,
    },
    imageContainer: {
        position: 'relative',
        width: 120,
        height: 120,
    },
    thumbnail: {
        width: 120,
        height: 120,
        borderRadius: 8,
        backgroundColor: '#2A2A2A',
    },
    deleteBadge: {
        position: 'absolute',
        top: -8,
        right: -8,
        backgroundColor: '#111',
        borderRadius: 12,
    },
    addImageButton: {
        width: 120,
        height: 120,
        backgroundColor: '#1C1C1E',
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#444',
        borderStyle: 'dashed',
        justifyContent: 'center',
        alignItems: 'center',
    },
    buttonTextGold: {
        color: '#D4AF37',
        marginTop: 8,
        fontWeight: '600',
    },
    saveButton: {
        backgroundColor: '#D4AF37',
        padding: 20,
        borderRadius: 8,
        alignItems: 'center',
        marginTop: 32,
        marginBottom: 60,
    },
    saveButtonText: {
        color: '#111',
        fontWeight: 'bold',
        fontSize: 20,
        letterSpacing: 1,
    },
});
