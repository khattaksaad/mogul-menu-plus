import React, { useContext } from 'react';
import { Text, Button } from 'react-native';
import { render, fireEvent } from '@testing-library/react-native';
import { AuthProvider, AuthContext } from '../AuthContext';

const TestComponent = () => {
    const { isAuthenticated, isAdmin, loginAsAdmin, loginAsGuest, logout } = useContext(AuthContext);

    return (
        <>
            <Text testID="auth-state">{isAuthenticated ? 'logged-in' : 'logged-out'}</Text>
            <Text testID="admin-state">{isAdmin ? 'admin' : 'guest'}</Text>

            <Button testID="btn-guest" title="Guest" onPress={loginAsGuest} />
            <Button testID="btn-admin-success" title="Admin Success" onPress={() => loginAsAdmin('74590')} />
            <Button testID="btn-admin-fail" title="Admin Fail" onPress={() => loginAsAdmin('Wrong')} />
            <Button testID="btn-logout" title="Logout" onPress={logout} />
        </>
    );
};

describe('AuthContext', () => {
    it('initializes as unauthenticated guest', () => {
        const { getByTestId } = render(
            <AuthProvider>
                <TestComponent />
            </AuthProvider>
        );
        expect(getByTestId('auth-state').props.children).toBe('logged-out');
        expect(getByTestId('admin-state').props.children).toBe('guest');
    });

    it('authenticates strictly as guest without admin privileges', () => {
        const { getByTestId } = render(
            <AuthProvider>
                <TestComponent />
            </AuthProvider>
        );

        fireEvent.press(getByTestId('btn-guest'));

        expect(getByTestId('auth-state').props.children).toBe('logged-in');
        expect(getByTestId('admin-state').props.children).toBe('guest');
    });

    it('denies login if admin pin is incorrect', () => {
        const { getByTestId } = render(
            <AuthProvider>
                <TestComponent />
            </AuthProvider>
        );

        fireEvent.press(getByTestId('btn-admin-fail'));

        expect(getByTestId('auth-state').props.children).toBe('logged-out');
        expect(getByTestId('admin-state').props.children).toBe('guest');
    });

    it('grants admin privileges if admin pin matches', () => {
        const { getByTestId } = render(
            <AuthProvider>
                <TestComponent />
            </AuthProvider>
        );

        fireEvent.press(getByTestId('btn-admin-success'));

        expect(getByTestId('auth-state').props.children).toBe('logged-in');
        expect(getByTestId('admin-state').props.children).toBe('admin');
    });

    it('clears all state on logout', () => {
        const { getByTestId } = render(
            <AuthProvider>
                <TestComponent />
            </AuthProvider>
        );

        // Login first
        fireEvent.press(getByTestId('btn-admin-success'));
        expect(getByTestId('auth-state').props.children).toBe('logged-in');
        expect(getByTestId('admin-state').props.children).toBe('admin');

        // Logout
        fireEvent.press(getByTestId('btn-logout'));

        expect(getByTestId('auth-state').props.children).toBe('logged-out');
        expect(getByTestId('admin-state').props.children).toBe('guest');
    });
});
