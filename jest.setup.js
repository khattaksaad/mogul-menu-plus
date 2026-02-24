jest.mock('expo-sqlite', () => ({
    useSQLiteContext: () => ({
        getAllSync: jest.fn(() => []),
        runSync: jest.fn(),
    }),
}));

jest.mock('expo-file-system/legacy', () => ({
    documentDirectory: 'file://document/dir/',
    copyAsync: jest.fn(),
}));

jest.mock('expo-image-picker', () => ({
    requestMediaLibraryPermissionsAsync: jest.fn(() => ({ status: 'granted' })),
    launchImageLibraryAsync: jest.fn(),
}));

jest.mock('expo-sharing', () => ({
    isAvailableAsync: jest.fn(() => true),
    shareAsync: jest.fn(),
}));
