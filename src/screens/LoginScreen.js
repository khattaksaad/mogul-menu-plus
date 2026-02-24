import React, { useState, useContext } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, KeyboardAvoidingView, Platform, Alert, Image as RNImage } from 'react-native';
import { AuthContext } from '../context/AuthContext';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';

export default function LoginScreen() {
    const { loginAsAdmin, loginAsGuest } = useContext(AuthContext);
    const [password, setPassword] = useState('');
    const insets = useSafeAreaInsets();

    const handleAdminLogin = () => {
        if (!password.trim()) {
            Alert.alert('Missing Password', 'Please enter the admin PIN.');
            return;
        }
        if (!loginAsAdmin(password)) {
            Alert.alert('Access Denied', 'Incorrect admin PIN. Please try again.');
        }
    };

    return (
        <KeyboardAvoidingView
            style={[styles.container, { paddingLeft: insets.left, paddingRight: insets.right, paddingTop: insets.top }]}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
            <View style={[styles.content]}>
                <View style={styles.header}>
                    <Ionicons name="restaurant" size={80} color="#a855f7" />
                    <Text style={styles.title}>Mogul Menu+</Text>
                    <Text style={styles.subtitle}>Superuser & Guest Access</Text>
                </View>

                <View style={styles.card}>
                    <Text style={styles.label}>Admin PIN</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="e.g. 1234"
                        placeholderTextColor="#666"
                        secureTextEntry
                        keyboardType="numeric"
                        value={password}
                        onChangeText={setPassword}
                    />
                    <TouchableOpacity style={styles.primaryBtn} onPress={handleAdminLogin}>
                        <Text style={styles.primaryBtnText}>Login as Admin to Edit</Text>
                    </TouchableOpacity>
                </View>

                <View style={styles.divider}>
                    <View style={styles.line} />
                    <Text style={styles.orText}>OR</Text>
                    <View style={styles.line} />
                </View>

                <TouchableOpacity style={styles.secondaryBtn} onPress={loginAsGuest}>
                    <Text style={styles.secondaryBtnText}>Just Browse as Guest</Text>
                </TouchableOpacity>
            </View>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F9FAFB',
    },
    content: {
        flex: 1,
        justifyContent: 'center',
        padding: 32,
        maxWidth: 500,
        alignSelf: 'center',
        width: '100%',
    },
    header: {
        alignItems: 'center',
        marginBottom: 48,
    },
    title: {
        fontSize: 36,
        fontWeight: 'bold',
        color: '#111111',
        marginTop: 16,
        letterSpacing: 1,
    },
    subtitle: {
        fontSize: 16,
        color: '#6B7280',
        marginTop: 8,
    },
    card: {
        backgroundColor: '#FFFFFF',
        padding: 24,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#E5E7EB',
    },
    label: {
        color: '#4B5563',
        fontSize: 16,
        fontWeight: '600',
        marginBottom: 8,
    },
    input: {
        backgroundColor: '#F3F4F6',
        color: '#111111',
        fontSize: 18,
        padding: 16,
        borderRadius: 8,
        marginBottom: 16,
    },
    primaryBtn: {
        backgroundColor: '#a855f7',
        padding: 16,
        borderRadius: 8,
        alignItems: 'center',
    },
    primaryBtnText: {
        color: '#fff',
        fontWeight: 'bold',
        fontSize: 16,
    },
    divider: {
        flexDirection: 'row',
        alignItems: 'center',
        marginVertical: 32,
    },
    line: {
        flex: 1,
        height: 1,
        backgroundColor: '#E5E7EB',
    },
    orText: {
        color: '#9CA3AF',
        paddingHorizontal: 16,
        fontWeight: 'bold',
    },
    secondaryBtn: {
        backgroundColor: 'transparent',
        borderWidth: 2,
        borderColor: '#a855f7',
        padding: 16,
        borderRadius: 8,
        alignItems: 'center',
    },
    secondaryBtnText: {
        color: '#a855f7',
        fontWeight: 'bold',
        fontSize: 16,
    }
});
