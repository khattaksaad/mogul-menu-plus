import React, { useContext } from 'react';
import { Text, Button } from 'react-native';
import { render, fireEvent } from '@testing-library/react-native';
import { LanguageProvider, LanguageContext } from '../LanguageContext';

const TestComponent = () => {
    const { language, setLanguage } = useContext(LanguageContext);
    return (
        <>
            <Text testID="lang-display">{language}</Text>
            <Button testID="btn-en" title="EN" onPress={() => setLanguage('en')} />
            <Button testID="btn-de" title="DE" onPress={() => setLanguage('de')} />
        </>
    );
};

describe('LanguageContext', () => {
    it('provides default language as de', () => {
        const { getByTestId } = render(
            <LanguageProvider>
                <TestComponent />
            </LanguageProvider>
        );
        expect(getByTestId('lang-display').props.children).toBe('de');
    });

    it('updates language state across tree', () => {
        const { getByTestId } = render(
            <LanguageProvider>
                <TestComponent />
            </LanguageProvider>
        );

        fireEvent.press(getByTestId('btn-en'));
        expect(getByTestId('lang-display').props.children).toBe('en');

        fireEvent.press(getByTestId('btn-de'));
        expect(getByTestId('lang-display').props.children).toBe('de');
    });
});
