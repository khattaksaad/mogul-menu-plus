import React, { useContext } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { LanguageContext } from '../context/LanguageContext';
import { AuthContext } from '../context/AuthContext';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useSQLiteContext } from 'expo-sqlite';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';

export default function SettingsScreen({ navigation }) {
    const { language, setLanguage } = useContext(LanguageContext);
    const { logout, isAdmin } = useContext(AuthContext);
    const insets = useSafeAreaInsets();
    const db = useSQLiteContext();

    const handleSelectLanguage = (lang) => {
        setLanguage(lang);
        navigation.goBack();
    };

    const handleExportDatabase = async () => {
        try {
            const allDishes = db.getAllSync('SELECT * FROM dishes');
            const dumpData = JSON.stringify(allDishes, null, 2);

            const fileUri = FileSystem.documentDirectory + 'mogul_menu_dump.json';
            await FileSystem.writeAsStringAsync(fileUri, dumpData, {
                encoding: FileSystem.EncodingType.UTF8
            });

            if (await Sharing.isAvailableAsync()) {
                await Sharing.shareAsync(fileUri, {
                    mimeType: 'application/json',
                    dialogTitle: 'Export Database Dump',
                    UTI: 'public.json' // iOS
                });
            } else {
                Alert.alert('Sharing Unavailable', 'File sharing is not supported on this device/simulator.');
            }
        } catch (error) {
            console.error('Export error: ', error);
            Alert.alert('Export Failed', 'An error occurred while exporting the database.');
        }
    };

    return (
        <View style={[styles.container, { paddingLeft: insets.left, paddingRight: insets.right }]}>
            <View style={[styles.contentContainer, { paddingBottom: insets.bottom + 40 }]}>
                <Text style={styles.title}>{language === 'de' ? 'Einstellungen' : 'Settings'}</Text>

                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>{language === 'de' ? 'Sprache' : 'Language'}</Text>

                    <TouchableOpacity
                        style={[styles.option, language === 'de' && styles.activeOption]}
                        onPress={() => handleSelectLanguage('de')}
                    >
                        <Text style={[styles.optionText, language === 'de' && styles.activeOptionText]}>🇩🇪 Deutsch</Text>
                        {language === 'de' && <Ionicons name="checkmark" size={20} color="#ffffff" />}
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.option, language === 'en' && styles.activeOption]}
                        onPress={() => handleSelectLanguage('en')}
                    >
                        <Text style={[styles.optionText, language === 'en' && styles.activeOptionText]}>🇬🇧 English</Text>
                        {language === 'en' && <Ionicons name="checkmark" size={20} color="#ffffff" />}
                    </TouchableOpacity>
                </View>

                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>{language === 'de' ? 'Konto & Verwaltung' : 'Account & Admin'}</Text>

                    {isAdmin && (
                        <TouchableOpacity
                            style={styles.option}
                            onPress={handleExportDatabase}
                        >
                            <Text style={styles.optionText}>
                                {language === 'de' ? 'Datenbank-Dump exportieren' : 'Export JSON Database Dump'}
                            </Text>
                            <Ionicons name="cloud-download-outline" size={20} color="#a855f7" />
                        </TouchableOpacity>
                    )}

                    <TouchableOpacity
                        style={[styles.option, styles.logoutOption]}
                        onPress={logout}
                    >
                        <Text style={[styles.optionText, styles.logoutText]}>
                            {language === 'de'
                                ? (isAdmin ? 'Als Administrator abmelden' : 'Abmelden')
                                : (isAdmin ? 'Log out of Admin' : 'Log out')}
                        </Text>
                        <Ionicons name="log-out-outline" size={20} color="#FF3B30" />
                    </TouchableOpacity>
                </View>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F9FAFB',
    },
    contentContainer: {
        padding: 32,
        maxWidth: 800,
        alignSelf: 'center',
        width: '100%',
    },
    title: {
        fontSize: 32,
        fontWeight: 'bold',
        color: '#a855f7',
        marginBottom: 32,
    },
    section: {
        marginBottom: 24,
    },
    sectionTitle: {
        fontSize: 18,
        color: '#6B7280',
        marginBottom: 16,
        textTransform: 'uppercase',
        letterSpacing: 1,
    },
    option: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: '#FFFFFF',
        padding: 20,
        borderRadius: 8,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: '#E5E7EB',
    },
    activeOption: {
        backgroundColor: '#a855f7',
        borderColor: '#a855f7',
    },
    optionText: {
        fontSize: 18,
        color: '#4B5563',
        fontWeight: '500',
    },
    activeOptionText: {
        color: '#ffffff',
        fontWeight: 'bold',
    },
    logoutOption: {
        borderColor: '#FF3B30',
        backgroundColor: 'transparent',
    },
    logoutText: {
        color: '#FF3B30',
    }
});
