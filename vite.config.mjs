import { defineConfig } from 'vite';
import { resolve } from 'node:path';

export default defineConfig({
	server: {
		port: 10001, // Personaliza el puerto aquí
	},
	build: {
		outDir: 'dist', // Personaliza la carpeta de salida del build aquí
		rolldownOptions: {
			input: {
				index: resolve(import.meta.dirname, 'index.html'),
				app: resolve(import.meta.dirname, 'app.html'),
				piezas: resolve(import.meta.dirname, 'piezas.html'),
			},
		},
	},
	base: './', // Personaliza el directorio base de los links del HTML aquí
});
