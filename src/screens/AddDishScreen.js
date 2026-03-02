import React, { useState, useEffect, useContext } from 'react';
import { View, Text, TextInput, StyleSheet, TouchableOpacity, Alert, ActivityIndicator, Platform, ScrollView } from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { useSQLiteContext } from 'expo-sqlite';
import * as ImagePicker from 'expo-image-picker';
import * as FileSystem from 'expo-file-system/legacy';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LanguageContext } from '../context/LanguageContext';
import { getLocalizedCategory } from '../utils/localization';

export default function AddDishScreen({ navigation, route }) {
    const db = useSQLiteContext();
    const insets = useSafeAreaInsets();
    const { language } = useContext(LanguageContext);

    // Use the permissions hook. This helps register the native ActivityResultLauncher correctly.
    const [permissionResponse, requestPermission] = ImagePicker.useMediaLibraryPermissions();

    const dishToEdit = route.params?.dishToEdit;

    let initialCategory = 'Uncategorized';
    let initialDesc = dishToEdit?.description || '';

    if (initialDesc.startsWith('Category:')) {
        const lines = initialDesc.split('\n');
        initialCategory = lines[0].replace('Category:', '').trim();
        if (lines.length > 1 && lines[1] === '') {
            initialDesc = lines.slice(2).join('\n');
        } else {
            initialDesc = lines.slice(1).join('\n');
        }
    }

    const [name, setName] = useState(dishToEdit?.name || '');
    const [ingredients, setIngredients] = useState(dishToEdit?.ingredients || '');
    const [description, setDescription] = useState(initialDesc);
    const [images, setImages] = useState(dishToEdit?.images || []);
    const [saving, setSaving] = useState(false);

    const [categories, setCategories] = useState(['Uncategorized', '+ Add New Category']);
    const [selectedCategory, setSelectedCategory] = useState(initialCategory);
    const [newCategoryName, setNewCategoryName] = useState('');

    useEffect(() => {
        try {
            const allDishes = db.getAllSync('SELECT description FROM dishes');
            let uniqueCategories = new Set();
            allDishes.forEach(d => {
                if (d.description && d.description.startsWith('Category:')) {
                    const firstLine = d.description.split('\n')[0];
                    const cat = firstLine.replace('Category:', '').trim();
                    if (cat) uniqueCategories.add(cat);
                }
            });
            const sortedCats = Array.from(uniqueCategories).sort();

            if (initialCategory !== 'Uncategorized' && !uniqueCategories.has(initialCategory)) {
                sortedCats.unshift(initialCategory);
            }

            setCategories(['Uncategorized', ...sortedCats, '+ Add New Category']);
        } catch (e) { }
    }, [initialCategory, db]);

    // Request permissions if needed
    const pickImages = async () => {
        try {
            // Check current permission status
            let finalStatus = permissionResponse?.status;

            // If not granted, request it
            if (finalStatus !== 'granted') {
                const request = await requestPermission();
                finalStatus = request.status;
            }

            if (finalStatus !== 'granted') {
                Alert.alert('Permission Denied', 'Sorry, we need camera roll permissions to make this work!');
                return;
            }

            let result = await ImagePicker.launchImageLibraryAsync({
                mediaTypes: ['images'],
                allowsMultipleSelection: true,
                quality: 1,
            });

            if (!result.canceled && result.assets) {
                setImages((prev) => [...prev, ...result.assets.map(a => a.uri)]);
            }
        } catch (error) {
            console.error('Photo picker error:', error);
            Alert.alert('Picker Error', 'Could not open the gallery. Please try again.');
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
            const permanentUris = [];
            for (const uri of images) {
                // Keep if already in local document directory
                if (uri.startsWith(FileSystem.documentDirectory)) {
                    permanentUris.push(uri);
                    continue;
                }

                // Repair old iOS paths if necessary
                if (uri.includes('/Documents/')) {
                    const parts = uri.split('/Documents/');
                    const updatedPath = FileSystem.documentDirectory + parts[1];
                    permanentUris.push(updatedPath);
                    continue;
                }

                // New image: Copy to permanent storage with a unique name to avoid collisions
                const extension = uri.split('.').pop() || 'jpg';
                const filename = `img_${Date.now()}_${Math.floor(Math.random() * 10000)}.${extension}`;
                const newPath = FileSystem.documentDirectory + filename;

                await FileSystem.copyAsync({ from: uri, to: newPath });
                permanentUris.push(newPath);
            }

            const imagesStr = JSON.stringify(permanentUris);

            let finalCat = selectedCategory;
            if (selectedCategory === '+ Add New Category') {
                finalCat = newCategoryName.trim();
                if (!finalCat) {
                    Alert.alert('Missing Category', 'Please type a name for the new category.');
                    setSaving(false);
                    return;
                }
            }

            let finalDescription = description.trim();
            if (finalCat && finalCat !== 'Uncategorized') {
                finalDescription = `Category: ${finalCat}\n\n${finalDescription}`;
            }

            if (dishToEdit) {
                db.runSync(
                    'UPDATE dishes SET name = ?, description = ?, ingredients = ?, images = ? WHERE id = ?',
                    [name, finalDescription, ingredients, imagesStr, dishToEdit.id]
                );
                Alert.alert('Success', 'Menu item updated!');
                // Navigate back to Home directly to reload properly or just pop
                navigation.navigate('Home');
            } else {
                db.runSync(
                    'INSERT INTO dishes (name, description, ingredients, images) VALUES (?, ?, ?, ?)',
                    [name, finalDescription, ingredients, imagesStr]
                );
                Alert.alert('Success', 'Menu item added!');
                navigation.goBack();
            }

        } catch (e) {
            console.log('Error saving:', e);
            Alert.alert('Error', 'Could not save the item. Please try again.');
        } finally {
            setSaving(false);
        }
    };

    return (
        <KeyboardAwareScrollView
            style={[styles.container, { paddingLeft: insets.left, paddingRight: insets.right }]}
            contentContainerStyle={[styles.contentContainer, { paddingBottom: insets.bottom + 40 }]}
            enableOnAndroid={true}
            extraScrollHeight={Platform.OS === 'ios' ? 40 : 100}
            keyboardShouldPersistTaps="handled"
        >
            <Text style={styles.headerTitle}>{dishToEdit ? 'Edit Menu Item' : 'Add New Menu Item'}</Text>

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
                <Text style={styles.label}>Category</Text>
                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    style={styles.categoriesScroll}
                    contentContainerStyle={styles.categoriesContent}
                >
                    {categories.map((cat, idx) => {
                        // Display the localized version if available, unless it's the "Add New" button
                        const displayCat = cat === '+ Add New Category' || cat === 'Uncategorized'
                            ? cat
                            : getLocalizedCategory(cat, language);

                        return (
                            <TouchableOpacity
                                key={idx}
                                style={[styles.categoryChip, selectedCategory === cat && styles.activeCategoryChip]}
                                onPress={() => setSelectedCategory(cat)}
                            >
                                <Text style={[styles.categoryChipText, selectedCategory === cat && styles.activeCategoryChipText]}>
                                    {displayCat}
                                </Text>
                            </TouchableOpacity>
                        );
                    })}
                </ScrollView>
                {selectedCategory === '+ Add New Category' && (
                    <TextInput
                        style={[styles.input, { marginTop: 12 }]}
                        placeholder="Type new category name..."
                        placeholderTextColor="#666"
                        value={newCategoryName}
                        onChangeText={setNewCategoryName}
                    />
                )}
            </View>

            <View style={styles.formGroup}>
                <Text style={styles.label}>Ingredients (What's inside) & Price</Text>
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
                        <Ionicons name="images-outline" size={40} color="#a855f7" />
                        <Text style={styles.buttonTextPurple}>Add Photos</Text>
                    </TouchableOpacity>
                </View>
            </View>

            {/* Save Button */}
            <TouchableOpacity style={styles.saveButton} onPress={handleSave} disabled={saving}>
                {saving ? (
                    <ActivityIndicator color="#111" />
                ) : (
                    <Text style={styles.saveButtonText}>{dishToEdit ? 'Save Changes' : 'Save Item to Menu'}</Text>
                )}
            </TouchableOpacity>
        </KeyboardAwareScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F9FAFB',
    },
    scrollContainer: {
        flex: 1,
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
        color: '#a855f7',
        marginBottom: 32,
    },
    formGroup: {
        marginBottom: 24,
    },
    label: {
        fontSize: 18,
        color: '#4B5563',
        marginBottom: 10,
        fontWeight: '600',
    },
    input: {
        backgroundColor: '#FFFFFF',
        color: '#111111',
        fontSize: 18,
        padding: 18,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#E5E7EB',
    },
    multiline: {
        height: 120,
    },
    categoriesScroll: {
        maxHeight: 50,
        marginBottom: 8,
    },
    categoriesContent: {
        alignItems: 'center',
    },
    categoryChip: {
        paddingVertical: 10,
        paddingHorizontal: 16,
        backgroundColor: '#FFFFFF',
        borderRadius: 20,
        borderWidth: 1,
        borderColor: '#E5E7EB',
        marginRight: 8,
    },
    activeCategoryChip: {
        backgroundColor: '#a855f7',
        borderColor: '#a855f7',
    },
    categoryChipText: {
        color: '#6B7280',
        fontSize: 15,
        fontWeight: '600',
    },
    activeCategoryChipText: {
        color: '#ffffff',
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
        backgroundColor: '#F3F4F6',
    },
    deleteBadge: {
        position: 'absolute',
        top: -8,
        right: -8,
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
    },
    addImageButton: {
        width: 120,
        height: 120,
        backgroundColor: '#FFFFFF',
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#D1D5DB',
        borderStyle: 'dashed',
        justifyContent: 'center',
        alignItems: 'center',
    },
    buttonTextPurple: {
        color: '#a855f7',
        marginTop: 8,
        fontWeight: '600',
    },
    saveButton: {
        backgroundColor: '#a855f7',
        padding: 20,
        borderRadius: 8,
        alignItems: 'center',
        marginTop: 32,
        marginBottom: 60,
    },
    saveButtonText: {
        color: '#fff',
        fontWeight: 'bold',
        fontSize: 20,
        letterSpacing: 1,
    },
});
