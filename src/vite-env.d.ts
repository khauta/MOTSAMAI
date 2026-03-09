/// <reference types="vite/client" />

declare module 'lucide/dist/esm/lucide/src/lucide' {
    export * from 'lucide';
}

interface Window {
    showOpenFilePicker(options?: any): Promise<any[]>;
}
